// §故-2-3-演　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · storyplay.js：故事線的整頁演出。目前只有「鐵匠的秘密」第 1 章（方絢 12/22 看過示範選「可以，照示範做」；事件順序表在專案資料夾 故事劇情動畫/）
//   上半 STP 只管「演」和「按」；下半 stv… 管什麼時候演、選了記下來、離線回來、鐵匠鋪上的「！」。章節文字、條件、獎勵還是在 story.js
//   人、怪、村子、草原、鐵砧、證物＝遊戲現成的圖；鐵匠鋪裡面、斗篷客人、插在土裡的斷劍、野豬窩＝新畫的（外框兩格 #3f2631）
'use strict';
const STP = (() => {
const OL = '#3f2631', R = Math.random, cl = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, rnd = (a, b) => a + R() * (b - a);
const EZ = { lin:t => t, out:t => 1 - (1 - t) ** 2, in:t => t * t, io:t => t * t * (3 - 2 * t), back:t => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2 };
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
let on = '', gen = 0, raf = 0, last = 0, onPick = null, box = null, cv, c2, D, W, H0, P = 5, T = 0, tasks = [], fast = 0, scene = 'vil', SP = {}, META = {}, cam, bits = [], bubs = [], act = [], dark = 0, sepia = 0, flash = 0, shake = 0, fade = 1, cutin = null, wx = '', night = 0, doorK = 0, fcy = .5, fcy0 = 0, over = null, props = {}, NM = {};
// ---------- 時鐘 ----------
const snd = (n, o) => { if (!fast) SFX(n, o); };   // 快轉時不出聲
const wait = ms => new Promise(r => tasks.push({ t:T + ms, r }));
const tween = (ms, f, e = 'io') => new Promise(r => tasks.push({ t0:T, t:T + ms, f:k => f(EZ[e](k)), r }));
let tapR = null; const tapW = ms => new Promise(r => { let d = 0; const f = () => { if (d) return; d = 1; if (tapR === f) tapR = null; r(); }; tapR = f; tasks.push({ t:T + ms, r:f }); });
function tick(dt){ T += dt; const L = tasks; tasks = []; const done = []; for (const k of L) { if (k.f) k.f(cl((T - k.t0) / Math.max(1, k.t - k.t0), 0, 1)); if (T >= k.t) done.push(k); else tasks.push(k); } done.forEach(k => k.r()); }
// ---------- 圖 ----------
function out(c){ const w = c.width, h = c.height, g = c.getContext('2d'), a = g.getImageData(0, 0, w, h).data, on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && a[(y * w + x) * 4 + 3] > 0; g.fillStyle = OL;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!on(x, y)) { let n = 0; for (let j = -2; j <= 2 && !n; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 3 && on(x + i, y + j)) { n = 1; break; } if (n) g.fillRect(x, y, 1, 1); } return c; }
function art(w, h, f, no){ const c = mk(w + 4, h + 4), g = c.getContext('2d'); f((x, y, a, b, k) => { g.fillStyle = k; g.fillRect(x + 2, y + 2, a, b); }); return no ? c : out(c); }
const NEW = {
  cloak0:() => cloak(0), cloak1:() => cloak(1), cloakB:() => cloak(0, 1),
  sword:() => art(17, 24, r => { r(7, 0, 3, 3, '#f2c14e'); r(7, 2, 3, 1, '#c98f2c'); r(7, 3, 3, 6, '#8a5a3a'); r(7, 4, 3, 1, '#c08a5a'); r(7, 7, 3, 1, '#c08a5a'); r(1, 9, 15, 5, '#f2c14e'); r(1, 13, 15, 1, '#c98f2c'); r(1, 9, 15, 1, '#fff3a0');
    r(4, 10, 1, 1, OL); r(12, 10, 1, 1, OL); r(5, 11, 7, 1, OL); r(5, 12, 1, 1, OL); r(8, 12, 1, 1, OL); r(11, 12, 1, 1, OL); r(6, 14, 5, 8, '#c0cbdc'); r(6, 14, 1, 8, '#ebf3f6'); r(10, 14, 1, 8, '#8c9cb5'); r(8, 15, 1, 6, '#8c9cb5'); r(7, 18, 2, 1, '#a86a4a'); r(9, 16, 1, 2, '#a86a4a'); }),
  mound:() => art(26, 7, r => { r(4, 0, 18, 2, '#a8703f'); r(1, 2, 24, 3, '#8a5a41'); r(0, 4, 26, 3, '#6e4433'); [4, 11, 19].forEach(x => r(x, 2, 2, 1, '#c98a5a')); }),
  hole:() => art(26, 7, r => { r(1, 2, 24, 4, '#8a5a41'); r(4, 1, 18, 4, '#33202a'); r(0, 4, 26, 3, '#6e4433'); }),
  nest:() => art(86, 32, r => { r(8, 14, 70, 12, '#8a5a41'); r(3, 18, 80, 10, '#7a4c38'); r(14, 18, 58, 8, '#5c3830');
    for (let i = 0; i < 26; i++) { const a = Math.PI * (i / 25), x = Math.round(43 - Math.cos(a) * 40), y = Math.round(19 - Math.sin(a) * 15); r(x - 2, y - 2, 6, 5, i % 3 ? '#a8703f' : '#8a5a36'); r(x - 2, y - 2, 5, 1, i % 2 ? '#d09a5e' : '#e2b87a'); r(x + (i % 4) - 1, y - 4, 1, 3, '#c08a56'); }
    for (let i = 0; i < 17; i++) { r(2 + i * 5, 26 + (i % 2), 5, 4, i % 2 ? '#d8b05a' : '#f2cc72'); r(3 + i * 5, 26 + (i % 3), 3, 1, '#fff0b0'); } }),
  bone:() => art(12, 5, r => { r(2, 1, 8, 2, '#f4eee0'); r(0, 0, 3, 2, '#f4eee0'); r(0, 3, 3, 2, '#f4eee0'); r(9, 0, 3, 2, '#f4eee0'); r(9, 3, 3, 2, '#dcd2be'); }),
  tusk:() => art(9, 8, r => { r(0, 5, 4, 3, '#f4eee0'); r(3, 4, 3, 3, '#f4eee0'); r(5, 2, 3, 3, '#fffaf0'); r(7, 0, 2, 3, '#fffaf0'); r(0, 7, 3, 1, '#d8c6a4'); }),
  wrap:() => art(9, 15, r => { r(1, 0, 7, 15, '#d8c090'); r(0, 3, 9, 9, '#d8c090'); r(1, 0, 2, 15, '#f0e0b8'); r(0, 5, 9, 1, '#8a5a3a'); r(0, 10, 9, 1, '#8a5a3a'); r(7, 3, 1, 10, '#b89a68'); }),
  scroll:() => art(14, 10, r => { r(0, 1, 14, 8, '#f6e8c8'); r(0, 0, 2, 10, '#d8b878'); r(12, 0, 2, 10, '#d8b878'); r(3, 3, 7, 1, '#b89a68'); r(3, 5, 5, 1, '#b89a68'); r(9, 5, 3, 3, '#d5463a'); }),
  sheet:() => art(16, 14, r => { r(0, 0, 16, 14, '#fff6de'); r(0, 13, 16, 1, '#d8c090'); }),
  sheet2:() => art(16, 14, r => { r(0, 0, 16, 14, '#fff6de'); r(1, 1, 14, 12, '#8d8a96'); r(1, 4, 14, 1, '#a5a2ae'); r(4, 6, 1, 1, '#fff6de'); r(11, 6, 1, 1, '#fff6de'); r(5, 7, 6, 1, '#fff6de'); r(5, 9, 1, 1, '#fff6de'); r(8, 9, 1, 1, '#fff6de'); r(10, 9, 1, 1, '#fff6de'); }),
  cloth:() => art(15, 9, r => { for (let i = 0; i < 15; i++) { const y = Math.round(Math.sin(i / 2.4)); r(i, 1 + y, 1, 7, i > 11 ? '#3a2a2a' : '#c08a5a'); r(i, 1 + y, 1, 1, '#d8a878'); if (i % 3 === 0) r(i, 7 + y, 1, 1, '#3a2a2a'); } r(4, 4, 1, 1, '#8a2a2a'); r(9, 4, 1, 1, '#8a2a2a'); r(5, 5, 4, 1, '#8a2a2a'); }),
  coin:() => art(5, 5, r => { r(1, 0, 3, 5, '#f2c14e'); r(0, 1, 5, 3, '#f2c14e'); r(1, 1, 1, 2, '#fff3a0'); r(3, 3, 1, 1, '#c98f2c'); }), coin1:() => art(3, 5, r => { r(0, 0, 3, 5, '#f2c14e'); r(0, 0, 1, 5, '#fff3a0'); }), coin2:() => art(1, 5, r => { r(0, 0, 1, 5, '#c98f2c'); }),
  hiltB:() => art(28, 30, r => { r(11, 0, 6, 9, '#c0cbdc'); r(11, 0, 1, 9, '#ebf3f6'); r(16, 0, 1, 9, '#8c9cb5'); r(11, 0, 2, 2, '#c0cbdc'); r(13, 3, 1, 6, '#8c9cb5'); r(14, 1, 2, 2, '#a86a4a'); r(0, 8, 28, 12, '#f2c14e'); r(0, 8, 28, 1, '#fff3a0'); r(0, 19, 28, 1, '#c98f2c'); r(0, 9, 1, 10, '#fff3a0'); r(27, 9, 1, 10, '#c98f2c'); eye(r, 14, 11, '#3f2631'); r(11, 20, 6, 7, '#8a5a3a'); [21, 24].forEach(y => r(11, y, 6, 1, '#c08a5a')); r(10, 26, 8, 4, '#f2c14e'); r(10, 26, 8, 1, '#fff3a0'); r(10, 29, 8, 1, '#c98f2c'); }),
  rubB:() => art(28, 26, r => { r(0, 0, 28, 26, '#fff6de'); r(2, 2, 24, 21, '#8d8a96'); for (let i = 0; i < 9; i++) r(3 + (i * 7) % 18, 3 + i * 2, 5, 1, i % 2 ? '#a5a2ae' : '#7a7784'); r(0, 25, 28, 1, '#d8c090'); eye(r, 14, 9, '#fff6de'); }),
  ragB:() => art(30, 20, r => { for (let i = 0; i < 30; i++) { const y = Math.round(Math.sin(i / 5) * 2) + 2, e = (i * 5) % 7 > 4 ? 2 : 0; r(i, y, 1, 14 + e, i > 25 ? '#3a2a2a' : i > 23 ? '#6b4030' : '#c08a5a'); r(i, y, 1, 1, '#d8a878'); r(i, y + 12, 1, 2 + e, i % 4 ? '#6b4030' : '#3a2a2a'); } eye(r, 12, 7, '#8a2a2a'); }),
  room:() => room() };
// 閉著的眼睛：往下彎的眼皮＋五根睫毛
function eye(r, x, y, k){ [[-7, 0], [-6, 1], [-5, 2], [-4, 2], [-3, 3], [-2, 3], [-1, 3], [0, 3], [1, 3], [2, 3], [3, 2], [4, 2], [5, 1], [6, 0]].forEach(([a, b]) => r(x + a, y + b, 1, 2, k)); [[-7, 3, 2], [-4, 5, 2], [0, 6, 2], [3, 5, 2], [6, 3, 2]].forEach(([a, b, h]) => r(x + a, y + b, 1, h, k)); }
// 斗篷客人：帽子裡看不到臉（兩格走路，下襬左右擺）
function cloak(f, b){ return art(18, 23, r => { const C = '#5b4f74', L = '#7a6c96', S = '#43385a', V = '#1d1424';
  r(7, 0, 4, 1, C); r(5, 1, 8, 1, C); r(4, 2, 10, 2, C); r(3, 4, 12, 7, C); r(5, 1, 4, 1, L); r(4, 2, 2, 2, L); r(3, 4, 1, 6, L); r(14, 4, 1, 7, S); r(4, 11, 10, 1, S);
  if (!b) { r(5, 5, 8, 6, V); r(6, 4, 6, 1, V); r(5, 10, 8, 1, '#2c2036'); } else { r(8, 4, 1, 6, S); }
  r(2, 12, 14, 5, C); r(1, 14, 16, 5, C); r(2, 12, 2, 6, L); r(14, 13, 2, 6, S); r(8, 12, 2, 8, S); if (!b) r(7, 12, 4, 2, '#c9a24a');
  r(f ? 2 : 1, 19, 15, 3, C); r(f ? 2 : 1, 19, 2, 3, L); r(f ? 4 : 3, 22, 3, 1, S); r(f ? 11 : 9, 22, 4, 1, S); r(12, 19, 1, 3, S); }); }
// 鐵匠鋪裡面：左邊是門和窗，中間鐵砧，右邊大爐子，爐子後面堆煤和舊木箱。x −92～208，地面 y＝0（圖上 146）
const RX = -92, RY = 206;
function room(){ const w = 350, h = 316, c = mk(w, h), g = c.getContext('2d'), q = (x, y, a, b, k) => { g.fillStyle = k; g.fillRect(x - RX, y + RY, a, b); }, bx = (x, y, a, b, k) => { q(x - 2, y - 1, a + 4, b + 2, OL); q(x - 1, y - 2, a + 2, b + 4, OL); q(x, y, a, b, k); };
  q(RX, -RY, w, RY, '#6b5058'); for (let y = -RY, r = 0; y < 0; y += 9, r++) { q(RX, y, w, 1, '#4e3843'); for (let x = RX - (r % 2) * 9; x < RX + w; x += 18) { q(x, y, 1, 9, '#4e3843'); q(x + 1, y + 1, 17, 1, '#7d6068'); const n = (x * 7 + r * 13) & 7; if (n === 1) q(x + 1, y + 1, 17, 8, '#735861'); if (n === 4) q(x + 5, y + 5, 5, 1, '#5a424c'); } }
  q(RX, -14, w, 14, '#5a4048'); q(RX, -14, w, 1, '#7d6068'); q(RX, -2, w, 2, OL);   // 牆腳
  q(RX, 0, w, 110, '#8d7a76'); for (let y = 0, r = 0; y < 110; y += 12 + r, r++) { q(RX, y, w, 1, '#6c5a5a'); for (let x = RX - (r % 2) * 14; x < RX + w; x += 28) { q(x, y, 1, 12 + r, '#6c5a5a'); q(x + 1, y + 1, 26, 1, '#a39089'); if (((x + r * 5) & 7) === 2) q(x + 8, y + 7, 7, 1, '#7b6967'); } }
  bx(RX - 4, -120, w + 8, 9, '#8a5a36'); q(RX, -120, w, 1, '#b87c48'); q(RX, -112, w, 1, '#6b452d'); for (let x = RX + 6; x < RX + w; x += 34) q(x, -116, 14, 1, '#6e4428'); [-66, 22, 176].forEach(x => { bx(x, -206, 8, 86, '#7a4c2c'); q(x, -206, 1, 86, '#a8703f'); });   // 橫樑
  bx(-78, -60, 34, 60, '#3a2a30'); bx(-86, -66, 6, 66, '#8a5a36'); bx(-42, -66, 6, 66, '#8a5a36'); bx(-88, -72, 54, 7, '#a8703f'); q(-88, -72, 54, 1, '#d09a5e');   // 門框（門板另外畫，會開）
  bx(-22, -62, 30, 26, '#8a5a36'); q(-22, -62, 30, 1, '#c98a4a'); bx(-24, -34, 34, 4, '#a8703f');   // 窗框（窗外另外畫）
  bx(26, -84, 44, 4, '#8a5a36'); q(26, -84, 44, 1, '#c98a4a');   // 掛工具的木條
  const tool = (x, f) => { q(x, -80, 1, 4, '#c0cbdc'); f(x); };
  tool(33, x => { bx(x - 1, -76, 3, 15, '#a0683a'); bx(x - 4, -62, 9, 6, '#8c9cb5'); q(x - 4, -62, 9, 1, '#ebf3f6'); }); tool(47, x => { bx(x - 2, -76, 5, 20, '#c0cbdc'); q(x - 2, -76, 1, 20, '#ebf3f6'); q(x + 2, -76, 1, 20, '#8c9cb5'); bx(x - 5, -58, 11, 3, '#f2c14e'); bx(x - 1, -54, 3, 6, '#8a5a3a'); }); tool(62, x => { bx(x - 4, -76, 2, 17, '#5a6078'); bx(x + 2, -76, 2, 17, '#5a6078'); bx(x - 3, -70, 6, 2, '#a0a8bc'); });
  bx(8, -17, 15, 17, '#8a5a36'); q(8, -17, 2, 17, '#b87c48'); q(8, -13, 15, 2, '#8b9bb4'); q(8, -5, 15, 2, '#8b9bb4'); q(10, -17, 11, 2, '#59a8d8');   // 水桶
  // 大爐子：石頭砌的，上面收窄接煙囪
  for (let i = 0; i < 34; i++) { const s = Math.round(i * .62); q(82 + 21 - s - 2, -112 + i, 18 + s * 2 + 4, 1, OL); q(82 + 21 - s, -112 + i, 18 + s * 2, 1, i % 8 === 0 ? '#6f6a6c' : '#8f8a8a'); q(82 + 21 - s, -112 + i, 3, 1, '#b5b0ac'); q(82 + 37 + s, -112 + i, 2, 1, '#6f6a6c'); }
  bx(80, -78, 62, 8, '#a8a29b'); q(80, -78, 62, 2, '#cfcac2'); q(80, -72, 62, 2, '#7d7876'); bx(84, -68, 54, 68, '#8f8a8a');
  for (let y = -68, r = 0; y < 0; y += 10, r++) { q(84, y, 54, 1, '#6f6a6c'); for (let x = 84 + (r % 2 ? 7 : 0); x < 138; x += 14) { q(x, y, 1, 10, '#6f6a6c'); q(x + 1, y + 1, Math.min(12, 137 - x), 1, '#aaa49f'); } }
  q(96, -48, 30, 48, OL); q(99, -51, 24, 3, OL); q(103, -53, 16, 2, OL); q(98, -47, 26, 47, '#2a1518'); q(101, -50, 20, 3, '#2a1518'); [[92, -44], [92, -30], [92, -16], [126, -44], [126, -30], [126, -16]].forEach(([x, y]) => { bx(x, y, 4, 10, '#b5b0ac'); }); bx(104, -58, 14, 8, '#cfcac2'); bx(82, -5, 58, 6, '#a8a29b'); q(82, -5, 58, 1, '#cfcac2');
  // 爐子後面：煤堆、舊木箱、架上的舊劍（布蓋著）
  bx(166, -52, 36, 4, '#8a5a36'); q(166, -52, 36, 1, '#c98a4a'); bx(170, -62, 9, 8, '#a8703f'); bx(183, -66, 7, 12, '#7d9a5a'); bx(193, -60, 6, 6, '#c9483a');
  bx(178, -20, 22, 20, '#a0683a'); q(178, -20, 22, 2, '#d09a5e'); q(178, -11, 22, 1, '#6b452d'); for (let i = 0; i < 16; i++) { q(180 + i, -18 + i, 2, 1, '#6b452d'); }
  bx(150, -5, 20, 5, '#3a3444'); bx(154, -9, 12, 4, '#4a4458'); q(156, -9, 3, 1, '#7a7490'); q(163, -5, 3, 1, '#7a7490');
  return c; }
// 遊戲裡的圖：名字 → 畫布
function spr(n){ if (SP[n]) return SP[n]; let c; if (NEW[n]) return SP[n] = NEW[n](); const h = H(), k = n.slice(0, 2), t = n.slice(2), f = +n.slice(-1) || 0, who = { h_:h, v_:h, a_:bossP(), s_:stvSmith() }[k];
  if (who) c = kenCanvas(who, t.replace(/\d$/, ''), f, 'normal', k === 'h_' && !/^attack|crouch|down/.test(t));
  else if (k === 'm_') { const [a, b] = t.split('_'); c = monCanvas(a, b.replace(/\d$/, ''), f); } else if (k === 'w_') c = rideCanvas(t, 'wild'); else if (k === 'r_') c = rideCanvas(t, 'room');
  else if (k === 'e_') { const s = emoStrip(t); META[n] = { w:s.e.w, h:s.e.h, n:s.e.n, d:s.e.d, tot:s.tot }; c = s.cv; } else if (k === 'b_') { const F = BFRONT[t]; c = mk(F[0], F[1]); c.getContext('2d').drawImage(BFIMG[t], 0, 0, F[0], F[1]); }
  else if (k === 'j_') c = t === 'anv' ? GJ_ANV() : gjHam(f); else if (n === 'strip') c = zoneStrip(0);
  const o = mk(c.width, c.height); o.getContext('2d').drawImage(c, 0, 0); return SP[n] = o; }
const tint = (n, col, a = 1) => { const k = n + '|' + col + a; if (SP[k]) return SP[k]; const s = spr(n), o = mk(s.width, s.height), g = o.getContext('2d'); g.drawImage(s, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = a; g.fillStyle = col; g.fillRect(0, 0, o.width, o.height); return SP[k] = o; };
const put = (c, x, y, o = {}) => { c2.save(); if (o.a != null) c2.globalAlpha *= cl(o.a, 0, 1); c2.translate(Math.round(x * P) / P, Math.round(y * P) / P); if (o.rot) c2.rotate(o.rot); if (o.flip) c2.scale(-1, 1); const s = o.s || 1, q = o.sq || 1; c2.drawImage(c, -Math.round(c.width / 2) * s, -c.height * s * q, c.width * s, c.height * s * q); c2.restore(); };
const rc = (x, y, w, h, k) => { c2.fillStyle = k; c2.fillRect(Math.round(x), Math.round(y), w, h); };
// ---------- 人 ----------
const P0 = (k, x, y, dir) => ({ k, x, y, dir, a:1, jy:0 });
async function walk(o, x, sp = 44, y){ const x0 = o.x, y0 = o.y, d = Math.hypot(x - x0, (y ?? y0) - y0); if (d < 1) return; if (Math.abs(x - x0) > 1) o.dir = x > x0 ? 1 : -1; o.walk = 1; await tween(d / sp * 1000, k => { o.x = lerp(x0, x, k); if (y != null) o.y = lerp(y0, y, k); }, 'lin'); o.walk = 0; }
const hop = (o, h = 6, ms = 260) => tween(ms, k => o.jy = Math.sin(k * Math.PI) * h, 'lin'), emo = (o, n, ms = 1400) => { o.emo = [n, T + ms]; };
function person(o){ if (o.a <= 0) return; const f = Math.floor(T / 130) % 4; let n = o.k === 'c' ? 'cloak' + (o.walk ? Math.floor(T / 220) % 2 : 0) : o.k + '_' + (o.pose || (o.walk ? 'walk' + f : 'idle0')), c = o.shade ? tint(n, '#1d1424', o.shade) : o.took && T - o.took < 150 ? tint(n, T - o.took < 60 ? '#ffffff' : '#ff4a4a', .7) : spr(n);
  const bob = o.k === 'c' && o.walk && Math.floor(T / 220) % 2 ? 1 : 0, foot = o.k === 'c' ? 2 : 9; c2.save(); c2.globalAlpha = o.a * .28; c2.fillStyle = '#1e0e14'; c2.beginPath(); c2.ellipse(o.x, o.y, 8, 2.2, 0, 0, 7); c2.fill(); c2.restore();
  if (o.pack) put(spr('wrap'), o.x - o.dir * 7, o.y - 1 - o.jy, { rot:-o.dir * .5, a:o.a });
  put(c, o.x + (o.sh ? Math.sin(T / 24) * .5 : 0), o.y + foot - o.jy - bob, { flip:o.dir < 0, a:o.a, sq:o.sq });
  if (o.hold) { const [q, dx, dy, rot] = o.hold; put(spr(q), o.x + o.dir * dx + (o.trem ? Math.sin(T / 28) * .8 : 0), o.y + dy - o.jy, { rot:rot || 0 }); }
  if (o.emo && T < o.emo[1] && !bubs.some(b => b.who === o)) { const k = 'e_' + o.emo[0], im = spr(k), m = META[k]; let t = T % m.tot, i = 0; while (i < m.n - 1 && t >= m.d[i]) { t -= m.d[i]; i++; } c2.drawImage(im, i * m.w, 0, m.w, m.h, Math.round(o.x - m.w / 2), Math.round(o.y - 20 - m.h - o.jy), m.w, m.h); } }
// ---------- 小東西 ----------
const FIRE = ['#fff4b0', '#ffe066', '#ff9a2e'], DIRT = ['#a8703f', '#8a5a41', '#c98a5a'];
function burst(x, y, n, cs, v = 1, g = 60, l = 600){ for (let i = 0; i < n; i++) { const a = -Math.PI * R(), s = rnd(18, 60) * v; bits.push({ x:x + rnd(-3, 3), y, vx:Math.cos(a) * s, vy:Math.sin(a) * s, g, s:1 + Math.floor(R() * 2), c:cs[Math.floor(R() * cs.length)], t0:T, l:rnd(l * .5, l) }); } }
const dust = (x, y, n) => { for (let i = 0; i < n; i++) bits.push({ x:x + rnd(-7, 7), y, vx:rnd(-22, 22), vy:rnd(-22, -4), g:30, s:1 + Math.floor(R() * 3), c:['#fff4d8', '#e9dcc0', '#c9b090'][i % 3], t0:T, l:rnd(320, 700) }); };
function bitsDraw(){ bits = bits.filter(b => { const a = T - b.t0, t = a / 1000; if (a > b.l) return false; if (a < 0) return true; c2.globalAlpha = a > b.l * .7 ? 1 - (a / b.l - .7) / .3 : 1; rc(b.x + b.vx * t, b.y + b.vy * t + b.g * t * t, b.s, b.s, b.c); c2.globalAlpha = 1; return true; }); }
// ---------- 對話、字、按鈕 ----------
function bub(who, t, big){ clearB(who); const el = document.createElement('div'); el.className = 'sbub' + (big ? ' big' : ''); el.textContent = t; D.bubs.append(el); const q = el.getBoundingClientRect(); el.style.width = Math.ceil(q.width) + 1 + 'px'; el.style.height = Math.ceil(q.height) + 'px'; el.style.visibility = 'hidden'; bubs.push({ el, who, t, t0:T, w:q.width, h:q.height, big }); }
function clearB(w){ bubs = bubs.filter(b => { if (w && b.who !== w) return true; b.el.remove(); return false; }); }
const talk = async (who, t, more = 0) => { clearB(); say(''); bub(who, t); await tapW(1000 + t.length * 125 + more); clearB(); };
const say = t => { D.say.textContent = t; D.panel.style.visibility = t ? '' : 'hidden'; };
const cap = async (t, s) => { D.cap.textContent = t; await tween(260, k => D.cap.style.opacity = k); };
const capOff = () => tween(220, k => D.cap.style.opacity = 1 - k);
function btns(L){ D.btns.textContent = ''; return L.map(b => { const e = document.createElement('button'); e.type = 'button'; e.className = 'sbtn' + (b.c ? ' ' + b.c : ''); e.textContent = b.t; if (b.s) { const s = document.createElement('small'); s.textContent = b.s; e.append(s); } e.disabled = !!b.off; D.btns.append(e); return e; }); }
const choose = (key, t, L) => new Promise(r => { fast = 0; D.skip.hidden = true; say(t); D.panel.classList.add('ask'); const E = btns(L), go = i => { D.btns.textContent = ''; D.panel.classList.remove('ask'); D.skip.hidden = false; if (onPick) onPick(key, i); r(i); }; const t0 = T; E.forEach((e, i) => e.onclick = ev => { ev.stopPropagation(); if (T - t0 >= 250) go(i); }); });
const fadeTo = (v, ms = 420) => { const a = fade; return tween(ms, k => fade = lerp(a, v, k), 'lin'); };
const look = (x, y, z = 1, ms = 0) => { if (!ms) { cam = { x, y, z }; return; } const a = { ...cam }; return tween(ms, k => { cam.x = lerp(a.x, x, k); cam.y = lerp(a.y, y, k); cam.z = lerp(a.z, z, k); }); };
async function cut(n, title, ms = 2300, o = {}){ snd('drama', { v:.7 }); cutin = { n, k:0, title, t0:T, ...o }; D.ct.textContent = title; D.ct.style.top = H0 * .36 + 54 * P / (cv.width / W) + 6 + 'px'; await tween(260, k => { cutin.k = k; D.ct.style.opacity = k; }, 'back'); await tapW(ms); }
const cutOff = async () => { await tween(180, k => { cutin.k = 1 - k; D.ct.style.opacity = 1 - k; }); cutin = null; };
// ---------- 背景 ----------
function sky(x0, x1){ rc(x0, -340, x1 - x0 + 2, 360, '#dcf3ff'); for (let i = 0; i < 5; i++) { const x = Math.round(((i * 97 + T / 160) % 420) - 100 + (scene === 'wild' ? 230 : 0)), y = -118 - (i * 37) % 60; rc(x, y, 26, 6, '#fff'); rc(x + 5, y - 4, 13, 4, '#fff'); } c2.fillStyle = '#b8dca4'; for (let x = Math.floor(x0 / 2) * 2; x < x1; x += 2) { const y = -72 + Math.round(Math.sin(x / 46) * 7 + Math.sin(x / 19) * 2); c2.fillRect(x, y, 2, 10 - y); } }
const hsh = (a, b) => { const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return s - Math.floor(s); };
function grass(x0, x1, y0, y1){ const g = ['w_g0', 'w_g0', 'w_g0', 'w_g1', 'w_g0', 'w_g2']; for (let i = Math.floor(x0 / 16) - 1; i <= x1 / 16 + 1; i++) for (let y = y0; y < y1; y += 16) c2.drawImage(spr(g[Math.floor(hsh(i, y) * 6)]), i * 16, y); }
function village(x0, x1){ sky(x0, x1); grass(x0, x1, -52, 260); for (let i = Math.floor(x0 / 16) - 1; i <= x1 / 16 + 1; i++) { c2.drawImage(spr('w_rT'), i * 16, -14); c2.drawImage(spr('w_rM'), i * 16, -2); c2.drawImage(spr('w_rB'), i * 16, 8); }
  [[-96, -34], [-30, -36], [24, -35], [152, -34], [186, -32]].forEach(([x, y]) => put(spr('w_tree'), x, y)); put(spr('b_office_1'), -66, -13); put(spr('b_smith'), 84, -13); [[130, -11], [6, -11], [-14, -12]].forEach(([x, y]) => put(spr('w_bush'), x, y));
  for (let i = 0; i < 3; i++) { const q = (T / 900 + i / 3) % 1; c2.globalAlpha = .55 - q * .55; rc(66 + Math.sin(q * 6) * 2, -74 - q * 20, 3 + q * 3, 3 + q * 3, '#d2d2d2'); c2.globalAlpha = 1; }
  [[-40, 40], [30, 52], [96, 38], [62, 78], [-8, 84], [120, 84]].forEach(([x, y]) => put(spr('w_bush'), x, y)); put(spr('w_rock'), 8, 60); put(spr('j_anv'), 120, 1); }
function wild(x0, x1){ sky(x0, x1); grass(x0, x1, 28, 260); c2.drawImage(spr('strip'), -200, -140); [[262, 56], [330, 48], [300, 84], [356, 92], [244, 96]].forEach(([x, y], i) => put(spr(i % 2 ? 'w_bush' : 'w_sprout'), x, y)); put(spr('w_rock'), 316, 66);
  put(spr('nest'), 316, -8); put(spr('bone'), 336, 15, { rot:.3 }); put(spr('bone'), 356, 2, { rot:-.4 }); const s = props.sword; if (s) { if (s.out) put(spr('hole'), 316, -11); if (s.a > 0) put(spr('sword'), 316 + (s.dx || 0), -13 - (s.up || 0), { rot:s.rot || 0, a:s.a }); if (!s.out) put(spr('mound'), 316, -11);
    if (s.a > 0 && s.gl && !s.out) { const k = (T / 1100) % 1; if (k < .4) { const d = Math.round(Math.sin(k / .4 * Math.PI) * 4); rc(322 - d, -28, d * 2 + 1, 1, '#fff'); rc(322, -28 - d, 1, d * 2 + 1, '#fff'); rc(321, -29, 3, 3, '#fff8d0'); } } }
  (props.mobs || []).forEach(mobD); }
function mobD(m){ const f = Math.floor((T + m.ph) / 200) % 4; let c = 'm_z0b_idle0', sq = 1, a = 1, lift = 0, dx = 0; if (m.hit && T - m.hit < 160) { c = 'm_z0b_hurt' + (T - m.hit < 70 ? 1 : 0); dx = m.x > m.tx ? 3 : -3; } if (m.dead) { const k = (T - m.dead) / 620; if (k > 1) return; if (k > .25) { sq = 1 - (k - .25) * .8; a = 1 - (k - .25) / .75; } dx = (m.x > m.tx ? 1 : -1) * k * 8; }
  c2.globalAlpha = .28 * a; c2.fillStyle = '#1e0e14'; c2.beginPath(); c2.ellipse(m.x + dx, m.y, 6, 2, 0, 0, 7); c2.fill(); c2.globalAlpha = 1; put(spr(c), m.x + dx, m.y + 1 - (m.run && f % 2 ? 2 : f === 1 ? 1 : 0), { flip:m.x > m.tx, sq, a }); }
function smithy(x0, x1){ rc(x0, -340, x1 - x0 + 2, 700, '#241820'); c2.drawImage(spr('room'), RX, -RY);
  // 窗外：現在的天、以前的雨／雪／落葉
  const n = night || wx; rc(-22, -60, 30, 24, n === 'rain' ? '#5d7590' : n === 'snow' ? '#a9bccd' : n === 'leaf' ? '#e8b070' : night ? '#2c3358' : '#a8dcf4'); c2.save(); c2.beginPath(); c2.rect(-22, -60, 30, 24); if (doorK > .05) c2.rect(-78, -60, 34, 58); c2.clip();
  if (doorK > .05) { rc(-78, -60, 34, 60, wx === 'rain' ? '#5d7590' : wx === 'snow' ? '#a9bccd' : wx === 'leaf' ? '#e8b070' : '#cfeaf6'); rc(-78, -12, 34, 12, wx === 'snow' ? '#eef6fb' : wx === 'leaf' ? '#c98a4a' : '#6d8a68'); }
  if (wx) for (let i = 0; i < 40; i++) { const v = wx === 'rain' ? 3 : wx === 'snow' ? 28 : 34, x = -80 + (i * 37 + (wx === 'rain' ? -T / 14 : Math.sin(T / 400 + i) * 5)) % 92, y = -62 + (i * 23 + T / v) % 62, X = x < -80 ? x + 92 : x; if (wx === 'rain') rc(X, y, 1, 5, '#c8dcf0'); else if (wx === 'snow') rc(X, y, 2, 2, '#fff'); else rc(X, y, 3, 2, i % 2 ? '#d5563a' : '#f2c14e'); }
  if (night && !wx) for (let i = 0; i < 6; i++) if (Math.sin(T / 500 + i * 2) > -.3) rc(-20 + i * 5, -58 + (i * 11) % 17, 1, 1, '#fff6c8');
  c2.restore(); rc(-8, -60, 2, 24, '#6b452d'); rc(-22, -49, 30, 2, '#6b452d');
  if (night && doorK < .05) {} { const w = Math.max(3, Math.round(34 * (1 - doorK * .86))); rc(-78, -60, w, 60, '#a0683a'); for (let x = 7; x < w; x += 8) rc(-78 + x, -60, 1, 60, '#7a4c2c'); rc(-78, -60, w, 1, '#d09a5e'); [-50, -18].forEach(y => rc(-78, y, w, 3, '#5a6078')); rc(-78 + w - 1, -60, 2, 60, OL); if (w > 12) { rc(-78 + w - 7, -33, 4, 5, OL); rc(-78 + w - 6, -32, 2, 3, '#f2c14e'); } rc(-78, -2, 34, 2, OL); }
  // 爐火：三層火舌
  const L = props.fire == null ? 1 : props.fire, B = 111; c2.save(); c2.beginPath(); c2.rect(98, -50, 26, 47); c2.clip(); c2.globalAlpha = .5 * L; rc(98, -50, 26, 50, '#8a2a1a'); c2.globalAlpha = 1; [['#e8542a', 12, 34], ['#ff9a2e', 9, 25], ['#ffe066', 6, 17], ['#fff4b0', 3, 9]].forEach(([k, w, h], q) => { for (let i = -w; i <= w; i++) { const y = Math.max(1, Math.round((h * (1 - (i / w) ** 2 * .75) + Math.sin(T / 90 + i * .9 + q) * 3 + Math.sin(T / 53 + i * 1.7) * 2) * (.35 + .65 * L))); rc(B + i, -6 - y, 1, y, k); } }); c2.restore();
  for (let i = 0; i < 6; i++) rc(100 + i * 4, -8 + (i % 2), 4, 4, i % 2 ? '#3a2a30' : Math.floor(T / 200 + i) % 3 ? '#e8542a' : '#ff9a2e'); if (R() < .06 * L) bits.push({ x:B + rnd(-8, 8), y:-22, vx:rnd(-5, 5), vy:rnd(-34, -18), g:-4, s:1, c:FIRE[Math.floor(R() * 3)], t0:T, l:900 });
  put(spr('j_anv'), 48, 3); if (props.coin) { const c = props.coin, f = c.sp ? Math.floor(T / 60) % 4 : 0; put(spr(['coin', 'coin1', 'coin2', 'coin1'][f]), c.x, c.y); } if (props.anvW) put(spr(props.anvW), 47, -7, { rot:props.anvR || 0 }); }
// 火光：四周暗、爐子和人身上亮（一圈一圈，不用平滑漸層）
let LC = null; function light(x0, y0, w, h){ if (!dark) return; LC = LC || mk(1, 1); const cw = Math.ceil(w), ch = Math.ceil(h); if (LC.width !== cw || LC.height !== ch) { LC.width = cw; LC.height = ch; } const g = LC.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, cw, ch); g.fillStyle = `rgba(24,10,28,${dark})`; g.fillRect(0, 0, cw, ch); g.globalCompositeOperation = 'destination-out';
  const X = Math.floor(x0), Y = Math.floor(y0), fl = Math.floor(T / 150) % 3, L = props.fire == null ? 1 : props.fire, c = (x, y, r, a) => { for (let i = 0; i < 4; i++) { g.fillStyle = `rgba(0,0,0,${a})`; g.beginPath(); g.arc(Math.round(x - X), Math.round(y - Y), r * (1 - i * .22), 0, 7); g.fill(); } }; c(111, -22, (98 + fl * 2) * (.45 + .55 * L), .34); if (doorK > .1 || !night) c(-40, -40, 62, .2); act.forEach(o => { if (o.lit) c(o.x, o.y - 10, 26, .28 * o.a); });
  c2.drawImage(LC, X, Y); c2.save(); c2.globalCompositeOperation = 'soft-light'; c2.globalAlpha = .4 * L; for (let i = 0; i < 3; i++) { c2.fillStyle = '#ff9a3a'; c2.beginPath(); c2.arc(111, -22, (90 + fl) * (1 - i * .28), 0, 7); c2.fill(); } c2.restore(); }
// ---------- 每一格 ----------
function frame(dt){ const Z = P * cam.z, sx = shake ? Math.sin(T / 17) * shake : 0; c2.setTransform(1, 0, 0, 1, 0, 0); c2.globalAlpha = 1; c2.imageSmoothingEnabled = false; const ox = Math.round(cv.width / 2 - (cam.x + sx) * Z), oy = Math.round(cv.height * fcy - cam.y * Z); c2.setTransform(Z, 0, 0, Z, ox, oy); const x0 = -ox / Z - 2, x1 = x0 + cv.width / Z + 4, y0 = -oy / Z, hh = cv.height / Z;
  shake = Math.max(0, shake - dt / 90); (scene === 'vil' ? village : scene === 'wild' ? wild : smithy)(x0, x1); act.slice().sort((a, b) => a.y - b.y).forEach(person); if (over) over(); bitsDraw(); if (scene === 'in') light(x0, y0, x1 - x0, hh + 1);
  if (scene === 'in') act.forEach(o => { if (o.emo && T < o.emo[1] && !bubs.some(b => b.who === o)) { const a = o.a; } });
  if (sepia) { c2.save(); c2.globalCompositeOperation = 'color'; c2.globalAlpha = .72 * sepia; rc(x0, y0 - 1, x1 - x0, hh + 3, '#c08a4a'); c2.restore(); }
  c2.setTransform(P, 0, 0, P, 0, 0); const vw = cv.width / P, vh = cv.height / P;
  if (sepia) { c2.globalAlpha = sepia; const b = 9; for (let i = 0; i < 4; i++) { c2.globalAlpha = sepia * .28; const m = b * (4 - i) / 4 * 1.6; c2.fillStyle = '#2a1420'; c2.fillRect(0, 0, vw, m * 2); c2.fillRect(0, 0, m, vh); c2.fillRect(vw - m, 0, m, vh); } c2.globalAlpha = 1; }
  if (cutin) cutD(vw, vh);
  if (flash > 0) { c2.globalAlpha = flash; rc(0, 0, Math.ceil(vw), Math.ceil(vh), '#ffdca0'); c2.globalAlpha = 1; flash = Math.max(0, flash - dt / 380); }
  if (fade > 0) { c2.globalAlpha = Math.min(1, fade); rc(0, 0, Math.ceil(vw), Math.ceil(vh), '#1d1119'); c2.globalAlpha = 1; }
  const Q = cv.width / W; bubs.forEach(b => { const X = (ox + b.who.x * Z) / Q, Y = (oy + (b.who.y - 25 - (b.who.jy || 0)) * Z) / Q, hw = b.w / 2 + 8, bx = cl(X, hw, W - hw); b.el.style.left = bx + 'px'; b.el.style.top = Math.max(Y, b.h + 60) + 'px'; b.el.style.setProperty('--t', cl(X - bx + b.w / 2, 16, b.w - 16) + 'px'); b.el.style.visibility = ''; const n = Math.max(1, Math.ceil((T - b.t0) / 55)); if (n !== b.n && n <= b.t.length) { b.n = n; b.el.textContent = b.t.slice(0, n); if (!fast && !/[，。！？…、]/.test(b.t[n - 1])) sfxTalk(b.who.k === 'a' ? bossP() : b.who.k === 's' ? stvSmith() : H()); } else if (n > b.t.length && b.n !== -1) { b.n = -1; b.el.textContent = b.t; } }); }
// 特寫框：中間一塊、放大的東西、後面慢慢轉的光
function cutD(vw, vh){ const u = cutin, k = Math.max(.02, u.k), w = 112, h = 100 * Math.min(1, k), cx = Math.round(vw / 2), cy = Math.round(vh * .36), y = Math.round(cy - h / 2); c2.globalAlpha = .55 * Math.min(1, k); rc(0, 0, Math.ceil(vw), Math.ceil(vh), '#1d1119'); c2.globalAlpha = 1; rc(cx - w / 2 - 2, y - 1, w + 4, h + 2, OL); rc(cx - w / 2 - 1, y - 2, w + 2, h + 4, OL); c2.save(); c2.beginPath(); c2.rect(cx - w / 2, y, w, h); c2.clip(); rc(cx - w / 2, y, w, h, u.bg || '#5a3f58');
  c2.save(); c2.translate(cx, cy); for (let i = 0; i < 12; i++) { c2.save(); c2.rotate(i * .5236 + T / 5200); c2.globalAlpha = .2; c2.fillStyle = u.ray || '#ffe7a0'; c2.beginPath(); c2.moveTo(0, 0); c2.lineTo(-9, 90); c2.lineTo(9, 90); c2.fill(); c2.restore(); } c2.restore(); c2.globalAlpha = 1;
  const im = spr(u.n), s = 3, b = Math.round(Math.sin(T / 520) * 1.5), tr = u.trem ? Math.round(Math.sin(T / 26)) : 0; let ww = im.width * s; if (u.spin && T - u.t0 < 900) ww = Math.max(6, Math.abs(Math.cos((T - u.t0) / 900 * Math.PI * 3)) * ww); c2.drawImage(im, Math.round(cx - ww / 2) + tr, Math.round(cy - im.height * s / 2) + b, ww, im.height * s);
  const g = (T - u.t0 - 700) / 520; if (g > 0 && g < 1) { c2.globalAlpha = .4; c2.fillStyle = '#fff'; c2.beginPath(); const X = cx - 80 + g * 160; c2.moveTo(X, y); c2.lineTo(X + 12, y); c2.lineTo(X - 14, y + h); c2.lineTo(X - 26, y + h); c2.fill(); c2.globalAlpha = 1; } c2.restore(); }
function size(){ const r = box.getBoundingClientRect(), d = Math.min(3, devicePixelRatio || 1), w = Math.round(r.width * d), h = Math.round(r.height * d); W = r.width; H0 = r.height; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } P = Math.max(1, Math.round(w / 131)); const pn = D.panel.classList.contains('ask') ? D.panel.offsetHeight + 12 : 100, f1 = (44 + (H0 - pn - 44) * .66) / H0; fcy = fcy0 ? fcy + (f1 - fcy) * .12 : f1; fcy0 = 1; }

