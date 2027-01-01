// §H0-細　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · feel.js：動作細膩度（方絢 12/22「將目前有的動畫都加以優化」）
//   一、共用的小動作：站著會呼吸、眨眼；腳步揚一點塵；表情泡泡彈出來、慢慢浮；台詞一個字一個字出來；晚上的演出，台詞和表情畫在夜色上面
//   二、第一批重演：升級、早起練功、求婚、婚禮、喜酒。台詞、先後、秒數都照原本
//   只管畫面，不改數值；會動的小東西都照演出的時間算（不存狀態），暫停、跳過都不會亂
'use strict';
const FL = { live:null, emo:[], say:[], top:[], tf:null, night:0 };
const flCalm = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })();
const flR = i => { const s = Math.sin(i * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };
const flK = (p, a, b) => Math.max(0, Math.min(1, (p - a) / (b - a)));
const flIO = k => k < .5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k), flO = k => 1 - (1 - k) * (1 - k);
const flBack = k => { const c = 1.9, q = k - 1; return 1 + (c + 1) * q * q * q + c * q * q; };   // 彈過頭一點再回來
const flPx = (x, y, w, h, c) => { const G = FL.gr; if (G) { const q = v => Math.max(G, Math.round(v / G) * G), X = Math.round(x / G) * G, Y = Math.round(y / G) * G; ctx.fillStyle = c; ctx.fillRect(X, Y, q(w), q(h)); return; } /* 升級那層的格子跟地圖上的小人一樣大（方絢 12/22「維持 Q 版 可愛」） */ ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
const flA = (a, f) => { if (a <= 0) return; const g = ctx.globalAlpha; ctx.globalAlpha = g * Math.min(1, a); try { f(); } finally { ctx.globalAlpha = g; } };

// ---------- 一、人的小動作 ----------
// 小人的圖往下壓 n 格（腳不動）、上半身往前傾 lean 格、閉眼；手上的武器跟著身體一起
const FL_CV = new WeakMap(), FL_CUT = KEN_OY + 12;
function flVar(base, bare, n, lean, shut){ let m = FL_CV.get(base); if (!m) FL_CV.set(base, m = {}); const k = n + '|' + lean + '|' + (shut ? 1 : 0); if (m[k]) return m[k];
  const c = document.createElement('canvas'); c.width = KEN_W; c.height = KEN_H; const g = c.getContext('2d'), src = bare || base;
  let wp = null; if (bare && bare !== base) { wp = document.createElement('canvas'); wp.width = KEN_W; wp.height = KEN_H; const q = wp.getContext('2d'), A = base.getContext('2d').getImageData(0, 0, KEN_W, KEN_H), B = bare.getContext('2d').getImageData(0, 0, KEN_W, KEN_H).data;
    for (let i = 0; i < B.length; i += 4) if (A.data[i] === B[i] && A.data[i + 1] === B[i + 1] && A.data[i + 2] === B[i + 2] && A.data[i + 3] === B[i + 3]) A.data[i + 3] = 0; q.putImageData(A, 0, 0); }
  g.drawImage(src, 0, FL_CUT, KEN_W, KEN_H - FL_CUT, 0, FL_CUT, KEN_W, KEN_H - FL_CUT);
  const t1 = FL_CUT - 6; g.drawImage(src, 0, t1, KEN_W, 6, Math.round(lean / 2), t1 + n, KEN_W, 6); g.drawImage(src, 0, 0, KEN_W, t1, lean, n, KEN_W, t1);
  if (shut) { const y1 = FL_CUT + n, d = g.getImageData(0, 0, KEN_W, y1), P = d.data, at = (x, y) => (y * KEN_W + x) * 4, E = [], EC = (src.eyes || []).map(c => parseInt(c.slice(1), 16));   // 眼睛上半格換成皮膚、下半格留一條線
    for (let y = KEN_OY - 2; y < y1; y++) for (let x = 0; x < KEN_W; x++) { const i = at(x, y); if (P[i + 3] && (P[i] === 0x26 && P[i + 1] === 0x2b && P[i + 2] === 0x44 || EC.length && x >= KEN_OX + 4 && x < KEN_OX + 12 && y >= KEN_OY + 7 + n && y <= KEN_OY + 12 + n && EC.includes(P[i] << 16 | P[i + 1] << 8 | P[i + 2]))) E.push([x, y]); }
    E.forEach(([x, y]) => { const i = at(x, y); if (E.some(e => e[0] === x && e[1] === y + 1)) { const j = at(x + 1, y); [0, 1, 2].forEach(q => P[i + q] = P[j + q]); } else { P[i] = 0x3f; P[i + 1] = 0x26; P[i + 2] = 0x31; } }); g.putImageData(d, 0, 0); }
  if (wp) g.drawImage(wp, 0, n);
  try { KEN_TOPS.set(c, kenTop(base)); } catch (e) {}   // 頭上的泡泡不跟著呼吸抖
  return m[k] = c; }
{ const k0 = kenCanvas; kenCanvas = function(h, kind, f, expr, armed){ const cv0 = k0(h, kind, f, expr, armed), L = FL.live; if (!L || L.h !== h || L.used) return cv0; L.used = 1;
    if (!['idle', 'crouch', 'walk'].includes(kind)) return cv0; const o = L.o || {}, ph = sprHash(sprSeed(h)) % 5000, t = L.now + ph; let n = o.sq || 0;
    const pose = typeof hmPose === 'function' && hmPose();   // 舉武器拍照那一下不呼吸、不眨眼：手畫在固定的位置
    if (kind !== 'walk' && !o.sq && !flCalm && (!S.paused || BYS || L.on) && !pose) n = (t % 2300) > 1350 ? 1 : 0;   // 呼吸：2.3 秒一輪
    const shut = o.shut || (kind !== 'walk' && !flCalm && (!S.paused || BYS || L.on) /* 整頁事務所開著時遊戲是停的，人還是會呼吸 */ && !FL.still && !GWIN && !pose && ((t % 3700) < 130 || (ph % 3 === 0 && (t % 3700) > 260 && (t % 3700) < 370)));   // 眨眼；有的人會連眨兩下
    if (shut && h === S.hero) FL.shutAt = performance.now();   // 每月照片避開閉眼的那一格（life.js shotTry）
    if (!n && !o.lean && !shut) return cv0; return flVar(cv0, armed ? k0(h, kind, f, expr, armed === 3 && twinH(h) ? 4 : false) : null, n, o.lean || 0, shut); }; }
{ const d0 = drawSprite; drawSprite = function(c, h, x, y, lying, now, opt){ if (c !== ctx || lying) return d0.apply(this, arguments);
    const p0 = FL.live; FL.live = { h, now, o:opt, used:0 }; try { if (opt && opt.moving && typeof LFE !== 'undefined' && LFE && !flCalm) flStep(x, y, now, opt.left, sprHash(sprSeed(h)) % 97); return d0.apply(this, arguments); } finally { FL.live = p0; } }; }
{ const v0 = vcSnap, e0 = elvPic, st = (f, t, a) => { FL.still = 1; try { return f.apply(t, a); } finally { FL.still = 0; } }; vcSnap = function(){ return st(v0, this, arguments); }; elvPic = function(){ return st(e0, this, arguments); }; }   // 拍照、存成圖的那一下不眨眼
// 腳步：每踩一下，腳後面揚一小團塵
function flStep(x, y, now, left, s){ const T = 280, d = left ? 1 : -1; for (let j = 0; j < 2; j++) { const n = Math.floor(now / T) - j, k = (now - n * T) / (T * 2); for (let i = 0; i < 2; i++) { const r = flR(n * 7 + i + s); flA((1 - k) * .75, () => flPx(x + d * (3 + k * (7 + r * 5)) + r * 2, y - k * (2 + r * 4), r > .5 ? 2 : 1, r > .5 ? 2 : 1, ['#fff4d8', '#e9dcc0', '#c9b090'][Math.floor(r * 3)])); } } }

// 同一個泡泡：從第一次出現算起過了多久（離開 0.25 秒以上再出現算新的）
function flAge(L, key, x, y, now){ let e = L.find(q => q.key === key && Math.abs(q.x - x) < 40 && Math.abs(q.y - y) < 40); if (e && now - e.at > 250) { L.splice(L.indexOf(e), 1); e = null; } if (!e) { L.push(e = { key, t0:now }); if (L.length > 40) L.shift(); } e.x = x; e.y = y; e.at = now; return now - e.t0; }
{ const e0 = drawEmo; drawEmo = function(c, nm, x, yB, now, pe){ if (c === ctx && typeof SCE !== 'undefined') { const m = ctx.getTransform(), q = 360 / cv.width; SCE.oc.push([(m.a * x + m.e) * q - 9 * m.a * pe * q, (m.d * yB + m.f) * q - 17 * m.d * pe * q, 18 * m.a * pe * q, 18 * m.d * pe * q]); } if (c !== ctx || flCalm) return e0.apply(this, arguments); const a = flAge(FL.emo, nm, x, yB, performance.now()); if (a >= 220) return e0(c, nm, x, yB + Math.round(Math.sin(a / 420) * .6) * pe, now, pe);
    const F = emoFrame(nm, now); if (!F) return; const { s, i } = F, k = flBack(Math.max(.12, a / 220)), w = s.e.w * pe * k, hh = s.e.h * pe * k; c.drawImage(s.cv, i * s.e.w, 0, s.e.w, s.e.h, Math.round(x - w / 2), Math.round(yB - hh), Math.round(w), Math.round(hh)); }; }
// 台詞：框先彈出來，字一個一個出來（跟平常說話一樣）
akSay = function(x, y, t, who){ if (t == null || t === '') return; t = String(t); const m = ctx.getTransform(); ctx.save(); const r0 = cv.width / 360, sx = (m.a * x + m.c * y + m.e) / r0, sy = (m.b * x + m.d * y + m.f) / r0;
  const age = flCalm ? 1e4 : flAge(FL.say, t.replace(/\d+/g, '#') /* 倒數的數字在變，還是同一句 */, sx, sy, performance.now()), TP = tonePlan(t, who || null, { cap:who ? 2200 : 1600 }), z = age < 170 ? .55 + .45 * flBack(age / 170) : 1;
  ctx.setTransform(r0, 0, 0, r0, 0, 0); ctx.textAlign = 'left'; ctx.font = '13px GenSen, Cubic11, sans-serif'; const w0 = 360, TL = toneLay(ctx, TP, 230), O = 2.6, w = TL.w + 20, hh = 9 + TL.h, bx = Math.round(clamp(sx - w / 2, 5, Math.max(5, w0 - 5 - w))), by = Math.round(sy - 5 - hh), tx = clamp(sx, bx + 12, bx + w - 12);
  if (sx < -40 || sx > w0 + 40) { ctx.restore(); return; }
  if (typeof SCE !== 'undefined') SCE.oc.unshift([bx, by, w, hh + 8]);   // 晚上的燈光避開台詞
  if (z !== 1) { ctx.translate(tx, sy); ctx.scale(z, z); ctx.translate(-tx, -sy); }
  ctx.fillStyle = 'rgba(63,38,49,.35)'; ctx.fillRect(bx + 2, by + hh + 1, w - 2, 2.5);
  ctx.fillStyle = AK_OL; ctx.fillRect(bx, by, w, hh); ctx.beginPath(); ctx.moveTo(tx - 5 - O, by + hh - 1); ctx.lineTo(tx + 5 + O, by + hh - 1); ctx.lineTo(tx, sy + 2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.fillRect(bx + O, by + O, w - 2 * O, hh - 2 * O); ctx.beginPath(); ctx.moveTo(tx - 5, by + hh - O - .5); ctx.lineTo(tx + 5, by + hh - O - .5); ctx.lineTo(tx, sy - 2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = AK_OL; tonePaint(ctx, TP, Math.max(0, age - 90), bx + 10, by + 5, 230); ctx.restore(); };   // 字照語氣出來（tone.js；演出長度固定，最多 1.6 秒跑完；有寫是誰說的最多 2.2 秒）
// 晚上、清晨的演出：台詞、表情、光留到夜色蓋好之後才畫
const flTop = f => { FL.top.push(f); };
// 演出的時候，路過的村民往兩邊讓開，不站在主角前面
function flRoom(L){ if (L.X == null || L.k === 'dly' && !L.it.T.D.room) return; const dt = Math.min(.05, Math.max(0, (L.c - (FL.rc || 0)) / 1000)); FL.rc = L.c; vilPos.forEach(p => { const d = p.x - L.X; if (p.in || p.cl || Math.abs(p.y + VOFF[p.t || 0] - L.Y) > 14 || Math.abs(d) > 62) return; const s = d < 0 ? -1 : 1; p.x += s * 34 * dt; p.tx = L.X + s * 70; }); }
// 客人要讓開多遠：靠在一起的（大人帶小孩）整組移一樣的距離；一組一組往外排，組跟組至少隔 16 格
function flPush(x){ const Q = (FL.gs || []).slice().sort((a, b) => a - b), G = []; Q.forEach(v => { const g = G[G.length - 1]; if (g && v - g[1] < 14) g[1] = v; else G.push([v, v]); });
  for (const s of [-1, 1]) { let at = 56; const L = G.filter(g => ((g[0] + g[1]) / 2 < FL.gx) === (s < 0)).map(g => s < 0 ? [FL.gx - g[1], FL.gx - g[0], g] : [g[0] - FL.gx, g[1] - FL.gx, g]).sort((a, b) => a[0] - b[0]);
    for (const [a, b, g] of L) { const m = Math.max(0, at - a); if (x >= g[0] - 1 && x <= g[1] + 1) return s * m; at = b + m + 16; } } return 0; }
{ const v0 = vcMap; vcMap = function(now){ const L = LFE, on = L && (L.k !== 'dly' || L.it.T.D.room) && L.X != null && !offline, t = performance.now(), dt = Math.min(.05, Math.max(0, (t - (FL.gt || t)) / 1000)); FL.gt = t; if (on) { FL.gx = L.X; FL.gy = L.Y; } const k0 = FL.gk || 0; FL.gk = clamp(k0 + (on ? dt : -dt) / 1.1, 0, 1); if (!FL.gk) return v0(now);
    const d0 = drawSprite, f0 = ctx.fillRect, k = flIO(FL.gk), go = FL.gk !== k0, near = y => Math.abs(y - FL.gy) < 15, mv = x => { const r = flPush(x); return r ? Math.round(x + r * k) : x; }, seen = [];
    drawSprite = function(c, h, x, y, ly, n, o){ if (near(y)) seen.push(x); const X = near(y) ? mv(x) : x; return d0(c, h, X, y, ly, n, go && X !== x ? Object.assign({}, o, { moving:true, left:(x < FL.gx) === !!on }) : o); }; ctx.fillRect = function(x, y, w, q){ return f0.call(ctx, w === 12 && q === 2 && near(y) ? mv(x + 6) - 6 : x, y, w, q); }; try { return v0(now); } finally { drawSprite = d0; ctx.fillRect = f0 /* 放回原本那個，不用 delete：字層包的那一層（map.js pxText）才不會被刪掉 */; FL.gs = seen; } }; }   // 旅館的客人固定站在池塘邊、廣場：演出時走到旁邊，演完走回來
{ const l0 = lfeDraw; lfeDraw = function(now){ if (LFE) flRoom(LFE); if (LFE) { if (LFE.c === FL.pc && (S.paused || S.q || !lfeRun())) now = FL.pn ?? now; else FL.pn = now; FL.pc = LFE.c; } return l1(now); }; function l1(now){ if (!LFE) { FL.tf = null; return l0(now); } FL.top.length = 0; FL.tf = ctx.getTransform(); const hr = hourOf(), dark = hr < 7.5 || hr >= 18; if (!dark) { l0(now); const T = FL.top.splice(0); T.forEach(f => f()); return; }
    const s0 = akSay, e0 = emoAt, c0 = careDim; careDim = (...a) => flTop(() => c0(...a)); akSay = (...a) => flTop(() => s0(...a)); emoAt = (...a) => { const g = ctx.globalAlpha; flTop(() => flA(g, () => e0(...a))); }; try { l0(now); } finally { akSay = s0; emoAt = e0; careDim = c0; } }; }
{ const t0 = lzTopFx; lzTopFx = function(now){ t0(now); if (!FL.top.length || !FL.tf) return; const T = FL.top.splice(0); ctx.save(); ctx.setTransform(FL.tf); ctx.imageSmoothingEnabled = false; ctx.globalAlpha = 1; try { T.forEach(f => f()); } finally { ctx.restore(); FL.tf = null; } }; }
{ const t0 = lzTopFx; lzTopFx = function(now){ t0(now); const k = CARE_VEIL; CARE_VEIL = 0; if (!k || !LFE || !lfeRun(LFE.end) /* 暫停、開選單時不蓋，跟結尾變暗同一個規則 */) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = k; ctx.fillStyle = '#10121e'; ctx.fillRect(0, 0, cv.width, cv.height); ctx.restore(); }; }   // §K4 v23.14：換場變暗蓋在最上面，草、蝴蝶、泡泡一起暗
// 鏡頭：重要的時候慢慢推近（每段給 cam(el) → [左右, 上下, 倍數]）
{ const w0 = worldCam; worldCam = function(h, hm, now){ const r = w0(h, hm, now), L = LFE; if (!L || h !== H() || V.pan != null) return r; const D = LFED[L.k], C = L.k === 'dly' ? L.it.T.D.cam : D.cam; if (!C || flCalm && !D.calm /* 手機設了「減少動態」：鏡頭不推近；有寫 calm 的那段一開始就停在看得到橫幅的位置，也不動 */) return r; const [dx, dy, z] = C(L.c, L); return [r[0] + dx, r[1] + dy, r[2] * z]; }; }

// ---------- 小東西 ----------
const FL_C = { p:'#ff8fa8', r:'#e84570', d:'#b02a56', w:'#ffffff', y:'#f7c94a', Y:'#fff3a0', o:'#c98f2c', g:'#6cc04a', G:'#3f8a3a', b:'#8a5a30', B:'#b9824e', c:'#cfe3f2', s:'#8b9bb4', v:'#f4eef8', V:'#d8cfe6', k:'#3f2631', x:'#c0563f' };
const flSp = (k, rows) => haSpr('fl_' + k, rows, FL_C);
const flHeartC = () => flSp('heart', ['.pr.rr.', 'pwrrrrr', 'prrrrrd', '.rrrrd.', '..rrd..', '...d...']);
const flPut = (c, x, yb, z = 1) => { const w = c.width * z, h = c.height * z; ctx.drawImage(c, Math.round(x - w / 2), Math.round(yb - h), Math.round(w), Math.round(h)); };
// 愛心：一顆一顆彈出來、左右飄著往上、變淡
function flHearts(x, y, el, a, n = 4, T = 2400){ if (el < a) return; const q = el - a; for (let i = 0; i < n; i++) { const d = q - i * T / n; if (d < 0) continue; const k = (d % T) / T, r = flR(i + Math.floor(d / T) * 11); flA(k > .7 ? (1 - k) / .3 : 1, () => flPut(flHeartC(), x + (r - .5) * 30 + Math.sin(k * 7 + i) * 4, y - flO(k) * 34, k < .12 ? flBack(k / .12) : 1)); } }
// 花瓣：翻著面往下飄，每片快慢不一樣
const FL_PET = [['#ffd3df', '#f7a8c0'], ['#ffffff', '#e8d4e0'], ['#f7a8c0', '#e07a9c']];
function flPetal(x, y, ph, i){ const [a, b] = FL_PET[i % 3], f = Math.floor(ph) % 4; if (f === 0) { flPx(x, y, 3, 1, a); flPx(x, y + 1, 3, 1, b); flPx(x + 1, y - 1, 2, 1, a); } else if (f === 1) { flPx(x, y, 2, 2, a); flPx(x + 1, y + 2, 1, 1, b); } else if (f === 2) { flPx(x, y, 1, 3, b); } else { flPx(x, y, 2, 2, b); flPx(x, y - 1, 1, 1, a); } }
function flPetals(x0, x1, y0, y1, el, a, n){ if (flCalm) return; for (let i = 0; i < n; i++) { const T = 3600 + flR(i) * 2400, d = el - a - flR(i + 50) * 2600; if (d < 0) continue; const k = (d % T) / T, j = Math.floor(d / T); flA(k > .92 ? (1 - k) / .08 : 1, () => flPetal(x0 + flR(i * 3 + j) * (x1 - x0) + Math.sin(k * 9 + i) * 7, y0 + (y1 - y0) * k, d / 170 + i, i)); } }
// 往上拋一把花瓣，再散開落下
function flToss(x, y, el, a, s, n = 9){ if (flCalm) return; const t = (el - a) / 1000; if (t < 0 || t > 1.9) return; for (let i = 0; i < n; i++) { const r = flR(i + s), q = flR(i * 3 + s), px = x + (r - .5) * 52 * Math.min(1, t * 1.4) + Math.sin(t * 5 + i) * 3, v = 46 + q * 30, py = y - v * t + 34 * t * t + Math.max(0, t - .8) * 4; if (py < V_WALK + 200) flA(t > 1.5 ? (1.9 - t) / .4 : 1, () => flPetal(px, Math.min(py, y + 16), t * 8 + i, i)); } }
// 閃光：十字星，先大後小
const flTwk = (x, y, k, c = '#fff6a8') => { if (k <= 0 || k >= 1) return; const s = Math.round(Math.sin(k * Math.PI) * 4); flPx(x - s, y, s * 2 + 1, 1, c); flPx(x, y - s, 1, s * 2 + 1, c); flPx(x - 1, y - 1, 3, 3, '#ffffff'); };
function flBurst(x, y, el, a, n, cs, s, v = 46, l = 620){ if (flCalm) return; const q = el - a; if (q < 0 || q > l) return; const k = q / l; for (let i = 0; i < n; i++) { const an = i / n * 6.283 + flR(i + s), d = flO(k) * v * (.55 + flR(i * 5 + s) * .5), z = k < .5 ? 2 : 1; flA(1 - k * k, () => flPx(x + Math.cos(an) * d, y + Math.sin(an) * d * .8 + k * k * 10, z, z, cs[i % cs.length])); } }
// 影子
const flSh = (x, y, w = 8, a = .22) => { ctx.fillStyle = `rgba(0,0,0,${a})`; ctx.beginPath(); ctx.ellipse(x, y + 1, w, 2.4, 0, 0, 7); ctx.fill(); };
// 跳一下：蹲 → 跳 → 落地壓一下。回傳 [往上幾格, 壓幾格]
function flHop(q, up = 7){ if (flCalm || q < 0 || q >= 620) return [0, 0]; if (q < 110) return [0, 2]; if (q < 470) { const k = (q - 110) / 360; return [Math.round(Math.sin(k * Math.PI) * up), 0]; } return [0, q < 560 ? 2 : 1]; }
const flLoop = (el, a, T) => el < a ? -1 : (el - a) % T;
// 人：影子跟著地面，跳起來影子變小；arm＝舉起來的手（往上幾格）
const flSkin = o => { if (o._skin) return o._skin; try { return sprLooks(o).skin; } catch (e) { return '#f7c282'; } }, flCloth = o => o._cloth || clwSleeve(o) || (SPR_CLS[o.cls] || {}).c || SPR_ROLE[o.role] || (o.sex === 'f' ? '#9a5a80' : '#4a7a5a');
// ---------- 舉起來的手（方絢 12/24「檢查所有有舉手的動畫」）：跟大事一樣（bigroom.js ARMS），用身體原本那隻手：袖子 2 格、手 2 格、寬 2 格，肩膀不動，只換方向；原本垂著的那隻收掉，不會多出一隻 ----------
// 每一種：[袖子左上角], [手左上角], 在身體前面嗎, 手肘；從腳底中間算，右手，左手照鏡子
const FL_AP = { up:[[5, -5], [7, -9], 0, [6, -7]], diag:[[5, -5], [7, -7], 0], out:[[5, -5], [7, -5], 0], chest:[[3, -4], [1, -4], 1], clap:[[3, -4], [0, -4], 1], cheek:[[4, -5], [4, -7], 1], face:[[4, -5], [2, -7], 1], hold:[[5, -4], [6, -3], 0], hold2:[[5, -5], [6, -4], 0] };
// 數字是舉多高：1～2 往前伸、3 斜斜舉、4 以上舉高；也可以直接寫名字（face 擋在臉前、cheek 擦臉、chest 放胸前、hold／hold2 牽手）
const flPoseK = u => !u ? '' : typeof u === 'string' ? u : u <= 2 ? 'out' : u < 4 ? 'diag' : 'up';
// 手在哪裡（手的正中間，從腳底中間算）：手上的東西照這個畫，才會跟著手
const flHandAt = (u, d = 1) => { const P = FL_AP[flPoseK(u)] || [[0, 0], [4, -3]]; return [d > 0 ? P[1][0] + 1 : -P[1][0] - 1, P[1][1] + 1]; };
// 握著東西的手指：東西畫完再畫，手才在東西前面（x、y＝那個人腳底中間）
const flGrip = (o, x, y, u, d = 1) => { const [a, b] = flHandAt(u, d); flPx(x + a - 1, y + b - 1, 2, 2, flSkin(o)); };
const FL_AC = new WeakMap();
function flArmCv(cv, o, F, B, dy = 0){ F = flPoseK(F); B = flPoseK(B); if (!F && !B) return cv; const sk = flSkin(o), cl = flCloth(o), key = [F, B, dy, sk, cl].join('|'); let m = FL_AC.get(cv); if (!m) FL_AC.set(cv, m = {}); if (m[key]) return m[key];
  const mk = () => { const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; return c; }, c = mk(), g = c.getContext('2d'), b = mk(), q = b.getContext('2d'), X0 = KEN_OX + 8, Y0 = KEN_FOOT + dy;
  q.drawImage(cv, 0, 0); q.fillStyle = '#3f2631'; if (F) { q.clearRect(30, Y0 - 3, 3, 3); q.fillRect(28, Y0 - 3, 2, 2); } if (B) { q.clearRect(15, Y0 - 3, 3, 3); q.fillRect(18, Y0 - 3, 2, 2); }   // 垂著的手收掉
  { const im = q.getImageData(0, Y0 - 9, b.width, 10), D = im.data, W = b.width, on = (x, y) => D[(y * W + x) * 4 + 3], cut = []; for (let y = 1; y < 9; y++) for (let x = 0; x < W; x++) if ((F && x > X0 + 5 || B && x < X0 - 6) && on(x, y) && !on(x, y - 1) && !on(x, y + 1)) cut.push([x, y]); cut.forEach(([x, y]) => q.clearRect(x, Y0 - 9 + y, 1, 1)); }   // 收掉之後剩下一格凸出來的外框也收掉
  const L = [[F, 1], [B, -1]].filter(a => FL_AP[a[0]]).map(([k, d]) => { const [s, h, front, el] = FL_AP[k], R = [[s, cl], [h, sk]]; if (el) R.splice(1, 0, [el, cl]); return { front, R:R.map(([[x, y], col]) => [X0 + (d > 0 ? x : -x - 2), Y0 + y, col]) }; });
  const edge = a => { g.fillStyle = '#3f2631'; a.R.forEach(([x, y]) => { g.fillRect(x - 2, y - 1, 6, 4); g.fillRect(x - 1, y - 2, 4, 6); }); };   // 外框 2 格
  L.forEach(a => { if (!a.front) edge(a); }); g.drawImage(b, 0, 0); L.forEach(a => { if (a.front) { g.fillStyle = '#3f2631'; a.R.forEach(([x, y]) => g.fillRect(x - 1, y - 1, 4, 4)); } else { const [x, y] = a.R[a.R.length - 1], r = x > X0; g.fillStyle = '#3f2631'; g.fillRect(r ? Math.max(x - 1, X0 + 6) : x - 1, y - 1, r ? x + 3 - Math.max(x - 1, X0 + 6) : Math.min(x + 3, X0 - 6) - x + 1, 4); }   /* 手跟精靈的長耳朵疊在一起時，中間留一條線 */ a.R.forEach(([x, y, col]) => { g.fillStyle = col; g.fillRect(x, y, 2, 2); }); });
  if (cv.eyes) c.eyes = cv.eyes; try { KEN_TOPS.set(c, kenTop(cv)); } catch (e) {} return m[key] = c; }
// 小人的圖直接換成舉著手的，呼吸、彎腰、轉身、放大都跟著身體
{ const k0 = kenCanvas; kenCanvas = function(h, kind, f, expr, armed){ const A = FL.arm, cv = k0(h, kind, f, expr, armed === 3 && A && A.h === h ? 1 : armed); /* 舉手、拿東西時另一把刀先收著 §D2-雙刀 */ if (!A || A.h !== h || !['idle', 'walk', 'crouch'].includes(kind)) return cv; const Q = A.Q, qF = Q && (FL.lf ? Q.L : Q.R), qB = Q && (FL.lf ? Q.R : Q.L); let F = A.F || qF, B = A.B || qB; if (Q && Q.hold) { if (qF && A.F) { F = qF; B = B || A.F; } if (qB && A.B) { B = qB; F = F || A.B; } }   /* 拿著東西的手不動，揮手、比手勢換另一隻 */ if (armed && F && !B && (myWpn(h) || armed === 2)) { B = F; F = 0; } else if (armed && F && (myWpn(h) || armed === 2)) F = 0;   /* 拿武器的手不放開，換另一隻 */ [F, B] = rnHand(h, F, B);   /* 拿傘的手也是（rain.js） */ return flArmCv(cv, h, F, B, kind === 'walk' && f % 2 ? -1 : 0); }; }
// opt.armF 前面那隻（臉朝的那邊）、armB 後面那隻；flArm 是演出另外叫的：記下來，下一次畫這個人的時候才舉
const FL_ARQ = new WeakMap(), FL_POS = new WeakMap(), flAt = (o, x, y) => { const P = FL_POS.get(o); return P && performance.now() - P[2] < 60 ? P : [Math.round(x), Math.round(y)]; };   // flAt：舉著手的他剛剛真的畫在哪（跳起來、往後滑都算進去），東西才跟得上
{ const d0 = drawSprite; drawSprite = function(c, h, x, y, lying, now, opt){ const Q = c === ctx ? FL_ARQ.get(h) : null /* 小窗、頁面上的小人不會用掉大畫面排的手 */, p0 = FL.arm; let F = opt && opt.armF, B = opt && opt.armB; let q = null; if (Q) { FL_ARQ.delete(h); if (performance.now() - Q.t < 400) q = Q; } if (!F && !B && !q || lying) { if (p0) { FL.arm = null; try { return d0.apply(this, arguments); } finally { FL.arm = p0; } } return d0.apply(this, arguments); }
    if (c === ctx) FL_POS.set(h, [Math.round(x), Math.round(y), performance.now()]); FL.arm = { h, F, B, Q:q }; try { return d0.apply(this, arguments); } finally { FL.arm = p0; } }; }
function flArm(o, d, up){ let Q = FL_ARQ.get(o); if (!Q) FL_ARQ.set(o, Q = {}); Q.t = performance.now(); Q[d > 0 ? 'R' : 'L'] = up; }
// 拿著小東西：東西先畫、叫這個，他那隻手就伸出來握著（d＝畫面上哪一邊）
function flHold(o, x, y, d, u = 'diag'){ flArm(o, d, u); FL_ARQ.get(o).hold = 1; flGrip(o, Math.round(x), Math.round(y), u, d); }
// 醫生、教練這種整張畫好的人（rPerson）：叫 flArtArm，下一次畫這個人的時候才舉；身體的排法跟小人一樣（16×16）
const FL_ART = {}, FL_AH = {}, flArtArm = (n, F, B) => { FL_ART[n] = { F, B, t:performance.now() }; };
function flArtCv(n, cv, F, B){ let a = FL_AH[n]; if (!a || a.cv !== cv) { const c = document.createElement('canvas'); c.width = KEN_W; c.height = KEN_H; const g = c.getContext('2d'); g.drawImage(cv, 24 - (cv.width >> 1), KEN_FOOT + 1 - cv.height); const D = g.getImageData(0, 0, KEN_W, KEN_H).data, px = (x, y) => { const i = (y * KEN_W + x) * 4; return `rgb(${D[i]},${D[i + 1]},${D[i + 2]})`; }; a = FL_AH[n] = { cv, c, o:{ id:'art-' + n, _skin:px(28, KEN_FOOT - 3), _cloth:px(26, KEN_FOOT - 2) } }; } return flArmCv(a.c, a.o, F, B); }
{ const r0 = rPerson; rPerson = function(n, x, y, flip, tint, hop){ const A = FL_ART[n]; if (!A) return r0.apply(this, arguments); delete FL_ART[n]; if (tint || performance.now() - A.t > 400 || !ART.room || !ART.room[n]) return r0.apply(this, arguments);
    const cv = flArtCv(n, rideCanvas(n, 'room'), A.F, A.B), X = Math.round(x), Y = Math.round(y) - (hop || 0); ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.beginPath(); ctx.ellipse(X, Math.round(y), 5, 1.6, 0, 0, 7); ctx.fill(); ctx.save(); ctx.translate(X, 0); if (flip) ctx.scale(-1, 1); ctx.drawImage(cv, -24, Y - KEN_FOOT - 1); ctx.restore(); }; }
function flMan(o, x, y, now, opt = {}){ const [u, q] = opt.hop || [0, 0]; flSh(x, y, 8 - u * .4, .22 - u * .012); const Y = y - u + (opt.dy || 0), sq = Math.max(q, opt.sq || 0); lfeSp(o, x, Y, now, Object.assign({}, opt, { sq:sq || undefined })); return Y; }
// 拍手：兩隻手在胸前合起來、分開，合的時候冒一下
function flClap(o, x, y, now, s){ const on = Math.floor(now / 130 + s) % 2, k = on ? 'clap' : 'chest'; flArm(o, 1, k); flArm(o, -1, k); if (on) { flPx(x - 8, y - 10, 1, 2, '#fff6a8'); flPx(x + 8, y - 10, 1, 2, '#fff6a8'); } }
// 一圈暖光（夜色上面用）
function flGlow(x, y, r, a, c = '255,190,96'){ [[1, .3], [.72, .4], [.45, .5]].forEach(([k, q]) => { ctx.fillStyle = `rgba(${c},${a * q})`; ctx.beginPath(); ctx.arc(x, y, r * k, 0, 7); ctx.fill(); }); }

// ---------- 二、升級 ----------
const flLvT = () => { const f = typeof FXQ !== 'undefined' && FXQ.find(q => q.kind === 'lv'); return f ? performance.now() - f.t : -1; };
{ const d0 = drawSprite; drawSprite = function(c, h, x, y, lying, now, opt){ if (c === ctx && S && h === S.hero && !lying && !LFE && !RIDE_FRONT /* 騎在馬上不跳，人會飄在馬上面 */ && ffBits()) { const q = flLvT(); if (q >= 120 && q < 740) { const [u, s] = flHop(q - 120, 10); return d0(c, h, x, y - u, lying, now, s && opt ? Object.assign({}, opt, { sq:s }) : opt); } } return d0(c, h, x, y, lying, now, opt); }; }
const flRib = () => akArt('lvrib', 64, 16, r => { r(0, 5, 10, 9, '#b8412a'); r(54, 5, 10, 9, '#b8412a'); r(0, 5, 10, 1, '#d8603a'); r(54, 5, 10, 1, '#d8603a'); r(7, 11, 3, 3, '#7a2a20'); r(54, 11, 3, 3, '#7a2a20');   // 兩邊摺過去的緞帶
  r(7, 0, 50, 12, '#e8642e'); r(7, 0, 50, 4, '#ff9d3e'); r(7, 0, 50, 1, '#ffd060'); r(7, 10, 50, 2, '#c04a22'); [11, 52].forEach(x => { r(x, 4, 1, 3, '#ffe68a'); r(x - 1, 5, 3, 1, '#ffe68a'); }); });
{ const f0 = drawFx; drawFx = function(now, h, hm, view){ const I = FXQ.map((f, i) => [f, i]).filter(q => q[0].kind === 'lv'); if (!I.length || !ffBits()) return f0.apply(this, arguments);
    I.forEach(([f]) => FXQ.splice(FXQ.indexOf(f), 1)); f0.apply(this, arguments); I.forEach(([f]) => { if (now - f.t < f.dur) FXQ.push(f); });
    let x = 180, y = SH * .5; try { if (hm === view && h.alpha > 0 && !heroHidden(h)) { const [a, b] = view === 'vil' ? arPos(h) : [h.x, h.y]; x = 180 + (a - cam.x) * cam.z; y = SH / 2 + (b - cam.y) * cam.z; }
      else if (view === 'vil' && VRAID && ['fight', 'win', 'down'].includes(VRAID.ph)) { x = 180 + (rdX(VRAID) - cam.x) * cam.z; y = SH / 2 + (V_WALK - cam.y) * cam.z; } } catch (e) {}   // 守村、鬥技場他是另外畫的，跟著畫出來的他
    if (V.look && vOff(x, y)) return; x = clamp(x, 60, 300); y = clamp(y, 100, SH - 20);
    // §I4-1 v23.14（細跑第 17 條，方絢 12/23 選「布條往上移，跟說話一起出現」）：他正在說話，布條讓到說話框上面；闖村打贏時讓到獎勵那行字上面
    const b = HERO_BT && performance.now() - HERO_BT.at < 250 ? HERO_BT.y0 * 360 / cv.width : view === 'vil' && VRAID && VRAID.ph === 'win' ? SH / 2 + (V_WALK - 74 - cam.y) * cam.z : null, up = b == null ? 0 : clamp(y - 96 - (b - 24), 0, Math.max(0, y - 96 - 104));
    I.forEach(([f]) => { const q = now - f.t; if (q >= 0 && q < f.dur) { f.up = f.up == null || q < 200 ? up : f.up + (up - f.up) * .25; FL.lvUp = f.up; flLvDraw(x, y, q, f.dur); FL.lvUp = 0; } }); }; }
function flLvDraw(x, y, q, dur){ FL.gr = CAMZ; try { flLvDraw0(x, y, q, dur); } finally { FL.gr = 0; } }
function flLvDraw0(x, y, q, dur){ ctx.save(); const out = flK(q, dur - 380, dur);
  // 光柱：腳下升起來，一條一條細光往上跑，慢慢收窄
  const up = flO(flK(q, 0, 260)), thin = 1 - flIO(flK(q, 900, 1500)), W = 34 * thin; if (W > 1) { [[1, .13, '#ffe27a'], [.72, .16, '#ffe9a0'], [.42, .18, '#fff6c8']].forEach(([k, a, c]) => flA(a, () => flPx(x - W * k, y - 118 * up, W * 2 * k, 118 * up, c)));
    for (let i = 0; i < 9; i++) { const k = ((q + i * 211) % 620) / 620; flA((1 - k) * thin * up, () => flPx(x + (flR(i) - .5) * W * 1.7, y - k * 112 - 8, 2, 7 + flR(i + 9) * 9, '#fffbe0')); } }
  // 腳下的光圈：兩圈，先快後慢往外擴，碎成一格一格
  [0, 240].forEach((d, j) => { const k = flK(q, 90 + d, 800 + d); if (k <= 0 || k >= 1) return; const R = 10 + flO(k) * 52, n = 28; flA(1 - k * k, () => { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + j * .1, s = k < .6 ? 4 : 2; flPx(x + Math.cos(a) * R - s / 2, y + 2 + Math.sin(a) * R * .32 - 1, s, 2, i % 2 ? '#ffe14d' : '#fff6c8'); } }); });
  flBurst(x, y - 30, q, 130, 18, ['#ffe14d', '#ffffff', '#ff9d3e', '#8fe08a'], 3, 84, 820);
  // 星星：一顆接一顆，亮一下就換位置
  for (let i = 0; i < 9; i++) { const T = 760, d = q - 260 - i * 130; if (d < 0 || out > .3) continue; const k = (d % T) / T, j = Math.floor(d / T) * 13 + i; const s = Math.round(Math.sin(k * Math.PI) * 7), X = Math.round(x + (flR(j) - .5) * 124), Y = Math.round(y - 18 - flR(j + 40) * 84); flPx(X - s, Y - 1, s * 2, 2, '#ffe14d'); flPx(X - 1, Y - s, 2, s * 2, '#ffe14d'); if (s > 2) flPx(X - 2, Y - 2, 4, 4, '#ffffff'); }
  // 橫幅：從他頭上彈出來，字一個一個跳，亮光掃過去
  const b = flK(q, 220, 520); if (b > 0) { const z = flBack(b), c = flRib(), w = c.width * CAMZ * Math.min(z, 1.25), hh = c.height * CAMZ * Math.min(1.12, z), cy = y - (FL.lvUp || 0) - 60 - 36 * flO(b) + Math.sin(q / 330) * 1.5 - out * 8; flA(1 - out, () => { ctx.imageSmoothingEnabled = false; ctx.drawImage(c, Math.round(x - w / 2), Math.round(cy - hh / 2), Math.round(w), Math.round(hh));
      if (b >= 1) { const g = flK(q, 1150, 1600); if (g > 0 && g < 1) flA(.75, () => { for (let i = 0; i < 12; i++) flPx(x - 52 + g * 96 - i * .8, cy - 15.5 + i * 2, 7, 2, '#fff8dc'); }); }
      const T = 'Lv UP!', ws = [12, 12, 7, 15, 15, 9]; let X = x - ws.reduce((a, d) => a + d, 0) / 2; [...T].forEach((ch, i) => { const k = q - 380 - i * 65; if (k > 0 && ch !== ' ') { const j = k < 240 ? -Math.sin(k / 240 * Math.PI) * 9 : 0; fxText(ch, X + ws[i] / 2, cy - 2 + j, k < 160 ? '#fff3a0' : '#ffffff', 23); } X += ws[i]; }); }); }
  ctx.restore(); }

// ---------- 三、求婚（F5-演 ③；台詞、秒數照原本） ----------
const flBoxC = () => flSp('boxc', ['.xxxxx.', 'xxxxxxx', 'xxyyyxx', 'ddddddd', 'ddddddd']), flRing1 = () => flSp('ring', ['.w.', 'wcw', 'y.y', 'yyy']);
function flRingBox(x, y, open, now){ if (open < .35) { flPut(flBoxC(), x, y, 1); return; } akHalf(tfArt('ringbox'), x, y + 1); const q = (now % 1300) / 1300; flTwk(x + 1, y - 5, q * 1.6, '#fff6c8'); }
function flFlies(X, Y, now, a, n = 7){ for (let i = 0; i < n; i++) { const t = now / 1000 + i * 9.7, on = Math.sin(t * 2.1 + i) > -.3; if (on) flA(a, () => { const x = X + Math.sin(t * .37 + i * 2) * 70, y = Y - 26 - 18 * flR(i) + Math.sin(t * .8 + i) * 9; flPx(x, y, 2, 2, '#fff6a8'); flA(.35, () => flPx(x - 1, y - 1, 4, 4, '#ffe27a')); }); } }
Object.assign(LFED.propose, { start:L => { L.endX = L.it.yes ? L.X - 4 : L.X - 10; },   // 演完站的地方跟最後一格同一個位置，不會滑一下
  cam:(el, L) => { const a = flIO(flK(el, 3000, 5200)), b = L.it.yes ? flIO(flK(el, 8200, 8900)) * .1 : 0, c = flIO(L.it.yes ? flK(el, 11600, 13300) : flK(el, 11000, 14000)); return [3 * a, 4 * a * (1 - c), 1 + (.24 * a + b) * (1 - c)]; },
  draw(L, el, now, h){ const X = L.X, Y = L.Y, P = L.P, yes = L.it.yes, w = lfeW(el, 0, 2600, X - 84, X - 10), kn = el >= 4000 && !(yes && el >= 10000), hug = yes ? flIO(flK(el, 10100, 10800)) : 0;
    // 對方：等在池塘邊；聽到求婚嚇一跳、答應時跳起來
    let px = X + 13 - hug * 1, pl = true, pa = 1; if (!yes && el >= 11000) { px = lfeW(el, 11000, 14000, X + 13, X + 70).x; pl = false; pa = 1 - lfeFade(el, 12500, 14000); }
    const pm = !yes && el >= 11000 && el < 14000, ph = lfeIn(el, 7000, 7620) ? flHop(el - 7000, 4) : yes && el >= 8300 && el < 9540 ? flHop((el - 8300) % 620, 6) : yes && el >= 11700 && el < 12940 ? flHop((el - 11700) % 620, 6) : [0, 0];
    const hhp = yes && el >= 11700 && el < 12940 ? flHop((el - 11700) % 620, 6) : [0, 0], still = lfeIn(el, 10800, 11600);
    flA(Math.min(pa, lfeFade(el, 0, 500)), () => flMan(P, px, Y, now, { left:pl, moving:pm, hop:ph, lean:hug >= 1 ? 1 : 0, shut:still, armF:yes && lfeIn(el, 8300, 9540) ? 2 : lfeIn(el, 7000, 8200) ? 1 : 0, expr:yes && el >= 8200 ? 'happy' : !yes && el >= 8200 ? 'sad' : 'normal' }));
    // 他：走過去 → 深呼吸 → 單膝跪下、舉起戒指盒 → 站起來抱住
    const br = lfeIn(el, 2700, 3900) ? (Math.floor((el - 2700) / 300) % 2 ? 2 : 0) : 0, dn = lfeIn(el, 4000, 4140) ? 2 : 0;
    flMan(h, w.x + hug * 6, Y, now, { moving:w.mv || (hug > 0 && hug < 1), crouch:kn && !dn, armF:lfeIn(el, 4250, yes ? 9000 : 13200) ? 'out' : 0, sq:br || dn, hop:hhp, lean:hug >= 1 ? 1 : !yes && el >= 12500 ? 2 : 0, shut:still, expr:yes && el >= 8200 ? 'happy' : !yes && el >= 11000 ? 'sad' : 'nervous' });
    const hx = w.x, up = flBack(flK(el, 4250, 4650));   // 戒指盒：從懷裡拿出來 → 舉高 → 蓋子打開
    if (el >= 4250 && !(yes && el >= 9000)) { const cl = !yes && el >= 13200, by = Y - 3 - up * 3 + (!yes ? 4 * flIO(flK(el, 11500, 13000)) : 0); flRingBox(hx + 9, by, el >= 5000 && !cl ? 1 : 0, now); if (lfeIn(el, 5000, 5700)) flBurst(hx + 10, by - 5, el, 5000, 10, ['#fff6a8', '#ffffff', '#f7c94a'], 5, 17, 600); }
    if (yes && lfeIn(el, 8700, 9500)) { const k = flIO(flK(el, 8700, 9300)); flPut(flRing1(), hx + 10 + (px - hx - 15) * k, Y - 12 - Math.sin(k * Math.PI) * 11); }   // 戒指飛到對方手上，亮一下
    if (yes && el >= 9300) { const q = (el - 9300) / 700; if (q < 1) flTwk(px - 6, Y - 6, q, '#fff6c8'); else if ((el % 1900) < 500) flTwk(px - 6, Y - 5, (el % 1900) / 500, '#fff6c8'); }
    if (lfeIn(el, 2600, 4000)) { emoAt('緊張', hx, Y - 24, now); for (let i = 0; i < 2; i++) { const k = ((el + i * 350) % 700) / 700; flA(1 - k, () => flPx(hx - 9 - k * 4, Y - 17 + k * k * 10 + i * 2, 1, 2, '#9ad8ff')); } }
    if (lfeIn(el, 4000, 7000)) lfeSay(hx, Y - 40, SIX('請跟我結婚。……我會準時回家。', '要、要不要……跟我結婚啦！', '跟我結婚！！……拜託！！', '……以後，一起賴床好不好。', '我、我想跟你一起……結婚好嗎……', '以後的每一天，都跟我一起笑吧！'), h);
    if (lfeIn(el, 7000, 8200)) emoAt('驚訝', px, Y - 25 - ph[0], now);
    if (yes && el >= 8200) { flBurst(px - 7, Y - 18, el, 8250, 16, ['#ff8fa8', '#ffffff', '#ffd3df', '#e84570'], 8, 40, 800); flPetals(X - 74, X + 78, Y - 78, Y + 3, el, 8300, 20); flHearts(X + 3, Y - 27, el, 8900, 4); if (el < 11200) lfeSay(px, Y - 42, '……我願意。你怎麼現在才問。'); else { lfeSay(hx, Y - 42 - hhp[0], SIX('……謝謝你。真的，謝謝你。', '我、我早就知道你會答應！', '答應了！！！大家聽到沒有！！！', '……今天，我不想睡了。', '我、我不是在作夢吧……？', '好耶！今天是我們的節日！'), h); emoAt('開心', X - 12, Y - 25 - hhp[0], now); emoAt('開心', X + 20, Y - 25 - ph[0], now); } }
    if (!yes && lfeIn(el, 8200, 11000)) lfeSay(px, Y - 42, '……對不起。我還沒準備好。');
    if (!yes && el >= 14200) lfeSay(hx, Y - 40, SIX('……沒關係。戒指，我先收著。', '……騙你的。我只是、想問問看。', '……戒指，怎麼變重了。', '……膝蓋好痛。……不是膝蓋。', '沒、沒關係……我很會等……', '……嘿嘿。那，我下次再問！'), h);
    if (!yes && el >= 11000) { emoAt('難過', hx, Y - 21, now); flPetals(X - 60, X + 60, Y - 70, Y + 3, el, 11300, 4); } } });

// ---------- 四、婚禮（F5-演 ④） ----------
const flArch = () => akArt('fl_arch', 54, 50, r => { [[1, 10, 3, 40], [50, 10, 3, 40]].forEach(([x, y, w, h]) => { r(x, y, w, h, '#f4eee0'); r(x + 2, y, 1, h, '#c0b8c8'); }); for (let i = 0; i <= 26; i++) { const a = Math.PI * i / 26, x = 25.5 - Math.cos(a) * 24, y = 11 - Math.sin(a) * 10; r(Math.round(x), Math.round(y), 3, 3, '#f4eee0'); }
  for (let i = 0; i < 24; i++) { const s = i < 5 ? [1 + (i % 2), 44 - i * 8] : i > 18 ? [50 + (i % 2), 44 - (i - 19) * 8] : null, a = Math.PI * (i - 4) / 15, x = s ? s[0] : 26 - Math.cos(a) * 24, y = s ? s[1] : 11 - Math.sin(a) * 10; const c = [['#f7a8c0', '#ffd3df'], ['#ffffff', '#ffe68a'], ['#e84570', '#ff8fa8'], ['#6cc04a', '#a6e070']][i % 4]; r(Math.round(x) - 1, Math.round(y) - 1, 4, 3, c[0]); r(Math.round(x), Math.round(y) - 1, 2, 1, c[1]); } });
const flBell = () => flSp('bell', ['...yy...', '..yYyy..', '.yYyyyo.', '.yYyyyo.', '.yYyyyo.', 'yYyyyyyo', 'oooooooo']);
const flVeil = () => flSp('veil', ['....vvvvvvv...', '..vvvvvvvvvv..', '.vvvVvvvvvvvv.', 'vvvVvvvvvvvvv.', 'vvVvvvvvvvvvv.', 'vvVvvvvvvvvv..', 'vvVvvVvvvvv...', 'vvVvvVvvvv....', 'vVvvvVvvv.....', 'vVvvVvvvv.....', 'vVvvVvvv......', 'vvvvVvvv......']);   // 頭紗：披在頭後面
const flTiara = () => akArt('fl_tiara', 11, 2, r => { r(0, 1, 11, 1, '#f4eef8'); r(1, 0, 2, 1, '#ffffff'); r(4, 0, 3, 1, '#ff8fa8'); r(8, 0, 2, 1, '#ffffff'); });
const flBouq = () => flSp('bouq', ['.pwp.', 'rwpwr', 'gpwpg', '.gGg.', '..g..']);
const flDove = f => flSp('dove' + f, f ? ['ww......', '.www....', '..wwwwk.', 'cwwwwwwy', '.cwwww..'] : ['........', '......k.', 'cwwwwwwy', '.wwwww..', '.ww.....', 'ww......']);
function flDoves(X, Y, el, a, now){ for (let i = 0; i < 5; i++) { const t = (el - a - i * 170) / 1000; if (t < 0 || t > 3.4) continue; const d = i % 2 ? -1 : 1, x = X + (i - 2) * 9 + d * (t * 17 + t * t * 13), y = Y - 72 - t * 21 - Math.sin(t * 5 + i) * 2, c = flDove(Math.floor(now / 110 + i) % 2); flA(Math.min(1, t * 5, (3.4 - t) * 3), () => haPut(ctx, c, x, y, null, d < 0)); } }
{ const w0 = LFED.wed.start; LFED.wed.start = function(L, h){ const r = w0 && w0.apply(this, arguments); L.endX = L.X - 11; return r; }; }
Object.assign(LFED.wed, {
  cam:el => { const a = flIO(flK(el, 5400, 8300)), b = flIO(flK(el, 9000, 10200)); return [-1 * a * (1 - b), 3 * a * (1 - b), 1 + .26 * a * (1 - b)]; },
  draw(L, el, now, h){ const X = L.X, Y = L.Y, P = L.P, pr = lfePriestN() || LFE_PRIEST, me = lfeMe(), w = lfeW(el, 0, 3200, X - 74, X - 11), happy = el >= 9000, face = lfeIn(el, 6300, 10800), kiss = flIO(flK(el, 8150, 8600)) * (1 - flIO(flK(el, 9700, 10100)));
    akPut(ctx, flArch(), X - 3, Y + 3);   // 花拱門，上面掛一口鐘；宣布完鐘一直搖
    { const s = happy ? Math.sin((el - 9000) / 210) * (1 - .3 * flK(el, 9000, 14500)) : 0, c = flBell(); ctx.save(); ctx.translate(X - 3, Y - 44); ctx.transform(1, 0, -s * .38, 1, 0, 0); ctx.drawImage(c, -Math.round(c.width / 2), 0); ctx.restore(); if (happy) for (const d of [-1, 1]) for (let i = 0; i < 2; i++) { const k = ((el + i * 330) % 660) / 660; flA(1 - k, () => { flPx(X - 3 + d * (9 + k * 9), Y - 41, 1, 5, '#ffe68a'); flPx(X - 3 + d * (8 + k * 9), Y - 43, 1, 2, '#ffe68a'); flPx(X - 3 + d * (8 + k * 9), Y - 36, 1, 2, '#ffe68a'); }); } }
    flDoves(X, Y, el, 9100, now);
    { const x0 = X - 92, x1 = X + 22; flPx(x0 - 2, Y + 3, x1 - x0 + 4, 8, FL_C.k); flPx(x0, Y + 5, x1 - x0, 4, '#c9483a'); flPx(x0, Y + 5, x1 - x0, 1, '#e8695a'); for (let x = x0; x < x1; x += 6) flPx(x, Y + 8, 3, 1, '#f2c14e'); }   // 紅地毯
    const book = lfeIn(el, 3300, 9000); const py = flMan(pr, X + 21, Y - 3, now, { left:true, armF:happy || lfeIn(el, 7600, 9000) ? 3 : 0, armB:happy || lfeIn(el, 7600, 9000) ? 3 : 0, hop:happy ? flHop(flLoop(el, 9100, 1500), 3) : null, lean:book && Math.floor(el / 900) % 3 === 0 ? 1 : 0 });
    if (book && el < 7600) akPut(ctx, akArt('fl_book', 9, 5, r => { r(0, 0, 9, 5, '#8a2a30'); r(1, 0, 3, 4, '#f4eee0'); r(5, 0, 3, 4, '#f4eee0'); r(1, 1, 2, 1, '#c0b8c8'); r(6, 1, 2, 1, '#c0b8c8'); }), X + 14, py - 1);
    [[-54, 0], [-44, 1], [38, 2], [49, 3], [60, 4]].forEach(([d, i]) => { const g = lfeWho(L, i), pass = d < 0 && Math.abs(w.x - X - d) < 20 && w.mv, T = 1240 + i * 130, q = happy ? flLoop(el, 9000 + i * 90, T) : -1, cat = i === 2 && el >= 12500, hp = cat ? flHop(flLoop(el, 12560, 700), 7) : q >= 0 ? flHop(q, 6) : [0, 0], arm = q >= 100 && q < 700 || cat ? 2 : 0;
      const gy = flMan(g, X + d, Y + 5, now, { left:d > 0, hop:hp, armF:arm, armB:arm && i % 2 ? 2 : 0, lean:pass ? 1 : 0, expr:happy ? 'happy' : 'normal' }); if (!arm && (w.mv || happy)) flClap(g, X + d, gy, now, i);
      if (d < 0) flToss(X + d, Y - 14, el, 700 + i * 500, i * 7); flToss(X + d, Y - 14, el, 9150 + i * 160, i * 5 + 2); if (i % 2) flToss(X + d, Y - 14, el, 11300 + i * 140, i * 9 + 4); });
    if (me) { const q = happy ? flLoop(el, 9200, 1400) : -1, my = flMan(me, X - 33, Y + 5, now, { hop:q >= 0 ? flHop(q, 5) : null, expr:happy ? 'happy' : 'normal' }); if (happy) flClap(me, X - 33, my, now, 1); }
    // 新人：走上紅地毯 → 面對面 → 靠過去 → 轉身揮手、丟捧花
    const wave = el >= 11000, h1 = wave && el < 12300 ? flHop((el - 11000) % 650, 5) : [0, 0], gone = el >= 11900, bx = w.x + 14 - kiss * 2, hx = w.x + kiss * 2, ln = kiss > .6 ? 1 : 0;
    const hy = flMan(h, hx, Y + 5, now, { moving:w.mv, hop:h1, lean:ln, shut:kiss > .7, armB:wave && Math.floor(el / 240) % 2 ? 3 : wave ? 2 : 0, expr:happy ? 'happy' : 'blush' }); lfeArt(hx + 2, hy - 6, [[0, 0, 1, 1, '#ff8fa8']]);
    const vl = f => { if (P.sex !== 'f') return; ctx.save(); ctx.translate(Math.round(bx), 0); if (face) ctx.scale(-1, 1); f(); ctx.restore(); }, u1 = h1[0], sw = w.mv ? Math.floor(now / 200) % 2 : 0; vl(() => ctx.drawImage(flVeil(), -11 - sw, Y - 14 - u1));
    const by = flMan(P, bx, Y + 5, now, { moving:w.mv, left:face, hop:h1, lean:ln, shut:kiss > .7, armF:lfeIn(el, 11650, 12500) ? 3 : 0, expr:happy ? 'happy' : 'blush' }); vl(() => ctx.drawImage(flTiara(), -7, Y - 13 - u1));
    if (!gone) flPut(flBouq(), bx + (face ? -7 : 7), by + 1, 1); else { const k = flK(el, 11900, 12600), q = flLoop(el, 12560, 700); flPut(flBouq(), bx + 4 + (X + 38 - bx - 10) * k, k < 1 ? Y - 6 - Math.sin(k * Math.PI) * 34 - 8 * k : Y - 14 - flHop(q, 7)[0]); if (k >= 1) flBurst(X + 33, Y - 18, el, 12600, 10, ['#fff6a8', '#ffffff', '#ff8fa8'], 4, 20, 600); }
    if (el >= 6000) flPetals(X - 88, X + 88, Y - 88, Y + 8, el, 6000, 30);
    if (kiss > .5) flBurst(X - 3, Y - 16, el, 8600, 14, ['#ff8fa8', '#ffffff', '#ffd3df'], 6, 30, 800); if (happy) { flHearts(X - 4, Y - 20, el, 8700, 5); if (me) emoAt('開心', X - 33, Y - 21, now); emoAt('開心', X + 49, Y - 21, now); }
    if (lfeIn(el, 3400, 6000)) lfeSay(X + 21, Y - 26, '兩個人的路，從今天起，走成一條。');
    if (lfeIn(el, 6000, 9000)) lfeSay(X + 21, Y - 26, '我宣布，你們是一家人了。');
    if (lfeIn(el, 11000, 14500)) lfeSay(X - 11, Y - 36, SIX('謝謝大家。……我會好好過日子。', '看、看什麼啦。我才沒有哭。', '謝謝大家！！今天我最大聲！！', '……謝謝。站好久，可是值得。', '好多人……可是你牽著，我不怕。', '謝謝大家！我要笑一整年！'), h); } });

// ---------- 五、喜酒（F5-演 ⑤）：燈籠亮著，整桌畫在夜色上面 ----------
const flMugC = () => flSp('mug', ['wwww..', 'wwwwoo', 'yYyyKo'.replace('K', '.'), 'yYyyoo', 'yyyo..']);
const flLan = i => akArt('fl_lan' + i, 7, 9, r => { const c = [['#e84537', '#ff8a6a'], ['#f2a03a', '#ffd86a'], ['#e0607a', '#ffa0b4']][i]; r(2, 0, 3, 1, '#c98f2c'); r(1, 1, 5, 7, c[0]); r(0, 2, 7, 5, c[0]); r(2, 2, 2, 5, c[1]); r(3, 3, 1, 3, '#fff3c0'); r(2, 8, 3, 1, '#c98f2c'); });
const flTab = () => akArt('fl_tab', 148, 15, r => { r(0, 0, 148, 3, '#f4eee0'); r(0, 0, 148, 1, '#ffffff'); r(2, 3, 144, 6, '#e8dccc'); for (let x = 2; x < 146; x += 12) { r(x, 3, 6, 5, '#d8483a'); r(x + 1, 8, 4, 1, '#d8483a'); r(x + 6, 9, 5, 1, '#e8dccc'); } [5, 71, 139].forEach(x => { r(x, 9, 4, 6, '#8a5a36'); r(x, 9, 1, 6, '#b47c48'); }); });
const flFood = i => akArt('fl_fd' + i, 15, 9, r => { if (i === 0) { r(3, 1, 9, 5, '#c8763a'); r(4, 0, 6, 2, '#e8a060'); r(1, 3, 3, 2, '#c8763a'); r(0, 2, 2, 1, '#f4eee0'); r(11, 3, 3, 2, '#c8763a'); r(13, 2, 2, 1, '#f4eee0'); } else if (i === 1) { r(3, 4, 9, 3, '#ffd3df'); r(3, 4, 9, 1, '#ffffff'); r(5, 1, 5, 3, '#ffffff'); r(5, 3, 5, 1, '#f7a8c0'); r(7, 0, 1, 1, '#e84570'); } else { r(2, 3, 4, 3, '#e05a3a'); r(6, 1, 4, 5, '#8ebd6b'); r(10, 3, 3, 3, '#f2c14e'); r(3, 3, 1, 1, '#ff9a80'); } r(0, 7, 15, 1, '#cfe3f2'); r(2, 8, 11, 1, '#8b9bb4'); });
Object.assign(LFED.feast, { start:L => { L.endX = L.X - 9; },
  cam:el => { const a = flIO(flK(el, 4300, 5300)), b = flIO(flK(el, 6600, 8200)); return [0, 3 * a * (1 - b), 1 + .16 * a * (1 - b)]; },
  draw(L, el, now, h){ flTop(() => { const X = L.X, Y = L.Y, P = L.P, t = lfeTao(), w = lfeW(el, 0, 2600, X - 88, X - 9), party = el >= 7500;
    for (let i = 0; i < 7; i++) flGlow(X - 78 + i * 26, Y - 50, 26 + Math.sin(now / 240 + i * 2) * 1.2, .13); ctx.fillStyle = 'rgba(255,176,86,.13)'; ctx.beginPath(); ctx.ellipse(X, Y + 3, 92, 13, 0, 0, 7); ctx.fill();
    [-86, 84].forEach(d => lfeArt(X + d, Y - 64, [[0, 0, 3, 64, '#8a5a36'], [0, 0, 1, 64, '#b47c48']]));   // 兩根木柱撐著繩子
    for (let x = -84; x <= 84; x++) { const q = ((x + 84) % 42) / 42; flPx(X + x, Y - 62 + 9 * 4 * q * (1 - q), 1, 2, FL_C.k); }   // 燈籠：掛三段繩子，跟著風搖
    for (let i = 0; i < 8; i++) { const q = (i % 2 ? .72 : .28), x = X - 84 + Math.floor(i / 2) * 42 + q * 42 + Math.sin(now / 620 + i) * 1.1; ctx.drawImage(flLan(i % 3), Math.round(x - 5), Math.round(Y - 62 + 36 * q * (1 - q)) - 1); }
    // 舉杯：5.0 秒舉起來 → 5.5 秒碰杯噴泡沫 → 喝 → 放下
    const cl = flIO(flK(el, 5000, 5450)) * (1 - flIO(flK(el, 5850, 6100))), dr = lfeIn(el, 6100, 7100), bump = lfeIn(el, 5450, 5600), mugs = [];
    const seat = (o, x, i, opt = {}) => { const s = x < X ? 1 : -1, T = 1500 + i * 170, q = party && i >= 2 ? flLoop(el, 7500 + i * 210, T) : -1, sip = party && ((el + i * 777) % 3400) < 900, hp = q >= 0 && q < 620 && !sip ? flHop(q, 6) : [0, 0], arm = opt.moving ? 0 : dr || sip ? 'cheek' : cl > .7 ? 'up' : cl > .15 ? 'diag' : 0, y = flMan(o, x, Y - 7, now, Object.assign({ left:s < 0, hop:hp, armF:arm, lean:cl > .6 ? 1 : 0, shut:dr || sip, expr:'happy' }, opt));
      if (opt.moving) return; const d = opt.left != null ? (opt.left ? -1 : 1) : s, k = dr || sip; mugs.push([x + d * (k ? 7 : 10 + cl), y + (k ? -4 : 5 - cl * 11) + (bump ? -1 : 0), d, o, x, y, arm]); if (party && !sip && q < 0 && i > 1) flClap(o, x, y, now, i); };
    [[-58, 2], [-36, 3], [36, 4], [58, 5]].forEach(([d, i]) => seat(lfeWho(L, i - 2), X + d, i));
    seat(h, w.x, 0, { moving:w.mv, left:false }); seat(P, w.x + 18, 1, { moving:w.mv, left:!w.mv });
    ctx.drawImage(flTab(), Math.round(X - 76), Y - 5); [[-24, 0], [24, 1], [-47, 2], [70, 2]].forEach(([d, i]) => akPut(ctx, flFood(i), X + d, Y + 1));
    [-71, 0, 47].forEach((d, i) => { lfeArt(X + d, Y - 8, [[0, 0, 2, 6, '#f4eee0']]); const f = Math.floor(now / 110 + i) % 3; flPx(X + d, Y - 13 + (f === 1 ? 1 : 0), 2, 3, '#f2a03a'); flPx(X + d + (f === 2 ? 1 : 0), Y - 12, 1, 2, '#fff3a0'); flA(.12, () => { ctx.fillStyle = '#ffd070'; ctx.beginPath(); ctx.arc(X + d + 1, Y - 11, 9 + f, 0, 7); ctx.fill(); }); });
    mugs.forEach(([x, y, d, o, ox, oy, arm]) => { haPut(ctx, flMugC(), x, y, null, d < 0); if (arm) flGrip(o, ox, oy, arm, d); });
    if (el >= 5450 && !flCalm) { [-47, 0, 47].forEach((d, i) => { flBurst(X + d, Y - 22, el, 5450 + i * 40, 12, ['#ffffff', '#fff3c0', '#f7c94a'], i + 2, 24, 620); if (lfeIn(el, 5450, 5900)) flTwk(X + d, Y - 24, (el - 5450) / 450); });   // 碰杯：泡沫噴出來、亮一下，拉炮彩紙
      for (let i = 0; i < 34; i++) { const s = i % 2 ? 1 : -1, t = (el - 5500 - flR(i) * 260) / 1000; if (t < 0 || t > 4.2) continue; const x = X - s * 74 + s * flO(Math.min(1, t / 1.1)) * (20 + flR(i + 7) * 92) + Math.sin(t * 4 + i) * 3, y = Y - 8 - Math.sin(Math.min(1, t / 1.1) * 1.57) * (30 + flR(i + 3) * 32) + Math.max(0, t - .9) * 17; if (y < Y + 6) flPx(x, y, Math.floor(t * 9 + i) % 2 ? 2 : 1, Math.floor(t * 9 + i) % 2 ? 1 : 2, ['#ff8fa8', '#f7c94a', '#8fe08a', '#8fc4f0', '#ffffff'][i % 5]); } }
    if (t) { const k = (el / 6000) % 1, gx = X + 74 - Math.abs(k * 2 - 1) * 148, lf = k >= .5; const ty = flMan(t, gx, Y + 11, now, { moving:true, left:lf, armF:'up', expr:'happy' }), tx = gx + (lf ? -10 : 10), tl = Math.floor(now / 140) % 2; [-4, 3].forEach(d => flPut(flMugC(), tx + d, ty - 10 - tl)); lfeArt(tx - 7, ty - 10, [[0, 0, 14, 1, '#b47c48']]); flGrip(t, gx, ty, 'up', lf ? -1 : 1); }   // 老闆娘端著托盤，杯子跟著腳步晃
    if (party) for (let i = 0; i < 5; i++) { const k = ((el + i * 460) % 2300) / 2300; flA(k > .7 ? (1 - k) / .3 : 1, () => flPut(flSp('note' + i % 2, i % 2 ? ['.www', '.w.w', '.w.w', 'ww.w', 'w.ww'] : ['.ww', '.w.', '.w.', 'ww.', 'ww.']), X - 66 + i * 33 + Math.sin(k * 8 + i) * 4, Y - 24 - k * 26)); }
    if (lfeIn(el, 2600, 5000)) lfeSay(X + 36, Y - 34, '恭喜！終於等到這一天！');
    if (lfeIn(el, 5000, 7500)) lfeSay(X - 9, Y - 44, SIX('乾杯。……謝謝你們來。', '乾杯！不准笑我臉紅！', '乾杯！！！喝！！！', '……乾杯。只站這一次喔。', '乾、乾杯……手好抖……', '乾杯！灑出來的也算！'), h);
    if (party) { flHearts(X, Y - 26, el, 7500, 3); emoAt('開心', X - 58, Y - 31, now); emoAt('開心', X + 58, Y - 31, now); if (el < 11000) lfeSay(X - 36, Y - 36, Math.floor(el / 1700) % 2 ? '再來一杯！' : '新人喝一個！'); } }); } });

// ---------- 六、早起練功（I4-9 ①） ----------
function flSlash(x, y, d, q){ if (q < 0 || q > 230) return; const k = q / 230, n = 26; flA(1 - k * k, () => { for (let i = 0; i < n; i++) { const u = i / (n - 1); if (u > k * 1.9 || u < k * 1.5 - .7) continue; const a = -1.75 + u * 2.7, z = 1 + Math.round(Math.sin(u * Math.PI) * 4 * (1 - k * .5)); for (let j = 0; j < z; j++) flPx(x + d * (Math.cos(a) * (18 - j)), y + Math.sin(a) * (17 - j), 1, 1, j > 1 ? '#a8cbe8' : '#ffffff'); } }); }
const FL_SW = 657, flSwing = p => { const n = Math.floor((p - 1200) / FL_SW), q = (p - 1200) - n * FL_SW; return { n, q, big:n % 3 === 2 }; };
Object.assign(DLYD.dawnRun, {
  cam:el => { const a = flIO(flK(el, 1000, 2200)) * (1 - flIO(flK(el, 5800, 7000))); return [4 * a, 3 * a, 1 + .16 * a]; },
  draw(T, p, now){ const k = flIO(flK(p, 0, T.dur)), A = () => { ctx.fillStyle = `rgba(255,170,110,${.07 * k})`; ctx.fillRect(T.x - 400, T.y - 300, 800, 400); };   // 天慢慢亮：藍色退掉、暖光從右邊照進來
    ctx.fillStyle = `rgba(40,50,120,${.16 * (1 - k)})`; ctx.fillRect(T.x - 400, T.y - 300, 800, 400); flTop(A);
    if (clearSky()) flTop(() => { for (let i = 0; i < 12; i++) { const s = Math.sin(now / 380 + i * 2.3); if (s > -.4) flA((1 - k * 1.15) * (.6 + s * .4), () => flPx(T.x - 88 + i * 16 + flR(i) * 10, T.y - 84 - flR(i + 20) * 30, 1 + (i % 3 ? 0 : 1), 1 + (i % 3 ? 0 : 1), '#fff6d8')); }
      for (let i = 0; i < 3; i++) { const t = (p - 5300 - i * 260) / 1000; if (t < 0) continue; const f = Math.floor(now / 130 + i) % 2, x = T.x + 96 - t * 52 + i * 5, y = T.y - 76 - i * 7 - Math.sin(t * 2) * 5; [[0, f ? -1 : 1], [1, 0], [2, 1], [3, 0], [4, f ? -1 : 1]].forEach(([a, b]) => flPx(x + a, y + b, 1, 1, '#3f2631')); } });
    if (dlyIn(p, 1600, 4600)) dlySay(T.x, T.y - 40, '（天還沒亮，練功）'); },
  pose(T, p, now){ const o = dlyOut(T, p, 0, 1000), sw = dlyIn(p, 1200, 5800), S1 = sw ? flSwing(p) : null; let dx = o.dx, u = 0, sq = 0, lean = 0;
    if (S1) { const q = S1.q; if (q < 130) { dx -= 2 * flK(q, 0, 130); sq = 1; } else if (q < 420) { dx += -2 + 7 * flO(flK(q, 130, 210)); lean = 1; if (S1.big) u = Math.sin(flK(q, 100, 300) * Math.PI) * 8; if (S1.big && q > 300) sq = 2; } else dx += 5 * (1 - flIO(flK(q, 420, FL_SW))); }
    const wipe = p >= 5900 && p < 7000, str = p >= 7000 && p < 7900;
    flA(o.a ?? 1, () => flSh(T.x + dx, T.y, 8 - u * .4));   // 影子跟人一起淡入、一起往前踏，畫在腳下面
    return { a:o.a, dx, dy:-Math.round(u), opt:{ moving:o.mv, left:false, sq:sq || (dlyIn(p, 5900, 6900) ? Math.floor(p / 330) % 2 : 0) || undefined, lean, shut:wipe || str, atkT:S1 && S1.q >= 60 ? now - Math.max(0, (S1.q - 60) * 1.35 + 60) : undefined, expr:p > 6000 ? 'happy' : 'serious' },
      prop:(x, y, l, n) => { const gy = T.y; if (S1) { const hit = S1.big ? 280 : 165; flTop(() => { flSlash(x + 5, y - 9, 1, S1.q - 130); if (S1.big && S1.q >= hit) flBurst(x + 15, gy - 1, S1.q, hit, 9, ['#fff4d8', '#e9dcc0', '#c9b090'], S1.n, 20, 360); });
            const k = flK(S1.q, 150, 560); if (k > 0 && k < 1) { for (let i = 0; i < 3; i++) flA(1 - k, () => flPx(x - 6 - k * (6 + i * 4), y - 20 - Math.sin(k * 2.6) * (7 + i * 2) + k * k * 12, 1, 2, '#9ad8ff')); for (let i = 0; i < 2; i++) flA((1 - k) * .8, () => flPx(x - 4 - k * (7 + i * 4), gy - k * 4 - i, 2, 2, '#e9dcc0')); }   // 汗甩出去、後腳踢起塵土
            const b = flK(S1.q, 330, 657); if (b > 0) for (let i = 0; i < 3; i++) flA((1 - b) * .8, () => flPx(x + 8 + b * (7 + i * 3), y - 9 - b * (3 + i * 2), 3 - (b > .6 ? 1 : 0), 2, '#eef2fa')); }   // 呼出白氣
          if (wipe) { const m = Math.round(Math.sin((p - 5900) / 110) * 2); flArm(H(), 1, 'cheek'); akPut(ctx, akArt('fl_twl', 7, 4, r => { r(0, 0, 7, 4, '#f4f8ff'); r(1, 0, 1, 4, '#8fc4f0'); r(5, 0, 1, 4, '#8fc4f0'); }), x + 3 + m, y - 8); }
          if (str) { flArm(H(), 1, 3); flArm(H(), -1, 3); }
          if (p >= 6000) { emoAt('開心', x, y - 25, n); if (p < 7600) dlySay(x, y - 41, dlyHS('呼……好，出門前再喝口水')); } } }; } });
