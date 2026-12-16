// 勇者經紀人 · office5.js：v22.16 事務所五間（開發者 12/15「關於事務所建築的討論」，草圖 docs/草圖/事務所建築/草圖_事務所五間和診所捐錢.png「可以，照這樣做」）
//   留五間：情報站、徒弟的房間、交誼廳（廚房併進來當吧台）、招待所、後院訓練場；醫務室拿掉，改成捐錢給村裡的診所
//   設施頁的剖面圖改用畫的（會動）：名牌縮小貼在房間左上角、不蓋住擺設；每升一級房間裡多一樣東西；誰在哪間看當下的狀態
'use strict';
// ================= 畫：單位＝遊戲像素 =================
const OF5_O = '#3f2631';
let OFX = null;   // 現在畫的 canvas
const oR = (x, y, w, h, c) => { OFX.fillStyle = c; OFX.fillRect(Math.round(x), Math.round(y), w, h); };
const oBox = (x, y, w, h, c) => { oR(x, y, w, h, OF5_O); oR(x + 1, y + 1, w - 2, h - 2, c); };
const OF5_ME = { hair:'#3f2631', shirt:'#c9783a', pants:'#5a3a2a' };
const OF5_PUP = { hair:'#7a4a34', shirt:'#d65a5a', pants:'#4a3a5a', small:1 };
const of5Hero = () => { const h = H(); return { hair:(h && h.hairC) || '#e0a040', shirt:'#4a8a5a', pants:'#4a3a5a' }; };
// 小人：x＝中心、y＝腳底；o.arm：'up' 舉手（揮劍）、'fwd' 往前伸、'cup' 舉杯；o.sit 坐著；o.lie 躺著
function oGuy(x, y, o = {}) {
  const hair = o.hair || '#6b3e26', sh = o.shirt || '#5ca0e8', pa = o.pants || '#4a3a5a', sk = o.skin || '#ffd6aa', sm = o.small;
  if (o.lie) { oBox(x - 8, y - 5, 16, 5, sh); oBox(x + 6, y - 7, 6, 6, sk); oR(x + 6, y - 7, 6, 2, OF5_O); oR(x + 7, y - 6, 4, 1, hair); return; }
  const W = sm ? 6 : 8, hh = sm ? 6 : 7, bx = Math.round(x - W / 2), legH = o.sit ? 2 : (sm ? 3 : 4), bodyH = sm ? 5 : 6;
  const by = y - legH - bodyH + (o.bob || 0), hy = by - hh + 1;
  if (o.sit) { oR(bx, y - 2, W + 3, 2, OF5_O); oR(bx + 1, y - 2, W + 1, 1, pa); }
  else { const st = o.step || 0; oR(bx + 1, y - legH + (st > 0 ? -1 : 0), 3, legH, OF5_O); oR(bx + W - 4, y - legH + (st < 0 ? -1 : 0), 3, legH, OF5_O); oR(bx + 2, y - legH, 1, legH - 1, pa); oR(bx + W - 3, y - legH, 1, legH - 1, pa); }
  oBox(bx, by, W, bodyH + 1, sh);
  const ar = o.dir === 'l' ? bx - 1 : bx + W - 1, sg = o.dir === 'l' ? -1 : 1;
  if (o.arm === 'up') { oR(ar, by - 4, 2, 6, OF5_O); oR(ar + (sg > 0 ? 1 : 0), by - 3, 1, 4, sk); }
  if (o.arm === 'fwd') { oR(sg > 0 ? ar : ar - 3, by + 2, 5, 2, OF5_O); }
  if (o.arm === 'cup') { oR(sg > 0 ? ar : ar - 3, by + 1, 4, 2, OF5_O); oBox(sg > 0 ? ar + 2 : ar - 4, by - 3, 4, 5, '#f2c14e'); }
  if (o.wpn) { const sx = o.arm === 'up' ? ar + sg * 2 : ar + sg * 3, sy = o.arm === 'up' ? by - 12 : by - 2;
    if (o.wpn === 'bow') { oR(sx, sy, 1, 10, OF5_O); oR(sx + sg, sy + 1, 1, 8, '#b07848'); }
    else if (o.wpn === 'staff') { oR(sx, sy - 2, 2, 14, OF5_O); oR(sx, sy - 4, 3, 3, '#8ad0ff'); }
    else { oR(sx, sy, 2, 9, OF5_O); oR(sx + (sg > 0 ? 1 : 0), sy + 1, 1, 6, '#d4dce6'); } }
  oBox(bx, hy, W, hh, sk);
  oR(bx, hy, W, 3, OF5_O); oR(bx + 1, hy + 1, W - 2, 2, hair);
  if (o.hood) { oR(bx - 1, hy - 1, W + 2, hh, OF5_O); oR(bx, hy, W, hh - 2, o.hood); oR(bx + 2, hy + 3, W - 4, 2, '#222'); }
  else if (o.dir === 'l') oR(bx + 1, hy + 4, 1, 1, OF5_O); else if (o.dir === 'r') oR(bx + W - 2, hy + 4, 1, 1, OF5_O); else { oR(bx + 2, hy + 4, 1, 1, OF5_O); oR(bx + W - 3, hy + 4, 1, 1, OF5_O); }
  if (o.hat) { oR(bx - 1, hy - 2, W + 2, 3, OF5_O); oR(bx, hy - 1, W, 1, o.hat); }
  if (o.zz) { OFX.fillStyle = OF5_O; OFX.font = 'bold 5px ' + of5Font(); OFX.fillText('z', x + 5, hy - 2 - o.zz); }
}
let OF5_FONT = '';
const of5Font = () => OF5_FONT || (OF5_FONT = getComputedStyle(document.body).fontFamily || 'sans-serif');
const oWin = (x, y, w, h, night) => { oBox(x, y, w, h, night ? '#2a3550' : '#9fd0ff'); oR(x + Math.floor(w / 2), y, 1, h, OF5_O); oR(x, y + Math.floor(h / 2), w, 1, OF5_O); if (night) oR(x + 2, y + 2, 2, 2, '#fff6c0'); };
const oMug = (x, y) => { oBox(x, y, 4, 5, '#f2c14e'); oR(x + 1, y + 1, 2, 1, '#fff'); oR(x + 4, y + 1, 1, 3, OF5_O); };
function oRoom(x, y, w, h, wall, floor, trim) { oR(x, y, w, h, wall); oR(x, y + h - 8, w, 8, floor || '#a86a3c'); oR(x, y + h - 8, w, 1, OF5_O);
  for (let i = x + 3; i < x + w; i += 10) oR(i, y + h - 5, 6, 1, 'rgba(0,0,0,.18)'); if (trim) oR(x, y + h - 11, w, 3, trim); }
