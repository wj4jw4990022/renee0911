// §E2-3-1　開寶箱的演出（方絢 12/22「開寶箱的畫面優化」）：倉庫角落的小舞台，箱子掉下來 → 鑰匙插進去轉（打開了化成亮點不見；斷了斷成兩截、箱子不開、停在那裡，方絢 12/27）→ 跳幾下、縫裡漏光 → 蓋子彈開 → 東西一樣一樣跳出來落地
//   好不好看光的顏色：0 普通（暖黃）、1 不錯（藍）、2 寶物（金）、3 第一次拿到的寶物（彩色）。只改畫面，開到什麼、機率、鑰匙斷不斷都照 ware.js openChest2
//   一格＝4 點，跟寶箱圖的格子一樣大；光、灰塵都照格子畫，不用平滑漸層。寶箱、道具圖照舊
let CX_LOG = null;   // 開到什麼（一行字）：還沒看完就把小卡關掉時寫進訊息列
let CX_ON = 0, CX_SAY = null, CX_PREV = null, CX_RUN = null;   // CX_ON＝正在演、箱子還沒開；CX_SAY＝拿到寶物他說的話，落地才說；CX_PREV＝上一箱停在場上的樣子（再開一個時一起滑走）
let CX_NEXT = null;   // ware.js 開箱前填：{ lv, key:用不用鑰匙, broke, cont:是不是「再開一個」, stay:再試同一個箱子（留在原地）, isNew }
const CX = 4, CX_H = 176, CX_FL = 156, CX_LT = [['#fff6d0', '#ffe08a', '#f2b24e'], ['#eafaff', '#9fdcff', '#4fa8ee'], ['#fffbe0', '#ffe14a', '#f2a03a'], ['#ffffff', '#ffe14a', '#ff8ab0']];
const CX_RB = ['#ff8a8a', '#ffc36a', '#fff07a', '#9cea8a', '#8ad4ff', '#d0a4ff'];
const cxCalm = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })();
const cxC = v => Math.max(0, Math.min(1, v)), cxQ = v => Math.round(v / 2) * 2, cxImC = {};
function cxImg(u){ let i = cxImC[u]; if (!i) { i = cxImC[u] = new Image(); i.src = u; } return i.complete && i.naturalWidth ? i : null; }

// 倉庫角落：木板牆、層架（瓶子、木箱、布袋）、木地板。遠的東西不描粗邊（跟村子遠景同一個規矩）
// 5 種以上（§E2-3-1 v23.14，細跑第 30 條，方絢 12/23「上 3 個、下 2 個」）：舞台加高，箱子前面的地板上分兩排擺；原本排成一排，最右邊的 ×2 被切掉
const cxTall = n => n >= 5, cxH = n => cxTall(n) ? 256 : CX_H;
const CX_BG = {};
function cxBack(W, H = CX_H){ const id = W + '|' + H; if (CX_BG[id]) return CX_BG[id]; const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), n = Math.ceil(W / CX), r = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x * CX, y * CX, w * CX, h * CX); };
  r(0, 0, n, 33, '#6b4a3a'); for (let x = 0, i = 0; x < n; x += 9, i++) { r(x, 0, 1, 33, '#523629'); r(x + 1, 0, 1, 33, '#7d5846'); r(x + 4, (i * 7 + 3) % 26, 1, 4, '#5e4033'); }   // 木板牆
  const shelf = (x, y, w) => { r(x, y, w, 1, '#a8703f'); r(x, y + 1, w, 1, '#74472a'); r(x + 2, y + 2, 1, 2, '#523629'); r(x + w - 3, y + 2, 1, 2, '#523629'); };
  const jar = (x, y, a, b) => { r(x + 1, y - 5, 2, 1, '#a8703f'); r(x, y - 4, 4, 4, a); r(x, y - 4, 1, 3, b); }, box = (x, y) => { r(x, y - 5, 7, 5, '#94603a'); r(x, y - 5, 7, 1, '#b47c48'); r(x + 3, y - 4, 1, 4, '#74472a'); }, sack = (x, y) => { r(x + 1, y - 4, 5, 4, '#b89a70'); r(x + 2, y - 5, 3, 1, '#8a6a46'); r(x + 1, y - 4, 1, 3, '#d0b48a'); };
  shelf(3, 11, 21); jar(5, 11, '#a85a5a', '#c88080'); jar(11, 11, '#5a8a5a', '#80b080'); box(16, 11); shelf(n - 24, 11, 21); sack(n - 22, 11); jar(n - 14, 11, '#5a7aa8', '#80a0c8'); jar(n - 9, 11, '#a88a4a', '#c8ac70');
  r(0, 32, n, 1, '#3f2631'); r(0, 33, n, H / CX - 33, '#a06a42'); [33, 36, 40, 45, 51, 58].filter(y => y < H / CX).forEach((y, i) => { r(0, y, n, 1, i ? '#855434' : '#bd8050'); for (let x = i * 5 + 4; x < n; x += 17) r(x, y, 1, Math.min([3, 3, 4, 5, 6, 7][i], H / CX - y), '#855434'); });   // 木地板
  return (CX_BG[id] = c); }