// =====================================================================
// 一、開頭：他把你拉到爐子後面
async function s1(){ scene = 'vil'; dark = 0; night = 0; const a = P0('a', -52, 2, 1), s = P0('s', 136, 2, -1); act = [a, s]; props = {}; let ham = 1; over = () => { if (!ham) return; const k = (T % 900) / 900, i = k < .5 ? 0 : k < .6 ? 1 : k < .68 ? 2 : 3, c = spr('j_ham' + i); c2.drawImage(c, s.x - 7 - (c.width >> 1), s.y - 12 - (c.height >> 1)); if (i === 3 && !s.hk) { s.hk = 1; snd('anvil_soft'); burst(120, -8, 7, FIRE, .8); } if (i < 3) s.hk = 0; };
  look(-34, -16); say(`這天${hourOf() < 11 ? '早上' : hourOf() < 17 ? '下午' : '傍晚'}，你經過鐵匠鋪。`); fadeTo(0); look(86, -16, 1, 3000); await walk(a, 84, 45); await wait(100); ham = 0; s.dir = -1; emo(s, '驚訝', 900); hop(s, 5); await wait(900);
  await talk(s, '欸，老闆。你來得正好。'); s.dir = 1; await wait(450); s.dir = -1; await wait(450); s.dir = 1; say(NM.s + '左看右看，確定旁邊沒有人。'); await wait(500); s.dir = -1; await walk(s, 98, 46); await talk(s, '進來一下，別讓人聽到。');
  a.pull = 1; walk(s, 82, 40, -11).then(() => tween(300, k => s.a = 1 - k)); await wait(220); await walk(a, 82, 36, -11); await tween(260, k => a.a = 1 - k); await fadeTo(1);
  // 裡面
  scene = 'in'; dark = .62; over = null; snd('door_slam', { r:1.3, v:.5 }); const A = P0('a', -58, 8, 1), M = P0('s', -40, 10, 1); A.lit = M.lit = 1; act = [A, M]; doorK = .9; look(-10, -26); say('他拉著你，一直走到爐子後面。'); fadeTo(0); tween(900, k => doorK = .9 * (1 - k)); look(134, -26, 1, 3300); walk(M, 172, 62, 8); await walk(A, 146, 56, 10); M.dir = -1; await wait(400);
  await talk(M, '有件事想拜託你們，不走公會。'); emo(A, '疑惑', 1500); await wait(900); await talk(M, '我有個老客人，每隔十年來一次。'); 
  // 回憶
  say('爐火晃了一下……'); look(111, -26, 2.6, 900); await tween(900, k => { flash = k * .9; }, 'in'); await flash0(A, M); }