const oNight = () => { const t = hourOf(); return t >= 19 || t < 6.5 || t >= 24; };
const oFlags = (x, y, w) => { for (let i = 0; i < w - 6; i += 8) { OFX.fillStyle = ['#f49696', '#f2c14e', '#6fcf97', '#5ca0e8'][(i / 8) % 4]; OFX.beginPath(); OFX.moveTo(x + i, y); OFX.lineTo(x + i + 6, y); OFX.lineTo(x + i + 3, y + 5); OFX.fill(); } oR(x, y - 1, w - 4, 1, OF5_O); };

// ---------- 現在誰在哪（照遊戲狀態） ----------
function of5Who(){ const h = H(), t = hourOf(), W = {}, z = h && typeof lzOn === 'function' ? lzOn(h) : null, lv = k => facLv(k);
  const atBar = z && z.k === 'boss' && (z.dk || 'drink') === 'drink' && lv('lounge') >= 1;   // 跟你約了喝一杯：在交誼廳吧台
  W.hero = atBar ? 'bar' : z && z.k === 'sofa' ? 'sofa' : z && z.k === 'ytrain' ? 'yard' : z && z.k === 'lchat' ? 'cards' : '';
  W.me = atBar ? 'bar' : S.agOut || (typeof meAway === 'function' && meAway()) ? '' : 'desk';   // 12/16：陪完走回來的路上還不在桌前
  W.friends = z && z.k === 'lchat' ? (z.id2 ? 2 : 1) : 0;
  W.spar = z && z.k === 'ytrain' && z.vs2;
  W.pupil = S.pupil && S.pupil.id && lv('dorm') ? (lv('gym') >= 3 && W.hero === 'yard' ? 'yard' : 'room') : '';
  W.guest = S.gStay && S.gStay.until >= dk() ? S.gStay : null;
  W.eye = lv('intel') >= 2 && S.eyeAt === dk();
  return W; }