{ const s0 = chestStage; chestStage = function(t, z, items, mode = ''){ const N = CX_NEXT; CX_NEXT = null; if (!N) return s0(t, z, items, mode);
    const L = (Array.isArray(items) ? items : [items]).filter(Boolean);
    return `<div class="cxs cx2" data-t="${t}" data-z="${z}" data-lv="${N.lv}" data-key="${N.key ? N.broke ? 2 : 1 : 0}" data-cont="${N.cont ? 1 : 0}" data-stay="${N.stay ? 1 : 0}" data-coin="${N.coin ? 1 : 0}"${cxTall(L.length) ? ` style="height:${cxH(L.length)}px"` : ''}><canvas class="cx2c"></canvas>${L.map((h, i) => `<span class="cx2i">${h}${N.isNew && !i ? '<em class="cx2n">新！</em>' : ''}</span>`).join('')}<b class="cx2k"></b></div>`; }; }

// 什麼時候演什麼（秒）
function cxPlan(st){ const D = st.dataset, lv = +D.lv, key = +D.key, cont = +D.cont, n = st.querySelectorAll('.cx2i').length, P = { lv, key, cont, n };
  P.drop = cont ? .18 : .05; P.land = P.drop + .3; let t = P.land + .15; if (+D.stay) { P.drop = P.land = -1; t = .1; }   // 再試一次：箱子本來就在
  if (key) { P.kin = t; P.kturn = t + .32; P.kres = t + .55; t += .8; if (key === 2) { P.hop = P.hold = P.open = 1e9; P.hops = 1; P.it = []; P.end = P.kres + .9; return P; } }   // 鑰匙斷了：不跳、不漏光、不開
  P.hop = t; P.hops = Math.max(1, [2, 3, 3, 4][lv] - (cont ? 1 : 0)); t += P.hops * .24; P.hold = t; t += [.08, .12, .3, .4][lv]; P.open = t;
  P.it = []; for (let i = 0; i < n; i++) { if (lv >= 2 && i === 0) { P.it.push({ a:t + .08, up:.38, stay:lv === 3 ? .9 : .55, d:.34 }); } else { const a = lv >= 2 ? P.it[0].a + P.it[0].up + P.it[0].stay + P.it[0].d + (i - 1) * .11 : t + .08 + i * .11; P.it.push({ a, up:0, stay:0, d:.55 }); } }
  P.end = Math.max(t + .5, ...P.it.map(o => o.a + o.up + o.stay + o.d + .22)); return P; }