async function flash0(A, M){ const S = P0('s', 64, 6, -1), C = P0('c', -62, 6, 1); S.shade = .72; S.lit = C.lit = 1; act = [S, C]; sepia = 1; dark = .34; C.a = 0; look(-14, -28); flash = 1;
  const visit = async (yr, w, v, first) => { wx = w; doorK = 0; C.x = -60; C.a = 0; C.dir = 1; look(-14, -28); props.coin = null; cap(yr); if (first) say('那個人總是在天氣最差的時候來。'); await wait(500 / v); tween(420 / v, k => doorK = k); shake = 1; snd('door_slam', { r:.8, v:.7 }); await wait(300 / v); await tween(300 / v, k => C.a = k); look(12, -28, 1, 2600 / v); await walk(C, 30, 34 * v); tween(300, k => doorK = 1 - k);
    const c = props.coin = { x:34, y:-10, sp:1 }; await tween(560 / v, k => { c.x = lerp(34, 48, k); c.y = lerp(-10, -9, k) - Math.sin(k * Math.PI) * 20; }, 'lin'); c.sp = 0; snd('coin', { r:.8 }); burst(48, -10, 6, ['#fff8b0', '#ffd23a']); };
  await visit('三十年前', 'rain', 1, 1); await wait(400); await cut('ev_舊王國金幣', '舊王國的金幣', 2400, { spin:1 }); await cutOff(); C.dir = -1; await talk(S, '客人，貴姓？'); say('他沒有回答，也不留名字。'); look(-14, -28, 1, 1800); await walk(C, -60, 46); await tween(200, k => C.a = 1 - k); await capOff();
  flash = .5; await visit('二十年前', 'snow', 1.5); say('同一件斗篷，同一種金幣。'); await wait(1300); await capOff(); flash = .5; await visit('十年前', 'leaf', 1.7); say('一點都沒有變老。'); await wait(300); C.dir = 1; await look(30, -20, 1.6, 900); await wait(1300); await capOff(); await tween(500, k => flash = k * .95, 'in');
  // 回到現在
  sepia = 0; wx = ''; dark = .62; doorK = 0; props = {}; flash = 1; const B = P0('a', 146, 10, 1), N = P0('s', 172, 8, -1); B.lit = N.lit = 1; act = [B, N]; look(134, -26); say('爐子後面只剩柴火的聲音。'); await wait(900); emo(B, '驚訝', 1200); await wait(700);
  await talk(N, '他下個月就要來拿劍了。'); await talk(N, '我還差一樣材料，草原的野豬牙。'); N.hold = ['scroll', 9, -4]; await walk(N, 164, 30); await wait(300); N.hold = null; B.hold = ['scroll', 8, -4]; burst(154, -14, 5, FIRE, .6); emo(B, '認真', 1300); say('他把一張委託單塞進你手裡。'); await wait(1300); await letter(); 
  const i = await choose('take', '這件委託只有你們知道，已經放進委託板。', [{ t:'交給' + NM.h + '去辦', c:'au' }, { t:'先收著，晚點再說' }]); D.pap.style.opacity = 0; await talk(N, i ? '好，但別拖太久。' : '拜託了。別跟別人說。'); await fadeTo(1); }