// ---------- 各間（lv 0～5）；n＝時間（毫秒）做動畫 ----------
function of5Intel(x, y, w, h, lv, W, n) { oRoom(x, y, w, h, '#f5e3c0', '#a86a3c', '#c99a6a'); oWin(x + 6, y + 14, 14, 12, oNight());
  if (lv >= 1) { oBox(x + 4, y + 26, 18, 4, '#b07848');   // 鴿子：有時飛出去
    const fly = (n / 4000) % 1, out = fly > .7; if (!out) { const fl = Math.floor(n / 180) % 2; oR(x + 9, y + 21, 7, 5, OF5_O); oR(x + 10, y + 22, 5, 3, '#f5f8fc'); oR(x + 15, y + 22, 1, 1, '#f2b14e'); if (fly > .55) oR(x + 8 + fl, y + 19 - fl, 4, 2, '#d4dce6'); }
    oBox(x + 26, y + 10, 28, 18, '#c99a6a'); [[29, 13], [37, 12], [45, 15], [31, 20], [41, 21]].forEach(([a, b], i) => { oR(x + a, y + b, 7, 5, i === 1 ? '#fff6c0' : '#fff'); oR(x + a + 3, y + b, 1, 1, '#de4646'); }); }
  if (lv >= 3) { oBox(x + 88, y + h - 20, 22, 6, '#e8d4a8'); const wv = Math.floor(n / 500) % 2; oR(x + 92, y + h - 26, 1, 6, OF5_O); oR(x + 93, y + h - 26, 3 + wv, 2, '#de4646'); oR(x + 102, y + h - 25, 1, 5, OF5_O); oR(x + 103, y + h - 25, 3 + (1 - wv), 2, '#4a6ad0'); oR(x + 90, y + h - 14, 2, 6, OF5_O); oR(x + 106, y + h - 14, 2, 6, OF5_O); }
  if (lv >= 4) { oBox(x + 60, y + 6, 26, 16, '#c99a6a'); [[63, 8], [75, 9], [68, 15], [80, 15]].forEach(([a, b]) => oR(x + a, y + b, 4, 3, '#fff')); oR(x + 65, y + 10, 12, 1, '#de4646'); oR(x + 70, y + 12, 1, 4, '#de4646'); oR(x + 76, y + 12, 6, 1, '#de4646'); }
  if (lv >= 5) { oBox(x + w - 18, y + h - 38, 14, 30, '#5a6a8a'); for (let i = 0; i < 5; i++) { oR(x + w - 16, y + h - 36 + i * 6, 10, 5, '#7a8aaa'); oR(x + w - 14, y + h - 35 + i * 6, 6, 2, ['#f2c14e', '#6fcf97', '#f49696', '#5ca0e8', '#fff'][i]); } }
  oBox(x + 58, y + h - 17, 26, 9, '#b07848');
  if (W.me === 'desk' && hourOf() >= 7 && hourOf() < 23) { const pg = Math.floor(n / 900) % 2; oR(x + 60 + pg * 2, y + h - 19, 6, 2, '#fff'); oGuy(x + 70, y + h - 9, Object.assign({ sit:1, arm:'fwd' }, OF5_ME)); }
  if (W.eye) oGuy(x + 50, y + h - 8, { hair:'#a0a0a0', shirt:'#8a9a4a', dir:'r', arm:Math.floor(n / 400) % 2 ? 'fwd' : '' });
}
function of5Dorm(x, y, w, h, lv, W, n, lock) { oRoom(x, y, w, h, lock ? '#4a3026' : '#9a6a4a', '#7a4a34'); oWin(x + w - 22, y + 10, 14, 12, true);
  if (lock || !lv) return;
  oBox(x + 6, y + h - 16, 30, 8, '#d65a5a'); oR(x + 7, y + h - 15, 8, 4, '#fff'); oBox(x + 4, y + h - 20, 3, 12, '#784e2c');
  oBox(x + 42, y + h - 18, 18, 3, '#b07848'); oR(x + 44, y + h - 15, 2, 7, OF5_O); oR(x + 56, y + h - 15, 2, 7, OF5_O); oR(x + 47, y + h - 21, 6, 3, '#fff6c0');
  if (lv >= 2) { oBox(x + 64, y + h - 34, 12, 3, '#784e2c'); oR(x + 65, y + h - 31, 2, 23, OF5_O); oR(x + 73, y + h - 31, 2, 23, OF5_O); oR(x + 68, y + h - 40, 2, 30, OF5_O); oR(x + 68, y + h - 39, 1, 26, '#d4dce6'); oR(x + 71, y + h - 36, 2, 26, OF5_O); oR(x + 71, y + h - 35, 1, 24, '#b07848'); }
  if (lv >= 3) { oBox(x + w - 24, y + 24, 18, 3, '#c99a6a'); oR(x + w - 16, y + h - 20, 3, 12, OF5_O); oR(x + w - 19, y + h - 17, 9, 2, OF5_O); oR(x + w - 15, y + h - 19, 1, 10, '#b07848'); }
  if (W.pupil === 'room') { if (oNight() && hourOf() >= 23) oGuy(x + 20, y + h - 12, Object.assign({ lie:1 }, OF5_PUP)); else if (lv >= 3 && hourOf() < 10) oGuy(x + w - 26, y + h - 8, Object.assign({ dir:'r', arm:Math.floor(n / 350) % 2 ? 'up' : 'fwd', wpn:'sword' }, OF5_PUP)); else oGuy(x + 50, y + h - 9, Object.assign({ sit:1, dir:'l', bob:Math.floor(n / 1200) % 2 }, OF5_PUP)); }
}
function of5Lounge(x, y, w, h, lv, W, n) { oRoom(x, y, w, h, '#c97a45', '#7a4a34', '#9a5a34'); for (let i = x + 4; i < x + w; i += 14) oR(i, y + 4, 2, 2, '#e8a060');
  if (!lv) return;
  oR(x + 4, y + 8, 30, 2, OF5_O); [6, 12, 18, 24].forEach(a => { oR(x + a, y + 10, 3, 6, '#a8d0e0'); oR(x + a, y + 14, 3, 2, '#c9783a'); });
  oBox(x + 4, y + h - 18, 40, 10, '#8a5434'); oR(x + 4, y + h - 18, 40, 2, '#b07848');
  const ck = Math.floor(n / 1500) % 3 === 0;   // 乾杯
  if (W.me === 'bar') oGuy(x + 14, y + h - 18, Object.assign({ dir:'r', arm:ck ? 'cup' : '' }, OF5_ME)); else oMug(x + 19, y + h - 23);
  if (W.hero === 'bar') oGuy(x + 30, y + h - 18, Object.assign({ dir:'l', arm:ck ? 'cup' : '' }, of5Hero())); else oMug(x + 25, y + h - 23);
  if (lv >= 2) { oBox(x + 52, y + h - 15, 24, 4, '#4a8a5a'); oR(x + 55, y + h - 11, 2, 3, OF5_O); oR(x + 71, y + h - 11, 2, 3, OF5_O);
    const cd = Math.floor(n / 700) % 4; oR(x + 58 + cd, y + h - 16, 4, 2, '#fff'); oR(x + 66, y + h - 16, 4, 2, '#fff');
    if (W.friends) { oGuy(x + 50, y + h - 8, { hair:'#d0d0d0', shirt:'#7a6ad0', dir:'r', sit:1 }); if (W.hero === 'cards') oGuy(x + 64, y + h - 8, Object.assign({ sit:1, arm:Math.floor(n / 700) % 2 ? 'fwd' : '' }, of5Hero())); if (W.friends >= 2) oGuy(x + 80, y + h - 8, { hair:'#c03030', shirt:'#d0a040', dir:'l', sit:1 }); } }
  if (lv >= 3) { oBox(x + 84, y + h - 20, 16, 12, '#5a5a6a'); oR(x + 86, y + h - 22, 12, 2, OF5_O); oBox(x + 88, y + h - 27, 8, 5, '#3a3a4a');
    for (let i = 0; i < 3; i++) { const q = (n / 1400 + i / 3) % 1; oR(x + 90 + Math.sin(q * 6) * 2, y + h - 30 - q * 10, 2, 2, `rgba(240,240,240,${.8 - q * .8})`); }
    oR(x + 87, y + h - 11, 10, 2, Math.floor(n / 200) % 2 ? '#f28c28' : '#f2b040'); }
  if (lv >= 4) { oBox(x + w - 26, y + h - 26, 22, 18, '#9a8a7a'); oR(x + w - 22, y + h - 18, 14, 9, '#2a1a1a'); const fl = Math.floor(n / 160) % 3; oR(x + w - 20, y + h - 15 + (fl === 1 ? -1 : 0), 10, 6 - (fl === 1 ? -1 : 0), '#f2a030'); oR(x + w - 18 + fl, y + h - 13, 6 - fl, 4, '#ffe080');
    oBox(x + 104, y + h - 14, 20, 6, '#b04040'); oR(x + 104, y + h - 18, 3, 6, OF5_O); }
  if (W.hero === 'sofa') oGuy(x + (lv >= 4 ? 114 : 66), y + h - 9, Object.assign({ lie:1, zz:Math.floor(n / 500) % 3 }, of5Hero()));
  if (lv >= 5) oFlags(x + 4, y + 3, w - 4);
}
function of5Guest(x, y, w, h, lv, W, n, lock) { oRoom(x, y, w, h, lock ? '#3a2a2a' : (lv >= 3 ? '#8a5a6a' : '#7a5a4a'), lv >= 3 ? '#6a2a3a' : '#5a3a2a'); oWin(x + 8, y + 10, 14, 12, true);
  if (lock || !lv) return;
  const bed = (bx, c) => { oBox(bx, y + h - 15, 26, 7, c); oR(bx + 1, y + h - 14, 7, 3, '#fff'); oBox(bx + 24, y + h - 20, 3, 12, '#784e2c'); };
  bed(x + 26, '#5ca0e8'); if (lv >= 2) bed(x + 58, '#6fcf97');
  if (lv >= 3) { oR(x + 24, y + h - 30, 32, 2, '#c03050'); oR(x + 24, y + h - 30, 2, 16, '#c03050'); oBox(x + 4, y + h - 9, w - 8, 2, '#d0a040'); }
  if (lv >= 4) { oBox(x + w - 20, y + h - 20, 10, 12, '#b07848'); OFX.fillStyle = OF5_O; OFX.beginPath(); OFX.arc(x + w - 15, y + h - 24, 5, 0, 7); OFX.fill(); OFX.fillStyle = '#5ca0e8'; OFX.beginPath(); OFX.arc(x + w - 15, y + h - 24, 4, 0, 7); OFX.fill(); oR(x + w - 18 + Math.floor(n / 600) % 4, y + h - 25, 3, 2, '#6fcf97'); }
  if (lv >= 5) { oR(x + 50, y, 1, 6, OF5_O); oBox(x + 44, y + 6, 13, 4, '#f2c14e'); const tw = Math.floor(n / 300) % 2; oR(x + 45, y + 10, 2, 2 + tw, '#fff6c0'); oR(x + 54, y + 10, 2, 3 - tw, '#fff6c0'); }
  const g = W.guest; if (g) { const sl = oNight() && hourOf() >= 22; if (sl) oGuy(x + 38, y + h - 15, { lie:1, hair:'#2a2a2a', shirt:g.myst ? '#4a2a6a' : '#3a3a5a' });
    else if (g.myst) oGuy(x + w - 34, y + h - 8, { hood:'#4a2a6a', shirt:'#4a2a6a', bob:Math.floor(n / 800) % 2 });
    else oGuy(x + 18, y + h - 8, { hair:'#2a2a2a', shirt:g.rich ? '#8a2a4a' : '#3a3a5a', hat:g.rich ? '#f2c14e' : '#3a3a5a', dir:'r', step:Math.floor(n / 600) % 2 ? 1 : -1 }); }
}
function of5Yard(x, y, w, h, lv, W, n) { oR(x, y, w, h, oNight() ? '#2a3550' : '#bfe4f4'); oR(x, y + h - 12, w, 12, '#7ac060'); oR(x, y + h - 12, w, 1, '#4a8a3a');
  for (let i = x + 2; i < x + w; i += 6) { oR(i, y + h - 20, 2, 9, OF5_O); oR(i, y + h - 20, 1, 8, '#d8b080'); } oR(x, y + h - 17, w, 1, OF5_O);
  if (!lv) { OFX.fillStyle = 'rgba(63,38,49,.55)'; OFX.font = '7px ' + of5Font(); OFX.textAlign = 'center'; OFX.fillText('空地', x + w / 2, y + h / 2); OFX.textAlign = 'left'; return; }
  const sw = Math.floor(n / 320) % 2;   // 揮一下
  oBox(x + 10 + (W.hero === 'yard' && sw ? 1 : 0), y + h - 30, 5, 22, '#b07848'); oR(x + 7, y + h - 26, 11, 2, OF5_O);
  if (lv >= 2) { const sb = W.hero === 'yard' ? Math.sin(n / 300) * 1.5 : 0; oR(x + 40, y + h - 38, 1, 4, OF5_O); oBox(x + 37 + sb, y + h - 34, 8, 14, '#c9a060'); oR(x + 40, y + h - 20, 1, 6, OF5_O);
    [[7, OF5_O], [6, '#fff'], [4, '#de4646'], [2, '#fff']].forEach(([r, c]) => { OFX.fillStyle = c; OFX.beginPath(); OFX.arc(x + 58, y + h - 26, r, 0, 7); OFX.fill(); }); oR(x + 57, y + h - 19, 2, 8, OF5_O); }
  if (lv >= 4) { oR(x + w - 22, y + h - 20, 18, 2, OF5_O); oBox(x + w - 24, y + h - 24, 5, 8, '#5a5a6a'); oBox(x + w - 9, y + h - 24, 5, 8, '#5a5a6a'); oR(x + w - 20, y + h - 18, 2, 6, OF5_O); oR(x + w - 10, y + h - 18, 2, 6, OF5_O); }
  if (lv >= 5) { oFlags(x, y + 4, w); oBox(x + w - 34, y + h - 50, 30, 6, '#b07848'); oR(x + w - 32, y + h - 44, 2, 24, OF5_O); oR(x + w - 8, y + h - 44, 2, 24, OF5_O); }
  if (W.hero === 'yard') { const h0 = H(), wp = h0 && h0.cls === 'archer' ? 'bow' : h0 && h0.cls === 'mage' ? 'staff' : 'sword'; oGuy(x + 24, y + h - 6, Object.assign({ dir:'l', arm:sw ? 'up' : 'fwd', wpn:wp }, of5Hero()));
    if (W.spar) oGuy(x + 72, y + h - 6, { hair:'#c03030', shirt:'#7a6ad0', dir:'l', arm:sw ? 'fwd' : 'up', wpn:'sword' }); }
  if (W.pupil === 'yard') oGuy(x + 84, y + h - 6, Object.assign({ dir:'l', arm:Math.floor(n / 420) % 2 ? 'up' : 'fwd', wpn:'sword' }, OF5_PUP));
}
// 施工中：鷹架＋工人敲
function of5Build(x, y, w, h, n) { oR(x, y, w, h, 'rgba(60,40,30,.35)'); for (let i = x + 6; i < x + w; i += 18) oR(i, y + 4, 2, h - 8, '#b07848'); oR(x + 4, y + h / 2, w - 8, 2, '#b07848');
  const k = Math.floor(n / 250) % 2; oGuy(x + w / 2, y + h - 8, { hair:'#7a4a34', shirt:'#e09a50', hat:'#f2c14e', dir:'r', arm:k ? 'up' : 'fwd' }); if (k) oR(x + w / 2 + 6, y + h - 22, 3, 3, '#5a5a6a'); }