{ const p0 = chestPlay; chestPlay = function(){ const st = document.querySelector('#mBox .cxs.cx2'); if (!st) return p0.apply(this, arguments);
  const rest = document.querySelector('#mBox .cxr'), box = $('mBox'), cv = st.querySelector('canvas'), W = Math.max(240, st.clientWidth || 320), g = cv.getContext('2d'), P = cxPlan(st), T = +st.dataset.t, Z = +st.dataset.z, C = CX_LT[P.lv], mid = Math.round(W / 2 / CX) * CX, prev = P.cont && !+st.dataset.stay ? CX_PREV : null, H = Math.max(cxH(P.n), prev && prev.H || 0) /* 再開一個：前一箱比較高就先用它的高度，東西才滑得出去 */, bg = cxBack(W, H); st.style.height = H + 'px';
  cv.width = W; cv.height = H; cv.style.height = H + 'px'; g.imageSmoothingEnabled = false;
  const I = [...st.querySelectorAll('.cx2i')].map((e, i) => { const im = e.querySelector('img'), half = Math.ceil(P.n / 2), sd = i % 2 ? -1 : 1, j = Math.floor(i / 2), step = half > 1 ? Math.min(44, (W / 2 - 84) / (half - 1)) : 0, big = P.n <= 2;
    if (cxTall(P.n)) { const up = Math.ceil(P.n / 2), lo = i >= up, m = lo ? P.n - up : up, k = lo ? i - up : i, gap = Math.min(84, (W - 72) / Math.max(1, up - 1)); return { e, im, big, x:cxQ(mid - 6 + (k - (m - 1) / 2) * gap), y:lo ? 246 : 204 }; }   // 上面那排多一個（字在右上角，整排往左讓 6 點）
    return { e, im, big, x:cxQ(mid + sd * (big ? 84 : 62 + step * j)), y:CX_FL + (j % 2 ? 10 : 2) }; });
  const say = CX_SAY || [], log = CX_LOG; CX_SAY = CX_LOG = null; CX_ON = 1; CX_RUN = st; if (typeof fxMoney === 'function') fxMoney(); /* 先記住舊的錢，箱子開了才往上滾 */ [0, 1].forEach(o => cxImg(chestURL(T, Z, !!o)));   // 打開的圖先載好，彈開那一下不會空掉
  const t0 = performance.now(), snd = {}, S1 = (k, at, t, id, o) => { if (t >= at && !snd[k]) { snd[k] = 1; if (t - at < .4 && typeof SFX === 'function') SFX(id, { near:1, ...(o || {}) }); } }, lab = st.querySelector('.cx2k'); let done = false, jump = 0, last = 0;
  const cell = (x, y, w, h, c, a = 1) => { g.globalAlpha = a; g.fillStyle = c; g.fillRect(Math.round(x / CX) * CX, Math.round(y / CX) * CX, w * CX, h * CX); g.globalAlpha = 1; };
  const star = (x, y, c, s) => { cell(x, y, 1, 1, '#ffffff'); if (s > .35) { cell(x - CX, y, 1, 1, c); cell(x + CX, y, 1, 1, c); cell(x, y - CX, 1, 1, c); cell(x, y + CX, 1, 1, c); } if (s > .75) { cell(x - 2 * CX, y, 1, 1, c); cell(x + 2 * CX, y, 1, 1, c); cell(x, y - 2 * CX, 1, 1, c); cell(x, y + 2 * CX, 1, 1, c); } };
  // 一格一格的光：中間亮、外面暗，寶物多一圈慢慢轉的光條
  const glow = (cx, cy, R, a, ray, rot) => { if (a <= 0) return; for (let y = 0; y < CX_FL + 8; y += CX) for (let x = 0; x < W; x += CX) { const dx = x + 2 - cx, dy = y + 2 - cy, d = Math.hypot(dx, dy) / R; let k = d < .35 ? 3 : d < .6 ? 2 : d < .85 ? 1 : 0, c = C[k >= 2 ? 1 : 2];
      if (ray && d < 2.4 && d >= .5) { const s = (Math.atan2(dy, dx) + rot) / Math.PI * 6 + 24, on = s % 2 < 1; if (on) { if (!k) k = d < 1.5 ? 1 : .5; else k = Math.min(3, k + 1); c = P.lv === 3 ? CX_RB[Math.floor(s / 2) % 6] : C[1]; } }
      if (k) { g.globalAlpha = a * k * .22; g.fillStyle = c; g.fillRect(x, y, CX, CX); } } g.globalAlpha = 1; };
  const shadow = (x, y, w, a = .3) => { const n = Math.max(1, Math.round(w / CX)); cell(x - n * CX / 2, y - CX, n, 1, '#3f2631', a); if (n > 4) cell(x - (n / 2 - 1) * CX, y, n - 2, 1, '#3f2631', a); };
  const spr = (im, w, h, cx, yb, sx = 1, sy = 1) => { if (!im) return; const ww = cxQ(w * sx), hh = cxQ(h * sy); g.drawImage(im, cxQ(cx - ww / 2), cxQ(yb) - hh, ww, hh); };
  const put = (o, x, y, sx = 1, sy = 1) => { const im = o.im; if (!im || !im.complete || !im.naturalWidth) return; const k = Math.max(1, Math.floor((o.big ? 48 : 32) / Math.max(im.naturalWidth, im.naturalHeight))); spr(im, im.naturalWidth * k, im.naturalHeight * k, x, y, sx, sy); };   // 照原圖整數倍放大（金幣是 14 格，不能硬拉成 48）
  const chest = (open, cx, yb, sx, sy) => spr(cxImg(chestURL(T, Z, open)), 64, 64, cx, yb, sx, sy);
  const dust = (t, at, n, cx, w) => { const q = (t - at) / .45; if (q <= 0 || q >= 1) return; for (let i = 0; i < n; i++) { const sd = i % 2 ? -1 : 1, k = 1 + (i >> 1) * .35, x = cx + sd * (w + q * 26 * k), y = CX_FL - 4 - Math.sin(q * 2.4) * 10 * (1 + (i % 3) * .4); cell(x, y, q < .5 ? 2 : 1, q < .5 ? 2 : 1, i % 3 ? '#e2c9a4' : '#c9a880', 1 - q * .7); } };
  const pose = (o, k, t) => { const F = P.it[k], q = t - F.a; if (q < 0) return null; const topY = CX_FL - 58, sx0 = mid; let x, y, s = 1, sx = 1, sy = 1, air = 1;
    if (F.up && q < F.up + F.stay) { const u = cxC(q / F.up), e = 1 - Math.pow(1 - u, 3); x = sx0; y = topY + 20 - e * 42 + (u >= 1 ? Math.sin((q - F.up) * 5) * 3 : 0); s = .3 + .7 * Math.min(1, u * 1.6); const p = q - F.up; if (p > 0 && p < .2) { sx = 1 + .2 * (1 - p / .2); sy = sx; } }   // 寶物先浮在箱子上面給你看
    else { const v = q - F.up - F.stay, u = cxC(v / F.d), y0 = F.up ? topY - 22 : topY + 14, h = F.up ? 14 : 62; x = sx0 + (o.x - sx0) * u; y = y0 + (o.y - y0) * u * u - Math.sin(Math.PI * u) * h * (1 - u * .35); s = F.up ? 1 : Math.min(1, .4 + u * 2); if (!F.up && u < 1) { sy = 1.1; sx = .92; }
      if (u >= 1) { const b = v - F.d; air = 0; y = o.y; if (b < .09) { sx = 1.22; sy = .76; } else if (b < .22) { y -= Math.sin((b - .09) / .13 * Math.PI) * 7; } } }
    return { x, y, sx:sx * s, sy:sy * s, air }; };
  const bits = (im, a, al) => { const s = im.naturalWidth / 2, kx = mid, ky = CX_FL - 14; [0, 1].forEach(i => { const vx = i ? 26 : 92, y = ky - Math.sin(Math.min(1, a / .3) * Math.PI) * (i ? 22 : 34) + Math.min(1, a / .3) * 12; g.save(); g.globalAlpha = al; g.translate(cxQ(kx + (i ? 14 : 36) + vx * Math.min(.3, a)), cxQ(y)); g.rotate((i ? -1 : 1) * Math.round(Math.min(.3, a) / .075) * Math.PI / 8); g.scale(-1, 1); g.drawImage(im, i ? s : 0, 0, s, im.naturalHeight, -12, -24, 24, 48); g.restore(); }); };   // 斷成兩截的鑰匙
  const draw = (t, now) => { g.clearRect(0, 0, W, H); let jx = 0, jy = 0; const op = t - P.open; if (op > 0 && op < .22 && !cxCalm) { jx = op < .07 ? -2 : op < .14 ? 2 : 0; jy = op < .1 ? 2 : 0; }
    g.save(); g.translate(jx, jy); g.drawImage(bg, 0, 0);
    // 打開前房間慢慢變暗，光才看得到；寶物暗得多一點
    const dim = [.2, .28, .42, .48][P.lv] * cxC((t - P.hop) / .4) * (op > 0 ? Math.max(.5, 1 - op * .5) : 1); if (dim > 0) { g.globalAlpha = dim; g.fillStyle = '#1c1230'; g.fillRect(-4, -4, W + 8, H + 8); g.globalAlpha = 1; }
    const breathe = op > 1 ? Math.sin(now / 420) * .06 : 0; if (op > 0) { const e = cxC(op / .16), R = [58, 70, 84, 92][P.lv] * (1 + (op < .3 ? .35 * (1 - op / .3) : 0) + breathe); glow(mid, CX_FL - 50, R * e, op < .3 ? 1 : .85, P.lv >= 2 || (P.lv === 1 && op < .6), now / 2600); }
    // 前一個箱子往左滑走
    if (prev && t < .4) { const q = t / .4, dx = -q * q * (W + 60); spr(cxImg(chestURL(prev.t, prev.z, true)), 64, 64, mid + dx, CX_FL); prev.it.forEach(o => put(o, o.x + dx, o.y)); }
    if (t >= P.drop) { const f = cxC((t - P.drop) / .3); let x = mid, y = CX_FL - (1 - f * f) * 170, sx = 1, sy = 1, L = t - P.land; if (f < 1) { sy = 1.08; sx = .95; } else if (L < .08) { sx = 1.18; sy = .8; } else if (L < .16) { sx = .94; sy = 1.08; }
      if (P.key && t > P.kturn && t < P.kres) x += Math.sin((t - P.kturn) * 60) > 0 ? 2 : -2;
      if (P.key === 2 && t > P.kres && t < P.kres + .5) { const q = t - P.kres; x += (Math.floor(q / .07) % 2 ? 1 : -1) * (q < .25 ? 4 : 2); if (q < .1) { sx = 1.08; sy = .92; } }   // 斷掉那一下：箱子晃兩下，蓋子關著
      let leak = 0; if (t >= P.hop && t < P.hold) { const q = (t - P.hop) / .24, i = Math.floor(q), u = q - i, amp = 6 + i * 5; if (u < .18) { sx = 1.12; sy = .86; } else { y -= Math.sin((u - .18) / .82 * Math.PI) * amp; x += (i % 2 ? -1 : 1) * (u < .6 ? 4 : 2); sy = 1.04; } leak = (i + u) / P.hops; }
      else if (t >= P.hold && op < 0) { sx = 1.16; sy = .8; x += Math.floor(t * 40) % 2 ? 2 : -2; leak = 1; }
      if (op >= 0) { if (op < .07) { sx = .86; sy = 1.22; } else if (op < .15) { sx = 1.1; sy = .92; } }
      shadow(x, CX_FL + 2, 72 - Math.min(40, (CX_FL - y) * .4), .35); chest(op >= 0, x, y, sx, sy);
      if (leak > 0 && op < 0) { const yy = y - 26 * sy, w = Math.round(10 + leak * 2); g.globalAlpha = .35 + leak * .65; g.fillStyle = C[1]; g.fillRect(cxQ(x - w * 2), cxQ(yy), w * 4, CX); g.globalAlpha = 1; for (let i = 0; i < 5; i++) { const h = 1 + Math.floor((Math.sin(now / 60 + i * 2) + 1) * (.6 + leak * 1.6)); cell(x - 20 + i * 9, yy - h * CX, 1, h, P.lv === 3 ? CX_RB[(i + Math.floor(now / 90)) % 6] : C[i % 2], .35 + leak * .5); } }   // 蓋子的縫漏光
      if (op >= 0) { g.globalAlpha = .75 + breathe * 2; g.fillStyle = C[1]; g.fillRect(cxQ(x - 24), cxQ(y - 34 * sy), 48, 8); g.fillStyle = C[0]; g.fillRect(cxQ(x - 16), cxQ(y - 34 * sy), 32, 4); g.globalAlpha = 1; }
      if (op >= 0 && op < .35) { const a = 1 - op / .35, w = [40, 48, 56, 60][P.lv]; for (let i = 0; i < 4; i++) { g.globalAlpha = a * .32; g.fillStyle = C[i > 1 ? 0 : 1]; const ww = cxQ(w * (1 - i * .2)); g.fillRect(mid - cxQ(ww / 2), 0, ww, CX_FL - 32); } g.globalAlpha = 1; }   // 往上衝的光柱
    }
    dust(t, P.land, 8, mid, 30); if (t > P.hop && t < P.hold) for (let i = 0; i < P.hops; i++) dust(t, P.hop + i * .24 + .22, 4, mid, 28);
    if (+st.dataset.stay && t < .25) { const im = cxImg(typeof MAT_IMG !== 'undefined' && MAT_IMG.key || KEY_IMG[0]); if (im) bits(im, 9, 1 - cxC(t / .25)); }   // 再試一次：上一把斷掉的淡掉
    if (P.key && t >= P.kin && (P.key === 2 || t < P.kres + .4)) { const kx = mid, ky = CX_FL - 14, q = cxC((t - P.kin) / .3), e = 1 - Math.pow(1 - q, 2), im = cxImg(typeof MAT_IMG !== 'undefined' && MAT_IMG.key || KEY_IMG[0]), a = t - P.kres;
      if (a < 0) { const x = kx + 24 + (1 - e) * 120, y = ky - (1 - e) * 60 - Math.sin(q * Math.PI) * 12, tw = t > P.kturn ? Math.abs(Math.cos((t - P.kturn) / .23 * Math.PI)) : 1; if (im) { g.save(); g.translate(cxQ(x), cxQ(y)); g.scale(-1, Math.max(.25, tw)); g.drawImage(im, -24, -24, 48, 48); g.restore(); } }
      else if (P.key === 1) { const u = cxC(a / .4); if (im && a < .16) { g.save(); g.globalAlpha = 1 - a / .16; g.translate(cxQ(kx + 24 - u * 20), cxQ(ky)); g.scale(-1, 1); g.drawImage(im, -24, -24, 48, 48); g.restore(); g.globalAlpha = 1; }
        for (let i = 0; i < 10; i++) { const q = cxC((u - i * .03) / .7), an = i * .63; if (q > 0 && q < 1) cell(kx + 8 + (i % 5) * 8 + Math.cos(an) * q * 14, ky - q * (18 + i % 4 * 9), q < .4 && i % 3 === 0 ? 2 : 1, q < .4 && i % 3 === 0 ? 2 : 1, i % 2 ? '#ffffff' : '#ffe08a', 1 - q * .7); } }   // 用掉了：鑰匙化成亮點不見
      else if (im) { bits(im, a, 1); if (a < .18) for (let i = 0; i < 5; i++) cell(kx + 14 + Math.cos(i * 1.26) * a * 160, ky + Math.sin(i * 1.26) * a * 130, 1, 1, i % 2 ? '#ffffff' : '#ffe08a'); } }
    // 打開時噴出來的亮片
    if (op > 0 && op < 1.1) { const n = [10, 16, 26, 34][P.lv]; for (let i = 0; i < n; i++) { const a = -Math.PI * (.08 + .84 * ((i * .618) % 1)), v = 90 + (i * 37 % 70) + P.lv * 14, q = op - (i % 4) * .03, life = .6 + (i % 5) * .1; if (q <= 0 || q > life) continue; const x = mid + Math.cos(a) * v * q, y = CX_FL - 36 + Math.sin(a) * v * q * 1.25 + 210 * q * q; if (y > CX_FL + 4) continue; cell(x, y, i % 4 === 0 && q < .3 ? 2 : 1, i % 4 === 0 && q < .3 ? 2 : 1, P.lv === 3 ? CX_RB[i % 6] : C[i % 3], q > life - .15 ? .5 : 1); } }
    I.forEach((o, k) => { const p = pose(o, k, t); if (!p) return; if (p.y > CX_FL - 60) shadow(p.x, o.y + 2, (o.big ? 40 : 28) - (p.air ? 12 : 0), p.air ? .18 : .32); put(o, p.x, p.y, p.sx, p.sy); });
    // 寶物浮著時、和最後停下來時，旁邊一閃一閃
    if (P.lv >= 1 && I[0] && t > P.it[0].a + .2) { const p = pose(I[0], 0, t), R = I[0].big ? 30 : 22; for (let i = 0; i < (P.lv >= 2 ? 4 : 2); i++) { const s = Math.sin(now / 260 + i * 1.7); if (s > 0) star(p.x + [-1, 1, -.8, .9][i] * R, p.y - 24 + [-18, -10, 14, 18][i], P.lv === 3 ? CX_RB[i * 2 % 6] : C[1], s); } }
    if (op > 0 && op < .09) { g.globalAlpha = P.lv >= 2 ? .5 : .32; g.fillStyle = C[0]; g.fillRect(-4, -4, W + 8, H + 8); g.globalAlpha = 1; }
    g.restore(); };
  const badges = t => I.forEach((o, k) => { const F = P.it[k]; if (t >= F.a + F.up + F.stay + F.d) { o.e.style.left = o.x + 'px'; o.e.style.top = o.y + 'px'; o.e.classList.add('on'); o.e.classList.toggle('big', o.big); } });
  const word = t => { const w = P.key === 2 && t >= P.kres + .5 ? ['沒打開', 1] : P.key && t > P.kres && t < P.kres + (P.key === 2 ? .5 : .3) ? [P.key === 2 ? '啪！' : '喀', P.key === 2 ? 1 : 0] : ['', 0]; if (lab.textContent !== w[0]) { lab.textContent = w[0]; lab.classList.toggle('bad', !!w[1]); } };
  const tell = () => { if (CX_RUN === st) CX_ON = 0; while (say.length) gladSay(say.shift()); };
  const end = () => { if (done) return; done = true; tell(); CX_PREV = { t:T, z:Z, H:cxH(P.n), it:I.map(o => ({ im:o.im, big:o.big, x:o.x, y:o.y })) }; box.removeEventListener('click', skip, true); st.classList.add('cxdn'); if (rest) { rest.classList.add('on'); rest.style.pointerEvents = 'none'; setTimeout(() => { rest.style.pointerEvents = ''; }, 400); } try { renderAll(); } catch (e) { console.error(e); } };   // 按鈕先出來再重畫後面那頁。剛出來的按鈕 0.4 秒先不能按：連點兩下、演完那一刻想點跳過，都不會多開一箱
  const skip = e => { if (done || e.target.closest('#popX')) return; e.stopPropagation(); e.preventDefault(); jump = 1; end(); if (!snd.op) { snd.op = 1; opened(); } };   // 沒打開也走這裡，聲音在 opened 分
  const opened = () => { CX_ON = 0; if (typeof SFX !== 'function') return; if (P.key === 2) { if (!snd.ky) { snd.ky = 1; SFX('snip', { near:1, v:.6 }); } return; } SFX('chest_open', { near:1 }); if (+st.dataset.coin) SFX('coin', { d:260 }); };
  box.addEventListener('click', skip, true); if (cxCalm) { jump = 1; end(); snd.op = 1; opened(); }
  const go = () => { if (!st.isConnected || !$('mission').classList.contains('on')) { box.removeEventListener('click', skip, true); tell(); if (!done) { if (log) ev(P.key === 2 ? 'warn' : 'good', '寶箱', log); if (CX_RUN === st) renderAll(); } return; }
    const now = performance.now(); let t = (now - t0) / 1000 * (P.cont ? 1.35 : 1); /* 再開一個：快一點 */ if (jump) t = Math.max(t, P.end + 1);
    if (!jump) { S1('dr', P.land, t, 'chest_drop'); if (P.key) S1('ky', P.kres, t, P.key === 2 ? 'snip' : 'anvil_soft', { v:.6 }); if (t >= P.open && !snd.op) { snd.op = 1; if (t - P.open < .4) opened(); else CX_ON = 0; } if (P.lv >= 2) S1('st', P.open + .4, t, 'forge_star', { v:.8 }); }
    if (!done || now - last > 60) { last = now; draw(t, now); } /* 停下來以後畫慢一點，手機不會燙 */ badges(t); word(t); if (t >= P.end) end(); requestAnimationFrame(go); };
  go(); }; }