async function letter(){ snd('letter'); const p = D.pap; p.innerHTML = `<small>鐵匠的秘密・第 1 章</small><b>沒有名字的客人</b><p>去草原第 3 層打野豬，<br>帶回牠們的牙。</p><i></i>`; const im = p.querySelector('i'); im.append(big('ev_舊王國金幣', 3)); await tween(420, k => { p.style.opacity = Math.min(1, k * 1.6); p.style.transform = `translate(-50%,${(1 - k) * 60}px) scale(${.5 + .5 * k})`; }, 'back'); await wait(300); }
const big = (n, s) => { const o = spr(n), c = mk(o.width, o.height); c.getContext('2d').drawImage(o, 0, 0); c.style.width = o.width * s / 2 + 'px'; return c; };
// 二、野豬窩裡的斷劍
async function s2(no = {}){ clearB(); over = null; scene = 'wild'; dark = 0; night = 0; sepia = 0; const h = P0('h', 236, 4, 1); act = [h]; const m = { x:290, y:6, tx:0, ph:0 }; props = { mobs:[m], sword:{ a:1 } }; m.tx = h.x; look(268, -14); cap('草原第 3 層'); say(NM.h + '在草原深處，追到了野豬窩。'); fadeTo(0); await walk(h, 262, 50); await capOff(); await hit(h, m, 0); await wait(330); await hit(h, m, 1); await wait(700); const t = { x:290, y:0 }; over = () => put(spr('tusk'), t.x, t.y); await tween(420, k => t.y = 4 - Math.sin(k * Math.PI) * 16, 'lin'); await wait(150); await tween(330, k => { t.x = lerp(290, h.x, k); t.y = lerp(4, -8, k); }, 'in'); over = null; emo(h, '開心', 1000); await wait(900);
  props.sword.gl = 1; look(302, -18, 1.35, 1100); await wait(500); emo(h, '疑惑', 1300); await wait(700); say('窩裡有東西反光。'); await walk(h, 294, 26, -2); h.pose = 'crouch0'; await wait(600); burst(316, -14, 9, DIRT, .7); await wait(350); burst(316, -14, 9, DIRT, .7); await wait(500); h.pose = null; emo(h, '驚訝', 1200); hop(h, 5); await wait(500);
  await cut('hiltB', '斷掉的劍，刻著一隻閉著的眼睛', 3000); await cutOff(); bub(h, '老闆，劍柄上刻著一隻……閉著的眼睛。');
  const i = await choose('sword', NM.h + '傳來訊息：「野豬窩裡插著一把斷劍，看起來很舊了。要怎麼辦？」', STORY.vil.ch[0].q.o.map((t, j) => ({ t, s:no[j], off:!!no[j] }))); clearB(); await [dig, rub, hide][i](h); await fadeTo(1); return i; }