const of5Lock = (x, y, w, h) => { oR(x, y, w, h, 'rgba(20,10,10,.45)'); const cx = x + w / 2 - 5, cy = y + h / 2 - 2; oR(cx + 2, cy - 5, 6, 2, OF5_O); oR(cx + 1, cy - 4, 2, 5, OF5_O); oR(cx + 7, cy - 4, 2, 5, OF5_O); oBox(cx, cy, 10, 9, '#f2c14e'); oR(cx + 4, cy + 3, 2, 3, OF5_O); };
function of5Plate(x, y, t, lv, mx, sub) { OFX.font = 'bold 7px ' + of5Font(); const tw0 = Math.ceil(OFX.measureText(t).width), sw = sub ? Math.ceil(OFX.measureText(sub).width) + 4 : 0, tw = tw0 + (mx && !sub ? mx * 4 + 4 : 0) + sw + 6;
  oBox(x, y, tw, 10, '#fff8e6'); OFX.fillStyle = OF5_O; OFX.textBaseline = 'middle'; OFX.fillText(t, x + 3, y + 5.5);
  if (sub) { OFX.fillStyle = '#8a5a3c'; OFX.fillText(sub, x + 7 + tw0, y + 5.5); }
  else if (mx) for (let i = 0; i < mx; i++) { const cx = x + tw - 3 - (mx - i) * 4; oR(cx, y + 3, 3, 4, OF5_O); oR(cx + 1, y + 4, 1, 2, i < lv ? '#f2c14e' : '#fff'); } }
