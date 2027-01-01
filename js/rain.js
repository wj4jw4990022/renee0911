// §I4-10-雨-1　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · rain.js：下雨時勇者和你自己也撐傘（方絢 12/26「勇者不撐傘？」）
//   村子裡：撐自己那把傘，用原本那隻手握著傘柄（跟村民同一套，feel9.js f9UmbAt）。野外：收起傘，戴上帽兜（只蓋頭和肩膀，衣服、武器看得到）。
//   村子裡兩隻手都要用的時候（釣魚、搬石頭、掃地、過招……）、騎馬、受傷走回來：也是帽兜。走出村口前停一下換。只管畫面，不改數值、不存檔
'use strict';
const RN = { h:{ u:0, c:0, m:'no' }, me:{ u:0, c:0, m:'no', at:-1e9 }, cur:null, on:0, mini:0, lt:0, hold:0, wait:0, busy:0, leaf:null, pts:[] };
const RN_ME = ['#2f8f8a', '#7fd6cc', '#1f625f'];   // 你那把：青綠色，跟村民、勇者的六種顏色都不一樣
const RN_V = { just:1, vain:4, big:0, lazy:3, timid:5, sunny:2 };   // 勇者照個性固定一把：正經藍、傲嬌紫、豪邁紅、懶散綠、膽小棕、開朗黃
const rnCol = h => S && h === S.hero ? F9_UC[RN_V[tnVoice(h)] ?? 1] : RN_ME;

// ---------- 現在該撐傘還是戴帽兜 ----------
//   umb 撐傘、cape 帽兜戴好、down 披著但帽子放下（店門口試戴帽子）、leaf 頂著葉子跑回家、no 都沒有
const RN_FREE = ['walk', 'date', 'chat', 'boss'], RN_ROOF = ['ytea', 'yspring', 'ystar'];   // 在那裡只是走走、站著聊天；在屋頂下或泡在水裡
const rnScn = () => LFE && LFE.k === 'dly' && LFE.it.T ? LFE.it.T.k : TS && String(TS.k).startsWith('dly_') ? String(TS.k).slice(4) : '';
const rnStorm = () => rnScn() === 'storm' ? LFE && LFE.k === 'dly' ? LFE.it.T : TS : null;
const rnHs = h => !!V.exiting && hsExitGoal(h)[0] === 'home';   // 要去住處門口上馬：帽兜先戴好，不開傘
function rnHero(h){ if (!h || offline || !f9Wet()) return 'no'; if (TRIP) return trVil(h) ? 'umb' : 'cape';   // 回老家、去大會：狀態上不在，畫面上還在走（trip.js）
  if (VRAID) return 'cape';   // 半夜闖村，衝出來打
  if (heroHidden(h) || rnStorm()) return 'no'; const vil = heroMap(h) === 'vil';   // 雷陣雨剛下那一刻：他沒準備，照原本演
  if (vil && V.inside || vil && vCarry()) return 'no'; if (RN.leaf === h) return 'leaf';
  if (!vil) return 'cape';   // 爬上爬下不換來換去，一直戴著
  if (LFE) return ['date', 'sendoff'].includes(rnScn()) || LFE.k === 'retire' ? 'umb' : 'cape';
  if (CH) return 'no'; if (hwOn(h) || h.horse && h.horse.out && !LZ_W) return 'cape';
  if (rnHs(h)) return 'cape'; if (V.exiting && !V.st && !V.pk && (V.t || 0) === 0 && V.x != null && hsExitGoal(h)[0] === 'gate' && Math.abs(V.x - VD.gate) < 24) return 'cape';
  if (arenaMode(h) || CKB.atBr() || CKB.atSw() || twAt(h) || typeof trkStay === 'function' && trkStay() /* §I2-3k */) return 'cape';
  const z = lzOn(h); if (z && !V.mv && !V.st && lzAt(h, z.k)) { if (RN_ROOF.includes(z.k)) return 'no'; if (z.k === 'shop') return 'down'; if (!RN_FREE.includes(z.k) && !LZ[z.k].g[1]) return 'cape'; }   // g[1]＝要進屋的，走到門口還是撐著
  return 'umb'; }