async function hit(h, m, kill, d = 1){ const x = h.x; h.dir = m.x > x ? 1 : -1; m.tx = x; for (let i = 0; i < 5; i++) { h.pose = 'attack' + i; h.x = x + h.dir * [-2, 2, 6, 5, 3][i]; if (i === 2) { m.hit = T; snd(sfxHitN(H()), { r:sfxR(), gap:30 }); if (kill) snd('poof', { d:90 }); shake = 1.4; burst(m.x - h.dir * 4, m.y - 9, 10, ['#fff8b0', '#ffd23a', '#fff'], 1.2, 30, 420); if (kill) { m.dead = T + 90; dust(m.x, m.y, 9); } } await wait(75); } await wait(110); h.pose = null; h.x = x; }
async function pull(h){ const s = props.sword; h.pose = 'crouch0'; for (let i = 0; i < 3; i++) { s.rot = i % 2 ? .1 : -.1; burst(316, -14, 7, DIRT, .8); await wait(300); } s.rot = 0; h.pose = null; s.out = 1; s.gl = 0; shake = 2; snd('chest_drop'); burst(316, -14, 18, DIRT, 1.2); await tween(420, k => { s.up = Math.sin(k * Math.PI * .75) * 20; s.dx = -14 * k; s.rot = -k * .5; }, 'lin'); s.a = 0; h.hold = ['sword', 9, -3, .35]; }
async function dig(h){ say(NM.h + '挖了起來。'); await wait(200); await pull(h); await wait(500); say('底下還壓著一塊布……'); h.pose = 'crouch0'; const hold = h.hold; h.hold = null; burst(316, -13, 10, DIRT); await wait(420); burst(316, -13, 10, DIRT); await wait(420); h.pose = null; h.hold = ['cloth', 9, -3]; await cut('ragB', '燒焦的布條，也有同一隻眼睛', 2500); await cutOff();
  shake = 2; look(300, -14, 1, 600); const L = [[376, 1], [390, 6], [224, 4]].map(([x, y], i) => ({ x, y, tx:h.x, ph:i * 170, run:1 })); props.mobs = L; h.hold = null; emo(h, '驚訝', 900); hop(h, 6); say('野豬回來了！'); L.forEach((m, i) => { const x0 = m.x, x1 = [320, 334, 268][i]; dust(x0, m.y, 5); tween(900, k => m.x = lerp(x0, x1, k), 'in').then(() => m.run = 0); }); await wait(950); h.took = T; shake = 3; snd('hurt'); burst(h.x + 6, -12, 8, ['#ff8a7a', '#e84537', '#fff']); h.x -= 4; await wait(420);
  await hit(h, L[2], 1); h.took = T + 60; shake = 3; snd('hurt', { r:.9 }); await wait(380); await hit(h, L[0], 1); await wait(260); await walk(h, 306, 70); await hit(h, L[1], 1); await wait(700); h.sh = 1; h.dir = 1; emo(h, '認真', 1000); await wait(700); h.sh = 0; await talk(h, '挖到半天被野豬圍住，還好撐過去了。'); await got(['ev_斷劍柄', 'ev_燒焦的布條'], ['斷劍柄', '燒焦的布條'], '劍埋在那裡至少幾十年，旁邊的布條上也有同一個眼睛'); }