// ---------- 整棟（版面：房子 262 寬、後院 100 寬） ----------
const OF5_W = 380, OF5_H = 198, OF5_HW = 262, OF5_IW = 150, OF5_LW = 140, OF5_RH = 58;
const OF5_RECT = () => { const ox = 8, oy = 6, IW = OF5_IW, DW = OF5_HW - 10 - IW, LW = OF5_LW, GW = OF5_HW - 10 - LW;
  return { intel:[ox + 4, oy + 64, IW, OF5_RH], dorm:[ox + 6 + IW, oy + 64, DW, OF5_RH], lounge:[ox + 4, oy + 125, LW, OF5_RH], guest:[ox + 6 + LW, oy + 125, GW, OF5_RH], gym:[ox + OF5_HW + 2, oy + 61, 100, 124] }; };
function of5House(n){ const ox = 8, oy = 6, W = OF5_HW, RT = OF5_RECT(), Wh = of5Who();
  oR(0, 0, OF5_W, OF5_H, oNight() ? '#1e2840' : '#e8f2f8');
  for (let i = 0; i < 44; i++) { const a = 44 - i; oR(ox - 6 + a, oy + 14 + i, W + 12 - a * 2, 1, i % 6 === 0 ? '#a83838' : '#d04848'); }
  oR(ox - 8, oy + 58, W + 16, 3, OF5_O); oR(ox - 6, oy + 59, W + 12, 1, '#784e2c');
  oBox(ox + W - 56, oy, 12, 26, '#8a9ab0'); oR(ox + W - 57, oy, 14, 3, OF5_O);
  if (facLv('lounge') >= 3 && ((hourOf() >= 11 && hourOf() < 13) || (hourOf() >= 17 && hourOf() < 21))) for (let i = 0; i < 3; i++) { const q = (n / 1600 + i / 3) % 1; oR(ox + W - 52 + Math.sin(q * 6) * 2, oy - 3 - q * 14, 3, 3, `rgba(220,220,220,${.6 - q * .6})`); }
  const sg = `${agName()}事務所・第 ${rankOf() + 1} 級`; OFX.font = 'bold 8px ' + of5Font(); const sw = Math.ceil(OFX.measureText(sg).width) + 14;
  oBox(ox + W / 2 - sw / 2, oy + 44, sw, 12, '#f2c14e'); OFX.fillStyle = OF5_O; OFX.textBaseline = 'middle'; OFX.fillText(sg, ox + W / 2 - sw / 2 + 7, oy + 50.5);
  oR(ox, oy + 61, W, 124, '#b07848'); oR(ox, oy + 61, 2, 124, OF5_O); oR(ox + W - 2, oy + 61, 2, 124, OF5_O);
  const lk = k => !!facLock(k), D = { intel:of5Intel, dorm:of5Dorm, lounge:of5Lounge, guest:of5Guest, gym:of5Yard };
  Object.keys(RT).forEach(k => { const [x, y, w, h] = RT[k]; D[k](x, y, w, h, facLv(k), Wh, n, lk(k)); if (lk(k)) of5Lock(x, y, w, h); if (S.build && S.build.k === k) of5Build(x, y, w, h, n); });
  oR(ox + 4 + OF5_IW, oy + 64, 2, OF5_RH, '#8a5434'); oR(ox + 2, oy + 64 + OF5_RH, W - 4, 3, '#8a5434'); oR(ox + 4 + OF5_LW, oy + 125, 2, OF5_RH, '#8a5434');
  oR(ox - 4, oy + 184, W + 8 + 102, 5, '#9aa8b8'); oR(ox - 4, oy + 184, W + 8 + 102, 1, OF5_O);
  Object.keys(RT).forEach(k => { const [x, y] = RT[k], L = facLv(k), b = S.build && S.build.k === k;
    of5Plate(x + 2, y + 2, OFFICE[k].n, L, Math.max(OFFICE[k].max || 3, officeMax(k)), lk(k) ? facLock(k).replace(/ /g, '') : b ? '施工中' : L ? '' : '還沒蓋'); }); }