function rnMe(){ if (!S || offline || !f9Wet()) return 'no'; const o = S.agOut, P = o && agPos(); if (P) return P.w === 'in' ? 'no' : P.ride ? 'cape' : 'umb'; if (LFE) return RN.h.m === 'umb' ? 'umb' : RN.h.m === 'no' ? 'no' : 'cape';
  if (bsOn()) return BS.hs ? 'cape' : 'umb'; if (twAt(H())) return 'cape'; if (ME_F && !ME_F.out && ME_F.at) return ['cape', 'down', 'no'].includes(RN.h.m) && !V.inside ? RN.h.m : 'umb';   // 陪他做事：跟他一樣
  return 'umb'; }
// 換的順序：撐傘 → 先收傘（0.5 秒）→ 披上、拉起帽兜（0.9 秒）；反過來也是。剛走進畫面的早就穿好了
const RN_C = { cape:1, down:.6 };
function rnStep(p, m, dt, snap){ p.m = m; const u = m === 'umb' ? 1 : 0, c = RN_C[m] || 0; if (snap) { p.u = u; p.c = c; return; }
  if (u < p.u) p.u = Math.max(u, p.u - dt / 520); else if (c !== p.c) p.c += clamp(c - p.c, -dt / 900, dt / 900); else if (u > p.u) p.u = Math.min(u, p.u + dt / 520); }
function rnTick(){ const T = performance.now(), gap = T - RN.lt, h = S && H(); RN.lt = T; RN.wait = 0; if (!h || offline) { RN.leaf = null; RN.h.id = null; return; } const dt = S.paused ? 0 : Math.min(100, gap) * clamp(G_MUL, 1, 4);
  const st = rnStorm(); if (st && st.pre && st.pre.home) RN.leaf = h; else if (RN.leaf && (RN.leaf !== h || !f9Wet() || V.inside && heroMap(h) === 'vil' || h.act === 'bed' || heroHidden(h))) RN.leaf = null;   // 進了屋、雨停了才放下葉子
  const vil = heroMap(h) === 'vil', ins = vil && V.inside && !TRIP && !VRAID, snap = gap > 1500 || RN.h.id !== h.gen || !vil && RN.h.vil; RN.h.id = h.gen; RN.h.vil = vil; rnStep(RN.h, rnHero(h), dt, snap && !ins);
  if (ins) { RN.h.u = 0; RN.h.c = 0; }   // 走出門口才把傘打開
  rnStep(RN.me, rnMe(), dt, gap > 1500 || T - RN.me.at > 1500); RN.pts = RN.pts.filter(p => T - p.t < 90); }
{ const v0 = vilTick; vilTick = function(){ try { rnTick(); } catch (e) { if (!scnErr++) console.error(e); } return v0.apply(this, arguments); }; }
// 走出村口前（有馬的：在家門口上馬前）停下來換；時鐘幾乎停住（main.js slowMul 看 RN.wait），不耽誤出門。最多等 3 秒
function rnGate(dt){ if (!V.exiting) { RN.hold = 0; return false; } if (RN.h.m !== 'cape' || RN.h.c >= 1 || V.inside || V.pk || V.st || V.x == null || LFE || TS || S.paused || RN.hold > 3) return false; RN.hold += dt; RN.wait = 1; return true; }