async function rub(h){ say('他拿出一張紙，蓋在劍柄上。'); const p = { n:'sheet', x:300, y:-8, a:1 }; h.hold = ['sheet', 8, -4]; await wait(700); h.hold = null; over = () => put(spr(p.n), p.x, p.y, { a:p.a }); await tween(420, k => { p.x = lerp(302, 316, k); p.y = lerp(-8, -19, k); }); h.pose = 'crouch0'; say('用炭輕輕塗……'); look(312, -20, 2, 700); await wait(400); for (let i = 0; i < 6; i++) { burst(316, -26, 3, ['#6e6a78', '#a5a2ae'], .5); if (i === 3) { p.n = 'sheet2'; } p.x = 316 + (i % 2 ? 1 : -1); await wait(230); } p.x = 316; await wait(500); h.pose = null; over = null; h.hold = ['sheet2', 8, -4]; look(302, -18, 1.35, 500); await cut('rubB', '拓下來的記號', 2200); await cutOff(); emo(h, '開心', 1000); await talk(h, '拓好了，我先把野豬牙帶回去。'); await got(['ev_拓下來的記號'], ['拓下來的記號'], '斷劍還插在野豬窩裡'); }
async function hide(h){ say('他把劍拔了出來。'); await pull(h); await wait(600); h.dir = -1; await wait(400); h.dir = 1; await wait(400); say('左右看看，沒有人。'); h.hold = ['wrap', 8, -3]; dust(h.x + 8, -8, 6); await wait(800); h.hold = null; h.pack = 1; hop(h, 3); say('包起來，藏進背包。'); await wait(800); await talk(h, '藏好了，鐵匠不會知道。'); await got(['ev_斷劍柄'], ['斷劍柄'], '鐵匠不知道你手上有這把劍'); }
// 證物進案件簿
async function got(L, N, clue){ const p = D.got; p.innerHTML = `<b>案件簿</b><div></div><p>${clue}</p>`; const r = p.querySelector('div'); const E = L.map((n, i) => { const s = document.createElement('span'), t = document.createElement('small'); t.textContent = N[i]; s.append(big(n, 4), t); r.append(s); s.style.opacity = 0; return s; }); say('證物放進案件簿了。'); snd('stamp', { d:500 }); await tween(300, k => { p.style.opacity = k; p.style.transform = `translate(-50%,${(1 - k) * 30}px)`; }); for (const e of E) { await tween(320, k => { e.style.opacity = Math.min(1, k * 2); e.style.transform = `scale(${2.2 - 1.2 * k})`; }, 'in'); await wait(180); } await tapW(2400); await tween(200, k => p.style.opacity = 1 - k); }
// 三、回來：鐵匠看到
async function s3(i, day){ over = null; scene = 'in'; dark = .72; night = 1; doorK = 0; sepia = 0; wx = ''; const s = P0('s', 172, 8, -1), a = P0('a', 150, 10, 1), h = P0('v', 134, 12, 1); [s, a, h].forEach(o => o.lit = 1); act = [s, a, h]; props = {}; if (i === 2) h.pack = 1; look(140, -26); cap(day ? '當天傍晚' : '那天傍晚'); say(NM.h + '回來了，鐵匠鋪已經打烊。'); fadeTo(0); await wait(1300); await capOff(); h.hold = ['tusk', 8, -4]; await talk(h, '野豬牙帶回來了。'); h.hold = null; s.hold = ['tusk', 8, -4]; emo(s, '開心', 1000); await wait(1000); s.hold = null;
  if (i === 2) { await talk(s, '……路上，有看到什麼嗎？'); emo(h, '驚訝', 700); hop(h, 3); await wait(700); await talk(a, '沒有。'); say(NM.s + '看著' + NM.h + '的背包，沒有說話。'); look(150, -22, 1.4, 1200); await wait(2300); look(140, -26, 1, 700); await talk(s, '……那就好。'); a.dir = h.dir = -1; walk(h, 60, 46); await walk(a, 78, 46); tween(900, k => props.fire = 1 - k * .7); s.dir = -1; look(160, -24, 1.4, 1200); say('你們走了以後，他在爐子前站了很久。'); await wait(2900); }
  else { const n = i ? 'sheet2' : 'sword', e = i ? 'rubB' : 'hiltB'; h.hold = [n, 8, -3]; await talk(h, i ? '還有這個，刻在一把舊劍上。' : '還挖到這個，插在野豬窩裡。'); h.hold = null; s.hold = [n, 8, i ? -3 : 1]; s.emo = null; await wait(500); tween(1200, k => props.fire = 1 - k * .55); say(NM.s + '接過去，翻到背面。'); look(162, -24, 1.5, 1300); await wait(1500); s.trem = 1; say('他很久沒有說話，手在發抖。'); await cut(e, '', 2300, { trem:1, bg:'#3f2c42', ray:'#ff9a4a' }); await cutOff(); s.trem = 0; await wait(300); await talk(s, '……這把劍是我打的。', 500); await talk(s, '很久、很久以前。', 500); look(156, -26, 1.1, 900); await talk(a, '多久？', 300); s.dir = 1; await wait(900); s.dir = -1; tween(900, k => props.fire = .45 - k * .25); await talk(s, '久到你不會相信。', 1100); }
  look(111, -26, 2.2, 1500); await tween(1500, k => { props.fire = .2 * (1 - k); dark = .72 + .2 * k; }); await fadeTo(1); D.end.innerHTML = '<small>鐵匠的秘密</small><b>第 1 章　沒有名字的客人</b><i></i><p>下一章　爐子底下的帳本</p><em>過一陣子，他會再來找你</em>'; D.end.querySelector('i').append(big('eye', 4)); say(''); await tween(500, k => D.end.style.opacity = k); await tapW(6000); }