// ---------- 動畫：設施頁開著才畫（大約 12 格／秒） ----------
let OF5_LAST = 0;
function of5Loop(now){ requestAnimationFrame(of5Loop); const cv = document.getElementById('of5cv'); if (!cv || !cv.isConnected || !S || now - OF5_LAST < 80) return; OF5_LAST = now;
  const k = cv.width / OF5_W; OFX = cv.getContext('2d'); OFX.setTransform(k, 0, 0, k, 0, 0); OFX.imageSmoothingEnabled = false; try { of5House(now); } catch (e) { console.error(e); } }
requestAnimationFrame(of5Loop);
function of5Click(e){ const cv = e.currentTarget, r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * OF5_W, y = (e.clientY - r.top) / r.height * OF5_H, RT = OF5_RECT();
  for (const k in RT) { const [a, b, w, h] = RT[k]; if (x >= a && x < a + w && y >= b && y < b + h) { facPop(k); return; } } }
// 設施頁（取代 office9.js 原本貼圖那版）
function facView(){ const up = Object.values(S.office).reduce((a, b) => a + b, 0) * 5 + (S.build ? S.build.was * 5 : 0), cl = clinicLv();
  setTimeout(() => { const cv = document.getElementById('of5cv'); if (cv) cv.onclick = of5Click; }, 0);
  return `<div class="of5hs"><canvas id="of5cv" width="${OF5_W * 3}" height="${OF5_H * 3}" aria-label="事務所剖面圖，點一間看效果"></canvas></div>
    <button class="pb ns of5cl" data-of="clinic"><span class="of5ci">${IC('照顧', 3)}</span><span><b class="f16">村裡的診所・捐了 ${cl} 級</b><small>${cl ? esc(CLINIC.d[cl - 1].split('：')[1] || '') : '捐錢讓診所變好：他受傷躺得少、看病便宜'}</small></span><i>›</i></button>
    <div class="pb ns ofc f14 bzc offt">每月維護 ${up} 金・點一間看效果、升級</div>`; }
// ================= 村裡的診所：捐錢 =================
function clinicPop(){ const l = clinicLv(), mx = officeMax('gym'), c = clinicCost(l), nx = l < Math.min(5, mx);
  ofPop(`<div class="bzhd"><span class="pb ns bzic">${IC('照顧', 4)}</span><div><b class="f16">捐了 ${l} 級（最高 ${mx} 級）</b>${sqN(Math.max(3, mx), l)}</div></div>
    <div class="pb ofc mtb"><div><span>現在</span><b>${l ? CLINIC.d[l - 1] : '還沒捐'}</b></div>${nx ? `<div><span>下一級</span><b>${CLINIC.d[l]}</b></div><div><span>捐</span><b>${fmt(c)} 金（不用維護費）</b></div>` : `<div><span>下一級</span><b>${l >= 5 ? '已經最高' : '事務所再升級才能再捐'}</b></div>`}</div>
    <div class="bzbt"><button class="pb au" data-of="donate" ${nx && S.gold >= c ? '' : 'disabled'}>捐 ${fmt(c)} 金</button><button class="pb" data-of="no">先不要</button></div>`, CLINIC.n, '照顧'); }
function clinicDonate(){ const l = clinicLv(), c = clinicCost(l); if (l >= Math.min(5, officeMax('gym')) || S.gold < c) return;
  S.gold -= c; finAdd('office', -c); S.clinicLv = l + 1; S.clinicUp = { lv:l + 1, at:dk() };   // 診所外面施工一週（村子裡看得到工人）
  if (l + 1 >= 5) addFame(10);
  ev('good', '診所', `你捐了 ${fmt(c)} 金給診所：${CLINIC.d[l]}`); closeMission(); renderAll(); }
{ const b0 = ofBtn; ofBtn = function(v){ if (v === 'clinic') { clinicPop(); return; } if (v === 'donate') { clinicDonate(); return; } return b0(v); }; }