// ---------- 帽兜：蓋在小人的頭和肩膀上（map.js kenGrid 最後叫） ----------
const RN_HOOD = [[2, 5, 10], [3, 4, 11], [4, 3, 12], [5, 3, 4], [5, 12, 12], [6, 3, 4], [6, 12, 12], [7, 3, 4], [7, 12, 12], [8, 3, 4], [8, 12, 12], [9, 4, 4], [9, 11, 11]];   // [列, 從, 到]
const RN_CAPE = [[10, 3, 5], [10, 10, 12], [11, 2, 4], [11, 11, 13]], RN_DOWN = [[8, 2, 3], [8, 12, 13], [9, 2, 4], [9, 11, 13]];
const rnSt = () => { const Q = RN.cur; return !Q || Q.c < .34 ? 0 : Q.c < .74 ? 1 : 2; }, rnSig = h => RN.cur && RN.cur.h === h && rnSt() ? '|rn' + rnSt() + RN.cur.col[0] : '';
function rnWear(G, h){ const st = rnSig(h) ? rnSt() : 0; if (!st) return; const OL = KEN_COL['#'], [C, L, D] = RN.cur.col, big = h.cls === 'warrior' && clwStage(h) > 1, my = new Set(); let br = 0; G.forEach(r => r.forEach((c, x) => { if (c) br = Math.max(br, x); }));
  if (st > 1) { const hair = new Set(G.slice(0, 5).flat()); for (let y = 10; y < 14; y++) for (const x of [0, 1, 14, 15]) if (G[y][x] !== OL && hair.has(G[y][x])) G[y][x] = null;   // 兩邊辮子的尾巴
    for (let y = 0; y < 10; y++) for (let x = 0; x < 16; x++) if (y < 4 || (x < 4 || x > 11) && (y < 7 || !big)) G[y][x] = null; G.ex = (G.ex || []).filter(e => e[3] || e[1] > 9); }   // 頭髮收進帽子裡，只露出瀏海
  const put = R => R.forEach(([y, a, b]) => { for (let x = a; x <= b; x++) { G[y][x] = x >= 11 || y === 11 ? D : x <= 4 && y < 9 || y === 2 && x < 8 || y === 10 && x < 5 ? L : C; my.add(x + ',' + y); } });
  put(big ? [[10, 4, 5], [10, 10, 11]] : RN_CAPE); put(st > 1 ? RN_HOOD : big ? [] : RN_DOWN); if (st > 1) for (let x = 5; x < 12; x++) G[4][x] = D;   // 帽緣裡面的影子
  G[10][7] = '#ffe07a'; G[10][8] = '#c98a1c';   // 扣子
  const ex = new Set((G.ex || []).map(e => e[0] + ',' + e[1]));
  my.forEach(k => { const [x, y] = k.split(',').map(Number); for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const X = x + a, Y = y + b; if (!clwNear(a, b) || X > br && y > 9) continue; if (X >= 0 && X < 16 && Y >= 0) { if (!G[Y][X]) G[Y][X] = OL; } else if (!ex.has(X + ',' + Y)) { ex.add(X + ',' + Y); (G.ex = G.ex || []).push([X, Y, OL]); } } });
  if (st > 1) { const at = new Set((G.ex || []).filter(e => e[2] !== OL).map(e => e[0] + ',' + e[1])), lone = (x, y) => { for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const c = G[y + b] && G[y + b][x + a]; if (clwNear(a, b) && (c && c !== OL || at.has((x + a) + ',' + (y + b)))) return false; } return true; };   // 頭髮收進去後剩下的黑框一起拿掉
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (G[y][x] === OL && lone(x, y)) G[y][x] = null; G.ex = (G.ex || []).filter(e => e[2] !== OL || !lone(e[0], e[1])); } }
{ const s0 = sprSig; sprSig = function(h){ return s0(h) + rnSig(h); }; }
{ const g0 = kenGrid; kenGrid = function(h){ const G = g0.apply(this, arguments); if (RN.cur) rnWear(G, h); return G; }; }