NEW.eye = () => art(15, 9, r => eye(r, 7, 0, '#f2c14e'));
// ---------- 開 ----------
const IMG = ['斷劍柄', '燒焦的布條', '拓下來的記號', '舊王國金幣'];
async function art0(){ for (const k in SP) if (!NEW[k.split('|')[0]] && !/^ev_/.test(k)) delete SP[k];   // 人和怪每次重拿：他可能換了裝備、換了一代
  for (const k of IMG) if (!SP['ev_' + k]) { const i = new Image(); i.src = ST_ART.img(k, 1); await i.decode(); const c = mk(24, 24); c.getContext('2d').drawImage(i, 0, 0); SP['ev_' + k] = c; } }
// part：'open' 鐵匠找你、'nest' 野豬窩、'back' 拿給鐵匠看；o：{ pick(哪一題, 選第幾個), done(), no, i, day }
function open(part, o = {}){ if (box || $('thea')) return false; const g = ++gen; on = part; onPick = o.pick || null; NM = { h:H().name, s:(stvSmith() || {}).name || '鐵匠' }; T = 0; tasks = []; tapR = null; fast = 0; scene = 'vil'; bits = []; bubs = []; act = []; dark = sepia = flash = shake = night = doorK = 0; fade = 1; cutin = null; wx = ''; fcy0 = 0; over = null; props = {}; cam = { x:0, y:0, z:1 };
  try { agApply(); } catch (e) {}
  box = document.createElement('div'); box.id = 'thea'; box.className = 'stp';   // 用劇場同一個代號：會跳出來的東西全部認得，會先等
  box.innerHTML = `<canvas class="v"></canvas><div class="bb"></div><div class="cap"></div><div class="ct"></div><div class="pap"></div><div class="got"></div><div class="end"></div><button type="button" class="skip">跳過</button><div class="pan"><p aria-live="polite"></p><div class="bts"></div></div>`;
  if (typeof sheetT !== 'undefined' && sheetT) closeSheet(); $('app').appendChild(box); const q = s => box.querySelector(s); cv = q('canvas'); c2 = cv.getContext('2d'); D = { bubs:q('.bb'), cap:q('.cap'), ct:q('.ct'), pap:q('.pap'), got:q('.got'), end:q('.end'), panel:q('.pan'), say:q('.pan p'), btns:q('.bts'), skip:q('.skip') };
  D.skip.onclick = e => { e.stopPropagation(); fast = 1; if (tapR) tapR(); }; box.onclick = () => { if (tapR) tapR(); }; say(''); size(); last = performance.now();
  (async () => { await art0(); if (g !== gen) return; raf = requestAnimationFrame(loop); await (part === 'open' ? s1() : part === 'nest' ? s2(o.no) : s3(o.i, o.day)); if (g !== gen) return; close(); if (o.done) o.done(); })().catch(e => { console.error(e); if (g === gen) { close(); if (o.done) o.done(e); } }); return true; }