// ================= 每一級的事（v22.16，開發者 12/15 一間一間定的） =================
const of5Fr = (ex) => S.npcs.filter(n => n.alive && !n.dark && n.aff >= 50 && !['rival', 'rival2', 'pupil'].includes(n.role) && n.id !== ex && !((n.sick || 0) > dk()));
// 收工後的新去處：交誼廳打牌（2 級）、來事務所睡沙發（3 級）、後院練習（訓練場 1 級）
Object.assign(LZ, {
  lchat: { n:'約朋友來交誼廳', g:['office', 1], txt:z => `在事務所交誼廳和${z.nm}${z.nm2 ? '、' + z.nm2 : ''}喝酒打牌` },
  sofa:  { n:'來事務所待一晚', g:['office', 1], txt:() => '壓力好大，來事務所交誼廳的沙發待著' },
  ytrain:{ n:'在後院練習',     g:['office', 0], txt:z => z.vs2 ? `在事務所後院跟${z.vs2}對打` : '在事務所後院練習' },
});
Object.assign(LZ_SAY, { lchat:['約了朋友來事務所打牌', '今晚交誼廳見'], sofa:['……今晚想待在事務所', '回家也睡不著'], ytrain:['去後院練一下', '木樁等我'] });
{ const p0 = lzPick; lzPick = function(h){ const z = p0(h), L = k => S.office[k] || 0;
    if (L('lounge') >= 3 && h.stress > 70 && chance(.5)) return { k:'sofa', id:null, nm:'' };
    if (z.k === 'chat' && L('lounge') >= 2 && chance(.5)) { z.k = 'lchat'; if (L('lounge') >= 4) { const f2 = pick(of5Fr(z.id)); if (f2) { z.id2 = f2.id; z.nm2 = f2.name; } } }
    if (z.k === 'train' && !z.vs && L('gym') >= 1 && chance(.7)) { z.k = 'ytrain'; if (L('gym') >= 3) { const p = (S.npcs || []).find(n => n.alive && n.role === 'merc' && n.aff >= 40) || pick(of5Fr()); if (p && chance(.5)) { z.vs2 = p.name; z.vsId = p.id; } } }
    return z; }; }
{ const s0 = lzSettle; lzSettle = function(h, z){ const L = k => S.office[k] || 0;
    if (z.k === 'lchat' && !offline) { adj('mood', 5); adj('stress', -6); affAdd(z.id, 5); if (z.id2) affAdd(z.id2, 4); if (L('lounge') >= 3 && dw(h, 'eating')) adj('mood', 2); return; }
    if (z.k === 'sofa' && !offline) { adj('stress', -12); adj('mood', 3); h.sofa = dk(); return; }
    if (z.k === 'ytrain' && !offline) { gainExp(2 + (L('gym') >= 2 ? 1 : 0)); adj('sta', L('gym') >= 4 ? -2 : -5); adj('stress', 1); if (z.vsId) affAdd(z.vsId, 3);
      if (S.pupil && L('gym') >= 3) S.pupil.xp = (S.pupil.xp || 0) + .05; return; }
    return s0(h, z); }; }
{ const n0 = lzNow; lzNow = function(h){ const z = lzOn(h); if (z && z.k === 'boss' && (z.dk || 'drink') === 'drink' && (S.office.lounge || 0) >= 1) return ['office', 1]; return n0(h); }; }
{ const t0 = LZ.boss.txt; LZ.boss.txt = z => (z.dk || (z.meal ? 'meal' : 'drink')) === 'drink' && (S.office.lounge || 0) >= 1 ? '在事務所交誼廳和老闆喝一杯' : t0(z); }
{ const d0 = dateSettle; dateSettle = function(h){ const d = h.date; d0(h); if (d && d.k === 'drink' && (S.office.lounge || 0) >= 3 && !offline) { adj('mood', 4); sys('（你在交誼廳的爐灶煮了宵夜）'); } }; }
// 每個月（officeTick 之後）：情報站眼線、招待所客人、年度派對、院內比武、診所免費治舊傷
{ const o0 = officeTick; officeTick = function(){ const was = S && S.ofDay; o0(); if (!S || !H() || was === S.day || S.ofDay !== S.day) return; try { of5Month(H()); } catch (e) { console.error(e); } }; }
function of5Month(h){ const L = k => S.office[k] || 0, mo = S.day % 12, yr = Math.floor(S.day / 12);
  if (L('intel') >= 2 && chance(.35)) { const n = pick(of5Fr()); const ks = Object.keys(BIZ).filter(k => !bzLock(k) && k !== 'under');
    if (n && ks.length) { const k = pick(ks); bzS(k).v = Math.min(100, bzS(k).v + 1); S.eyeAt = dk(); ev('good', '眼線', `${n.name}跑來事務所說：「聽說${BIZ[k].n}最近在找人手。」（跟${BIZ[k].n}的交情 +1）`); } }
  if (L('guest') >= 2 && chance(.25)) { const ks = Object.keys(BIZ).filter(k => !bzLock(k) && k !== 'under' && famLv(bzS(k).v) >= 2);
    if (ks.length) { const k = pick(ks), z = Math.min(typeof topZ === 'function' ? topZ() : 0, 6); const o = bzOffer(k, 2, z, 0, 1.1, 1.3, `${BIZ[k].n}親自帶來的機密案`, { until:S.day + 3 });
      if (o) { S.offers.push(o); S.gStay = { until:dk(), k, rich:['noble', 'mer'].includes(k) ? 1 : 0 }; ev('good', '招待所', `${BIZ[k].n}的人自己上門，住進招待所，帶來一件機密案（在委託板上）`); } } }
  if (L('guest') >= 4 && chance(.2)) { const z = Math.min(typeof topZ === 'function' ? topZ() : 0, 6); const o = bzOffer('mer', 1, z, 0, 1.2, 1.5, '外國客戶帶來的案子', { until:S.day + 3 });
    if (o) { S.offers.push(o); S.gStay = { until:dk(), k:'mer', rich:1, far:1 }; ev('good', '招待所', '一位外國客戶住進招待所，帶來國外的案子（在委託板上）'); } }
  if (L('lounge') >= 5 && mo === 11 && S.partyY !== yr) { S.partyY = yr; S.npcs.forEach(n => { if (n.alive && !['rival', 'rival2'].includes(n.role)) n.aff = clamp(n.aff + 4, 0, 100); }); adj('mood', 10); adj('stress', -10);
    ev('good', '派對', `年底在事務所交誼廳辦了派對，全村的人都來了（大家的交情 +4）`); S.lgParty = dk(); }
  if (L('gym') >= 5 && mo === 6 && S.bout !== yr) { S.bout = yr; const win = chance(.55 + Math.min(.3, h.lv * .02)); addFame(win ? 15 : 5); adj('mood', win ? 8 : -2);
    ev('good', '院內比武', win ? `事務所後院辦了比武，村民圍著看，${h.name}打贏了（名聲 +15）` : `事務所後院辦了比武，${h.name}這次輸了，大家還是玩得很開心（名聲 +5）`); }
  if (clinicLv() >= 5 && mo === 0 && S.clinicFree !== yr && (hasP(h, 'scar') || hasP(h, 'side')) && !careHas('crehab') && careFree(h)) { S.clinicFree = yr; careQ('crehab', { paid:0, free:1 }); ev('good', '診所', '診所說今年免費幫他做一次復健（事務所捐的）'); }
}
// 招待所 5 級：故事線最後一章，神秘客人上門（一條線一次）
{ const s0 = stTick; stTick = function(){ s0(); if (!S || (S.office.guest || 0) < 5) return;
    for (const k in STORY) { const s = stS(k), D = STORY[k]; if (s.on && s.ch === D.ch.length - 1 && !s.myst) { s.myst = 1; S.gStay = { until:dk() + 1, myst:1 }; addFame(10);
      ev('good', '神秘客人', `一位戴兜帽的客人住進招待所頂樓套房，留下一句：「${D.n}的最後一章，我也在看著。」（名聲 +10）`); break; } } }; }