// ---------- 畫：傘、甩開的披肩、葉子 ----------
const rnCloth = (c, k) => akArt('rn_cl' + k + c[0], k ? 21 : 7, k ? 8 : 9, r => { if (k) { r(4, 0, 13, 1, c[1]); r(2, 1, 17, 2, c[0]); r(0, 3, 21, 3, c[0]); r(0, 6, 6, 1, c[2]); r(8, 6, 5, 1, c[2]); r(15, 6, 6, 1, c[2]); r(1, 7, 3, 1, c[2]); r(17, 7, 3, 1, c[2]); r(2, 2, 2, 3, c[1]); } else { r(2, 0, 3, 2, c[1]); r(1, 2, 5, 5, c[0]); r(0, 7, 7, 2, c[2]); r(1, 3, 1, 4, c[1]); r(4, 2, 1, 6, c[2]); } });
const rnLeaf = () => akArt('rn_leaf', 17, 5, r => { r(4, 0, 9, 1, '#8ad070'); r(1, 1, 15, 1, '#6abf5a'); r(0, 2, 17, 1, '#4a9a4a'); r(2, 3, 13, 1, '#4a9a4a'); r(6, 4, 5, 1, '#3a7a3a'); r(8, 0, 1, 4, '#3a7a3a'); });
// 傘拿哪一邊：平常拿臉朝的那邊；旁邊有人（你、伴侶、來說話的村民）就換到外側，兩把傘才不會疊在一起
//   一隻手正牽著人、拿著東西、拄拐杖、提燈：傘拿另一隻手
function rnSide(left){ const Q = RN.cur, s = left ? -1 : 1, q = Q.q, own = Q.h === S.hero, hd = q ? ['R', 'L'].filter(k => q[k] && (q.hold || String(q[k]).startsWith('hold'))) : []; if (hd.length === 1) return hd[0] === 'R' ? -1 : 1; if (own && (RN.busy || Q.h.aid === 1 || patrolOn(Q.h))) return -s;
  let L = 0, R = 0; RN.pts.forEach(p => { if (p.o === Q.h || p.v && Q.mv || Math.abs(p.y - Q.y) > 10) return; const d = p.x - Q.x; if (Math.abs(d) < (p.v ? 22 : 32)) { if (d < 0) L = 1; else R = 1; } }); return L !== R ? L ? 1 : -1 : s; }
const rnHand = (h, F, B) => { const Q = RN.cur; if (!Q || Q.h !== h || Q.u <= 0) return [F, B]; return (rnSide(!!FL.lf) < 0) === !!FL.lf ? [0, B || F] : [F || B, 0]; };   // 拿傘的手不放開，揮手換另一隻（feel.js 叫）
// map.js drawSprite 畫小人的前（k＝0）後（k＝1）叫；格子跟小人一樣大，傘柄和手才對得準
function rnDraw(c, h, k, sx, sy, p, left, mv, now, x, y){ const Q = RN.cur; if (!Q || Q.h !== h) return; const s = left ? -1 : 1, g = Q.c, up = mv && Math.floor(now / 140) % 2 ? 1 : 0; if (k && Q.u > 0) { RN.pts = RN.pts.filter(q => q.o !== h); RN.pts.push({ o:h, x, y, mv, t:performance.now() }); }
  c.save(); c.setTransform(p, 0, 0, p, sx, sy); c.imageSmoothingEnabled = false; const q = (a, b, w, e, col) => { c.fillStyle = col; c.fillRect(a, b, w, e); };
  if (!k) { if (g > .16 && g < .34) { const m = rnCloth(Q.col, 1), u = (g - .16) / .18; c.drawImage(m, -Math.round(m.width / 2), -13 - Math.round(Math.sin(u * 3.14) * 6)); } }   // 往背後一甩，披上肩
  else { if (Q.u > 0) { const d = rnSide(left); if (c === ctx && SCE.pp.length < 60) SCE.pp.push([x + d * 5, y - 18]); f9UmbAt(h, 0, 0, now, Q.u, Q.col, mv, d < 0, 1, c); }
    if (g > 0 && g <= .16) { const m = rnCloth(Q.col, 0); c.globalAlpha *= Math.min(1, g / .06); c.drawImage(m, Math.round(s * 8 - m.width / 2), -7); q(s > 0 ? 6 : -8, -6, 2, 2, flSkin(h)); }   // 從背包拿出來
    if (Q.leaf) { const m = rnLeaf(); c.drawImage(m, Math.round(s * 1 - m.width / 2), -20 - up); q(s > 0 ? 7 : -9, -13 - up, 2, 2, flSkin(h)); }
    if (g >= .74 && Q.m === 'cape') [-1, 1].forEach((d, i) => { const w = ((now + i * 470) % 940) / 940; if (w < .7) q(d * 7 - (d < 0 ? 0 : 1), -7 + Math.round(w * w * 12), 1, 2, '#cfe8fb'); }); }   // 雨水從披肩兩邊滴下來
  c.restore(); }