function close(){ if (!box) return; gen++; tasks = []; tapR = null; cancelAnimationFrame(raf); box.remove(); box = null; bubs = []; on = ''; onPick = null; if (typeof popMark === 'function') popMark(); save(); }
// 按「跳過」：同一段快轉到要選的地方，沒有要選的就到結尾（不出聲）
async function step(dt){ const g = gen, n = fast ? 40 : 1; for (let i = 0; i < n; i++) { tick(dt); for (let j = 0; j < 6; j++) await 0; if (!fast || g !== gen) break; } if (g !== gen) return; size(); frame(dt); }
async function loop(t){ if (!box) return; const g = gen, dt = cl(t - last, 0, 50); last = t; try { await step(dt); } catch (e) { console.error(e); } if (g === gen) raf = requestAnimationFrame(loop); }
return { open, close, get on(){ return box ? on : ''; }, get dbg(){ return { step, T, fast }; }, emo:n => { const s = emoStrip(n); return s && { cv:s.cv, w:s.e.w, h:s.e.h }; } };
})();

// ================= 什麼時候演 =================　§故-2-3-演
// s＝stS('vil')：s.op 鐵匠在等你點；s.dq 委託打完了、野豬窩那題還沒問到（離線、打太快）；s.bk＝{ i, d, off } 還沒演的「拿給鐵匠看」；s.sn 開頭演過了
const stvSmith = () => (S.npcs || []).find(n => n.role === 'smith' && n.alive) || npc('chen');
const stvHas = (k, ch) => k === 'vil' && ch === 0 && !!stvSmith();
const stvMe = () => S && S.story && S.story.vil && H() && S.story.vil.gen === H().gen ? S.story.vil : null;   // 換代以後前一代沒演完的不再演
const stvWait = () => { const s = stvMe(); return !!s && (!!s.op || !!s.bk) && !s.dq; };   // 鐵匠鋪上要不要掛「！」
const stvBack = i => i === 2 ? '鐵匠問你路上有沒有看到什麼，你說沒有。你們走了以後，他在爐子前站了很久。' : STORY.vil.ch[0].back;
let STV_Q = 0, STV_IDLE = 0;
// 畫面空著嗎（你自己點的只看有沒有別的整頁、問題）
const stvClear = () => !offline && !OFFP && !document.hidden && zgClear() && !document.getElementById('opCv') && !S.agOut && !ROADV && !CBS && !LFE && !GWIN && !(S.tut && S.tut.on && (S.tut.fk || S.tut.line)) && lifeOk(H());
const stvBusy = () => !stvClear() || !!V.look;   // 自己跳出來的：鏡頭停在別棟時也先等
const stvHr = () => { const hr = hourOf(); return hr >= 7 && hr < 21; };
// 一、換月：鐵匠鋪掛「！」，點了才演；演到選完（或跳過）委託才進委託板
function stvStart(s){ s.op = 1; ev('good', '故事', '鐵匠好像有事找你，點一下鐵匠鋪'); }
function stvOffer(){ const s = stvMe(); if (!s || !s.op) return null; s.op = 0; s.sn = 1; return stOffer('vil', 0); }
function stvTap(){ if (!stvWait()) return false; if (!stvHr()) { toast('鐵匠鋪關門了，早上 7 點再來找鐵匠'); return false; } if (S.agOut) { toast('鐵匠有事找你，等你回村子再說'); return false; } if (!stvClear()) { toast('先把眼前的事處理完，再來找鐵匠'); return false; } const s = stvMe();
  if (s.op) { V.pan = V.look = null; return STP.open('open', { pick:(k, i) => stvGive(stvOffer(), i), done:() => { if (s.op) stvGive(stvOffer(), 1); renderAll(); save(); } }); }   // 選了當場就排，最後幾秒關掉遊戲也算數
  const h = H(); if (['bed', 'gone', 'visit', 'mission', 'hunt'].includes(h.act) || heroHidden(h) || !inVil(h)) { toast(`鐵匠在等${h.name}，等他回來再一起去`); return false; }   /* 鐵匠頁照常打開 */ return stvEnd(); }
function stvGive(o, i){ if (!o) return; const n = `「${STORY.vil.n}・第 1 章：${STORY.vil.ch[0].n}」`;
  if (i === 0 && S.queue.length < Q_MAX) { ev('good', '故事', `鐵匠把${n}交給你，排進行程了`); mComp = null; enqueue(o); } else ev('good', '故事', i === 0 ? `排程滿了，鐵匠的${n}先放在委託板上` : `鐵匠的${n}在委託板上`); save(); }
// 二、打到一半：野豬窩。選了馬上記下來（跟平常的問題框同一套結果），再演他怎麼做
function stvNest(){ const s = stvMe(), h = H(); if (!s) return; if (!STV_Q && !s.dq && !S.agOut && !V.look && hourOf() >= 7 && !(wkOf() === 0 && hourOf() < 10)) STV_Q = performance.now();   /* 一下子等得到才站著等 */ if (s.dq ? !stvClear() : stvBusy() || !zgFree(31)) return; V.pan = V.look = null; const no = {}; [0, 1, 2].forEach(i => { const r = stRefuse(h, i); if (r) no[i] = r; }); if (Object.keys(no).length >= 3) delete no[1];
  let picked = 0; STP.open('nest', { no, pick:(k, i) => { picked = 1; stvPick(i, no); }, done:e => { STV_Q = 0; if (e && !picked) stvPick(stAuto(h, [0, 1, 2], no), no); renderAll(); save(); } }); }
function stvPick(i, no){ const c = STORY.vil.ch[0], q = { key:'story', text:c.q.t, opts:c.q.o, data:{ k:'vil', ch:0, si:0, idx:[0, 1, 2], no }, until:S.day + 2 }; if (S.q) QH.story(i, q.data); else { S.q = q; qCount(); answer(i); } stvFin(); save(); }
function stvFin(){ const s = stvMe(); if (s && s.dq && (s.cur || []).length) { s.dq = 0; stDone('vil', true); } }   // 委託早就打完了：選了當場收尾，後半段沒看完就關掉也不會再問一次
const stvPause = h => !!(STV_Q && performance.now() - STV_Q < 20000 && h && h.mission && h.mission.story && h.mission.story.k === 'vil');   // 輪到演、你正好開著別的：他最多站著等 20 秒
// 三、拿給鐵匠看
function stvEnd(){ const s = stvMe(), b = s && s.bk; if (!b) return false; V.pan = V.look = null; return STP.open('back', { i:b.i, day:b.d === dk() && !b.off && hourOf() >= 17, done:() => { s.bk = null; ev('good', '故事', stvBack(b.i)); renderAll(); save(); } }); }
function stvTick(){ if (!S || performance.now() < 6000) return; const h = H(), s = stvMe(); if (!s || STP.on) return; const m = h.mission; if (STV_Q && !s.dq && !(m && m.story && m.story.k === 'vil')) STV_Q = 0;
  if (!s.dq && !(s.bk && !s.bk.off)) return; if (stvBusy() || !zgFree(31) || (typeof abScene === 'function' && abScene(h))) { STV_IDLE = performance.now(); return; } if (performance.now() - STV_IDLE < 3000) return;
  if (s.dq) return stvNest();   // 離線時碰到的：回來先演野豬窩、讓你選；鐵匠那段再等你點「！」
  if (hourOf() >= 17 && hourOf() < 21 && inVil(h) && !h.leg && !V.exiting && !['bed', 'gone', 'visit', 'mission', 'hunt'].includes(h.act) && !heroHidden(h)) stvEnd(); }   // 你在線上：那天傍晚自己接著演
setInterval(() => { try { stvTick(); } catch (e) { console.error(e); } }, 1000);
// 待辦「○○有事要跟你說」：不用等，點了就演野豬窩那題
const stvDq = () => { const s = stvMe(); return !!s && !!s.dq; };
function stvAskNow(){ if (!stvDq()) return; if (S.agOut) return toast('等你回村子再說'); if (!stvClear()) return toast('先把眼前的事處理完'); stvNest(); }
// 鐵匠鋪屋頂上的「！」（map.js 畫鐵匠鋪那行叫）；待辦那條點了，鏡頭移到鐵匠鋪
function stvMark(ix, iy, w, now){ if (!stvWait() || !stvHr() || STP.on) return; const E = STP.emo('驚訝'); if (!E) return; const k = 2, x = Math.round(ix + w / 2 - E.w * k / 2), y = Math.round(iy - E.h * k - 2 - Math.abs(Math.sin(now / 320)) * 4); ctx.drawImage(E.cv, 0, 0, E.w, E.h, x, y, E.w * k, E.h * k); vilHits.push({ r:[x - 4, y - 4, E.w * k + 8, E.h * k + 12], k:'smith' }); }
function stvSee(){ if (!stvHr()) toast('鐵匠鋪關門了，早上 7 點再來找鐵匠'); const b = VSLOTS.find(x => x.k === 'smith'); if (b) { V.look = null; V.pan = b.x + b.w / 2; V.panT = performance.now() + 15000; V.drag = null; } }