// ================= 村子裡看得到 =================
// 後院練習：他站在事務所旁邊揮武器（跟鬥技場自主練習同一套動作）
{ const a0 = arenaMode; arenaMode = function(h){ const r = a0(h); if (r) return r; if (heroMap(h) === 'vil' && !V.inside && !V.mv && V.x != null && lzAt(h, 'ytrain')) return { kind:'train', fight:true }; return null; }; }
// 診所外觀：捐了幾級就多幾樣；剛捐的那週旁邊有工人在敲
function clinicProps(ix, iy, w, hgt, now){ const l = clinicLv(), O = '#3f2631', R = (c, x, y, a, b) => { ctx.fillStyle = c; ctx.fillRect(Math.round(ix + x), Math.round(iy + y), a, b); }, hr = hourOf();
  if (l >= 1) { R(O, -12, hgt - 7, 12, 5); R('#ffffff', -11, hgt - 6, 10, 3); R('#d4dce6', -11, hgt - 6, 3, 2); R(O, -11, hgt - 2, 1, 2); R(O, -2, hgt - 2, 1, 2); }   // 1：門口多一張病床
  if (l >= 2) { R(O, -26, hgt - 12, 11, 12); R('#b07848', -25, hgt - 11, 9, 10); R(O, -25, hgt - 6, 9, 1); [['#de4646', -24], ['#6fcf97', -21], ['#5ca0e8', -18]].forEach(([c, x]) => { R(c, x, hgt - 10, 2, 3); R(c, x, hgt - 5, 2, 3); }); }   // 2：藥櫃補滿
  if (l >= 3) { R(O, w, hgt - 22, 20, 22); R('#e8eef4', w + 1, hgt - 21, 18, 21); R('#5a9a5a', w - 1, hgt - 25, 22, 4); R(O, w - 1, hgt - 25, 22, 1);   // 3：旁邊加蓋復健室
    R(O, w + 4, hgt - 17, 11, 8); R(hr >= 18 ? '#ffd27a' : '#9fd0ff', w + 5, hgt - 16, 9, 6); R(O, w + 9, hgt - 16, 1, 6); }
  if (l >= 4 && hr >= 8 && hr < 18) { const b = Math.floor(now / 900) % 2, x = w / 2 + 12, y = hgt;   // 4：多請一位醫生，白天站在門口
    R('rgba(0,0,0,.2)', x - 4, y - 1, 8, 2); R(O, x - 3, y - 4, 2, 4); R(O, x + 1, y - 4, 2, 4); R(O, x - 4, y - 11 + b, 8, 8); R('#ffffff', x - 3, y - 10 + b, 6, 6); R(O, x - 4, y - 17 + b, 8, 7); R('#ffd6aa', x - 3, y - 16 + b, 6, 5); R('#3f2631', x - 3, y - 16 + b, 6, 2); }
  if (l >= 5) { const x = w / 2 - 14, y = 2; R(O, x, y, 28, 8); R('#f2c14e', x + 1, y + 1, 26, 6); ctx.fillStyle = O; ctx.font = '5px Cubic11'; ctx.textBaseline = 'middle'; ctx.fillText(`${agName()}事務所捐`.slice(0, 7), ix + x + 2, iy + y + 4.5); }   // 5：門口掛事務所的名字
  const u = S.clinicUp; if (u && u.at === dk() && hr >= 7 && hr < 19) { const k = Math.floor(now / 250) % 2, x = -36, y = hgt;   // 剛捐：工人在旁邊敲
    R(O, x - 3, y - 4, 2, 4); R(O, x + 1, y - 4, 2, 4); R(O, x - 4, y - 11, 8, 8); R('#e09a50', x - 3, y - 10, 6, 6); R(O, x - 4, y - 17, 8, 7); R('#ffd6aa', x - 3, y - 16, 6, 5); R('#f2c14e', x - 5, y - 18, 10, 3);
    R(O, x + 3, y - (k ? 16 : 10), 2, 6); R('#8a8a9a', x + 3, y - (k ? 18 : 11), 5, 3); R('#b07848', x + 6, y - 6, 10, 6); R(O, x + 6, y - 6, 10, 1); }
}