// 只有大地圖上的他和你（和左上跟著走的小格）會撐；屋裡、選單、大頭貼照舊
{ const d0 = drawSprite; drawSprite = function(c, h, x, y, lying, now, opt){ if (!(RN.on && c === ctx || RN.mini && c !== ctx) || RN.cur || !S) return d0.apply(this, arguments); const he = h === S.hero, p = he ? RN.h : h === bossP() ? RN.me : null; if (!p) return d0.apply(this, arguments);
    if (!he) p.at = performance.now(); if (p.u <= 0 && p.c <= 0 && p.m !== 'leaf') return d0.apply(this, arguments);
    const leaf = p.m === 'leaf', hand = !(opt && (opt.armF || opt.armB || opt.crouch || opt.atkT != null)) && !lying && !(he && (h.fighting || h.act === 'hunt' && h.target)) && !FL_ARQ.get(h);
    RN.cur = { h, m:p.m, u:lying ? 0 : p.u, c:p.c, leaf:leaf && !lying, col:rnCol(h), x, y, mv:!!(opt && opt.moving), q:c === ctx ? Object.assign({}, FL_ARQ.get(h)) : null }; const l = opt ? !!opt.left : !!FL.hlf, g = p.c;
    if (c === ctx && hand) { if (leaf) flArm(h, l ? -1 : 1, 'up'); else if (g > 0 && g <= .16) flArm(h, l ? -1 : 1, 'out'); else if (g > .16 && g < .34) [1, -1].forEach(d => flArm(h, d, 'diag')); else if (g >= .34 && g < .56 && RN_C[p.m] !== .6) [1, -1].forEach(d => flArm(h, d, 'chest')); else if (g > .62 && g < .92) [1, -1].forEach(d => flArm(h, d, 'cheek')); }
    try { return d0.apply(this, arguments); } finally { RN.cur = null; } }; }
const rnUp = () => RN.h.u > .5 || RN.h.m === 'leaf' ? 10 : 0;   // 他說的話抬到傘上面
{ const m0 = drawMap; drawMap = function(){ RN.on = 1; try { return m0.apply(this, arguments); } finally { RN.on = 0; } }; }
{ const p0 = drawPip; drawPip = function(){ const o = RN.on; RN.on = 0; try { return p0.apply(this, arguments); } finally { RN.on = o; } }; }   // 屋裡（整個畫面換成房間）不撐傘、不戴帽兜
{ const mini = f => function(){ RN.mini = 1; try { return f.apply(this, arguments); } finally { RN.mini = 0; } }; agcVil = mini(agcVil); agcMe = mini(agcMe); }
// 村民站在他旁邊說話時，兩個人的傘都拿到外側（他只是走過去就不換）
{ const v0 = f9VilUmb; f9VilUmb = function(n, x, y, now, mv, left){ const p = !mv && RN.pts.find(q => !q.v && !q.mv && Math.abs(q.y - y) < 10 && Math.abs(q.x - x) < 30), u = v0(n, x, y, now, mv, p ? p.x > x : left);
    RN.pts = RN.pts.filter(q => q.o !== n); if (u > .5 && !mv) RN.pts.push({ o:n, v:1, x, y, t:performance.now() }); return u; }; }
// 另外畫在他和你頭上的表情（約會的愛心、走到噴水池休息……）：抬到傘上面
{ const e0 = emoAt; emoAt = function(k, x, y, ...a){ if (RN.on) { const p = RN.pts.find(q => !q.v && Math.abs(q.x - x) <= 3 && y - q.y <= -16 && y - q.y >= -28); if (p) y -= 10; } return e0.call(this, k, x, y, ...a); }; }
