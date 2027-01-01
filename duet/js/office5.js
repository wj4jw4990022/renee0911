// §H3 §H3-1 §H3-2 §H3-3 §H3-5　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · office5.js：v22.16 事務所五間（開發者 12/15「關於事務所建築的討論」，草圖 docs/草圖/事務所建築/草圖_事務所五間和診所捐錢.png「可以，照這樣做」）
//   留五間：情報站、徒弟的房間、交誼廳（廚房併進來當吧台）、招待所、後院訓練場；醫務室拿掉，改成捐錢給村裡的診所
//   設施頁的剖面圖改用畫的（會動）：名牌縮小貼在房間左上角、不蓋住擺設；每升一級房間裡多一樣東西；誰在哪間看當下的狀態
'use strict';
// 原本那張設施圖（v22.16 之前 office9.js 的 FAC_HOUSE），剖面圖的屋頂、招牌、地基用它
const OF5_ORIG = 'data:image/png;base64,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';
// ================= 畫：用遊戲裡的房間圖、家具、小人（v22.17 開發者 12/16「跟目前畫風不搭」→ 草圖 草圖_剖面圖改成遊戲畫風.png「可以，照這樣做」） =================
//   房子外框沿用原本那張設施圖的屋頂、招牌和地基；中間兩排換成四間 100×54 的房間（跟遊戲屋內畫面同一套圖）；右邊後院
const OF5_O = '#3f2631';
let OFX = null, OF5_NOW = 0;   // 現在畫的 canvas、時間
const oR = (x, y, w, h, c) => { OFX.fillStyle = c; OFX.fillRect(Math.round(x), Math.round(y), w, h); };
const oHo = (x, y, w, h, c) => { oR(x - 2, y - 2, w + 4, h + 4, OF5_O); oR(x, y, w, h, c); };   // 新畫的東西外框兩格粗（開發者 12/6）
const oRM = (n, x, yb) => { const v = rideCanvas(n, 'room'); if (v) OFX.drawImage(v, Math.round(x), Math.round(yb) - v.height); };
const oFD = (v, x, yb) => { if (v) OFX.drawImage(v, Math.round(x) - 2, Math.round(yb) - v.height + 2); };
const oSp = (p, x, y, o, lying) => { if (p) drawSprite(OFX, p, x, y, !!lying, OF5_NOW, Object.assign({ moving:false, noEmo:true }, o || {})); };
const oVP = (n, cl, sex, age) => vcP({ n, cl, sex:sex || 'm', age:age || 25 });
const oArm = p => p && !p.cls ? Object.assign({}, p, { cls:'warrior' }) : p;   // 村民、臨時的人沒有職業，揮不出武器：畫的時候借一把劍
const oLive = id => { const n = id && npc(id); return n && n.alive ? n : null; };
const oSwing = (gap, off) => OF5_NOW - ((OF5_NOW + (off || 0)) % gap);   // 每 gap 毫秒揮一下（drawSprite 的 atkT）
let OF5_FONT = '';
const of5Font = () => OF5_FONT || (OF5_FONT = getComputedStyle(document.body).fontFamily || 'sans-serif');
const oNight = () => { const t = hourOf(); return t >= 19 || t < 6.5 || t >= 24; };
const oFlags = (x, y, w) => { for (let i = 0; i < w; i += 9) { const c = ['#e84537', '#f7c94a', '#6eaadc', '#8cc8ec'][(i / 9 | 0) % 4], sw = Math.floor(OF5_NOW / 400 + i) % 2; for (let j = 0; j < 3; j++) oR(x + i + j, y + j + (j === 2 ? sw : 0), 6 - j * 2, 1, c); } oR(x, y - 1, w, 1, OF5_O); };
const oZz = (x, y) => { const z = Math.floor(OF5_NOW / 500) % 3; OFX.fillStyle = OF5_O; OFX.font = '6px ' + of5Font(); OFX.textBaseline = 'alphabetic'; OFX.fillText('z', x, y - z * 2); if (z) OFX.fillText('z', x + 4, y - 4 - z * 2); };
const oCup = (x, y, up) => { oR(x - 1, y - 1 - up, 5, 6, OF5_O); oR(x, y - up, 3, 4, '#f7c94a'); oR(x, y - up, 3, 1, '#fff6e5'); };   // 舉起來的杯子
// 原本那張設施圖（屋頂、招牌、地基）
const OF5_ORIG_IMG = new Image(); OF5_ORIG_IMG.src = OF5_ORIG;

// ---------- 現在誰在哪（照遊戲狀態） ----------
function of5Who(){ const h = H(), W = {}, z = h && typeof lzOn === 'function' ? lzOn(h) : null, lv = k => facLv(k);
  const inO = !!h && V.inside === 'office';   // 他真的走進事務所了才畫在房間裡（還在路上就不畫，v21.91）
  const yd = !!h && z && z.k === 'ytrain' && (inO || lzAt(h, 'ytrain'));   // 後院：走到事務所那裡才算
  const atBar = inO && z && z.k === 'boss' && !z.done && (z.dk || (z.meal ? 'meal' : 'drink')) === 'drink' && lv('lounge') >= 1;   // 跟你約了喝一杯：在交誼廳吧台
  W.hero = atBar ? 'bar' : !inO ? (yd ? 'yard' : '') : z && z.k === 'sofa' ? 'sofa' : yd ? 'yard' : z && z.k === 'lchat' ? 'cards' : '';
  const wz = typeof meWith === 'function' ? meWith() : null, bed = typeof ME !== 'undefined' && ME.bed;   // 跟左上你那格同一套：陪他出去、睡了就不在桌前
  W.me = atBar && wz ? 'bar' : S.agOut || wz || wmTrip(h) || wmTripPos() || bed || (typeof meAway === 'function' && meAway()) || (typeof cbMe === 'function' && cbMe()) ? '' : 'desk';   // 12/16：陪完走回來的路上還不在桌前
  W.friends = W.hero === 'cards' ? [oLive(z.id) || oVP(z.nm || '朋友', '#d0607a', 'f'), z.id2 ? oLive(z.id2) || oVP(z.nm2 || '朋友', '#4f8a4a') : null].filter(Boolean) : [];
  W.spar = W.hero === 'yard' && z.vs2 ? oLive(z.vsId) || oVP(z.vs2, '#6a3a3a', 'm', 30) : null;
  const pp = S.pupil && S.pupil.id && lv('dorm') ? (typeof pupilN === 'function' && pupilN()) : null, pOut = pp && typeof VC_OUT !== 'undefined' && VC_OUT.has(pp.id);   // 徒弟在村子路上（鬥技場、酒館）就不在房間
  W.pupil = !pp || !pp.alive ? '' : lv('gym') >= 3 && z && z.k === 'ytrain' ? 'yard' : pOut ? '' : 'room';   // 今晚排了後院練習，徒弟就在後院（跟村子地圖同一個條件）
  W.pupilP = W.pupil ? pp : null;
  W.guest = S.gStay && S.gStay.until >= dk() ? S.gStay : null;
  const hr = hourOf(); W.eye = lv('intel') >= 2 && S.eyeAt === dk() && hr >= 9 && hr < 17;   // 眼線白天來坐一下
  return W; }
// ---------- 各間：房間左上角為 (0,0)、100×54；lv 0～5 ----------
function of5Intel(lv, W) { const n = OF5_NOW, me = bossP(), hr = hourOf();
  if (lv >= 1) { oHo(6, 22, 14, 3, '#bd6c4a');   // 鴿子架：鴿子每隔一陣子飛出去送信、再飛回來
    const c = (n / 6000) % 1, fl = Math.floor(n / 120) % 2;
    if (c < .62) { const fl2 = c > .5 ? fl : 0; oR(9, 16, 7, 6, OF5_O); oR(10, 17, 5, 4, '#f4eee0'); oR(14, 18, 2, 1, '#f7c94a'); oR(8 + fl2, 15 - fl2, 3, 2, '#c0cbdc'); }
    else { const q = (c - .62) / .38, fx = 12 + (q < .5 ? q * 2 : (1 - q) * 2) * 70, fy = 16 - Math.sin(q * Math.PI) * 14; oR(fx, fy, 5, 3, OF5_O); oR(fx + 1, fy + 1, 3, 1, '#f4eee0'); oR(fx + (fl ? -1 : 1), fy - 1 - fl, 3, 1, '#c0cbdc'); } }
  if (lv >= 3) { oRM('ctable', 30, 50); const wv = Math.floor(n / 450) % 2; oR(36, 34, 1, 5, OF5_O); oR(37, 34, 3 + wv, 2, '#e84537'); oR(46, 35, 1, 4, OF5_O); oR(47, 35, 4 - wv, 2, '#6eaadc'); }   // 地圖桌插旗（旗子飄）
  if (lv >= 4) { oHo(58, 8, 22, 12, '#bd6c4a'); [[60, 10], [68, 9], [74, 13], [62, 15]].forEach(([a, b]) => oR(a, b, 4, 3, '#fff6e5')); oR(62, 12, 12, 1, '#e84537'); }   // 線索牆
  if (lv >= 5) oRM('crate', 2, 50);
  if (W.me === 'desk' && hr >= 7 && hr < 23) { oSp(me, 70, 47, { left:true, crouch:Math.floor(n / 2400) % 3 === 2 }); if (Math.floor(n / 800) % 2) oR(62, 38, 4, 3, '#fff6e5'); }   // 你在看信
  oRM('lamp', 88, 30);
  if (W.eye) oSp(oVP('眼線', '#8a9a4a', 'f', 40), 22 + (Math.floor(n / 1200) % 2), 47, { left:false });
}
function of5Dorm(lv, W) { const n = OF5_NOW, hr = hourOf(); oRM(oNight() ? 'win_n' : 'win_d', 70, 22); if (!lv) return;
  oRM('bed_house', 4, 50); oRM('table', 54, 48); oFD(FS.chair(), 82, 48); oFD(FS.candle(), 62, 35);
  if (oNight()) { const fl = Math.floor(n / 180) % 2; oR(65, 26 - fl, 2, 2 + fl, '#f7c94a'); }   // 燭光晃
  if (lv >= 2) { oHo(46, 8, 2, 22, '#bd6c4a'); oR(44, 10, 6, 1, '#c0cbdc'); oR(44, 16, 6, 1, '#c0cbdc'); }   // 兵器架
  const hit = lv >= 3 && W.pupil === 'room' && hr < 10 && !oNight();
  if (lv >= 3) oRM('dummy', 86 + (hit && (n % 700) < 150 ? 1 : 0), 54);
  if (W.pupil === 'room') { const p = W.pupilP; if (oNight() && hr >= 23) { oSp(p, 20, 44, {}, true); oZz(30, 34); } else if (hit) oSp(oArm(p), 74, 47, { left:false, atkT:oSwing(700) }); else oSp(p, 66, 47, { left:true, crouch:Math.floor(n / 3000) % 2 === 1 }); }
}
function of5Lounge(lv, W) { const n = OF5_NOW, me = bossP(), h = H(); if (!lv) return;
  if (lv >= 4) oRM('rug', 24, 54);
  const ck = Math.floor(n / 1600) % 3 === 0, up = ck ? 3 : 0, aU = ck ? 'up' : 'diag', bar = W.me === 'bar' || W.hero === 'bar';   // 乾杯
  const du = bar && OFX === ctx && typeof duBar === 'function' && lsRm('duo') ? duBar(h, n, { mx:12, my:34, hx:32, hy:34, ct:31, tx:22, lg:1 }) : null;   // §I2-3k 兩個人一段一段（duo.js）：人先畫，手上的東西等吧台畫完再畫
  if (du) {} else if (bar) { if (W.me === 'bar') oSp(me, 12, 34, { expr:ck ? 'happy' : undefined, armF:aU }); if (W.hero === 'bar' && h) oSp(h, 32, 34, { left:true, expr:'happy', armF:aU }); }   // 人先畫，吧台擋住下半身（跟酒館一樣）；§I2-3d 原本站太低，整個人被吧台蓋住
  oRM('counter', 2, 52);
  if (du) du(); else if (bar) { const [a, b] = flHandAt(aU); if (W.me === 'bar') { oCup(18, 25, ck ? 2 : 0); oR(12 + a - 1, 34 + b - 1, 2, 2, flSkin(me)); } if (W.hero === 'bar' && h) { oCup(23, 25, ck ? 2 : 0); oR(32 - a - 1, 34 + b - 1, 2, 2, flSkin(h)); } } else { oRM('mug', 10, 31); oRM('mug', 22, 31); }
  if (lv >= 3) { oFD(FS.stove(), 72, 50); oFD(FS.pot(), 76, 26); OFX.globalAlpha = .7; for (let i = 0; i < 3; i++) { const q = (n / 1400 + i / 3) % 1; oR(79 + Math.sin(q * 6) * 2, 18 - q * 14, 2, 2, '#fff'); } OFX.globalAlpha = 1; oR(75, 46, 8, 1, Math.floor(n / 200) % 2 ? '#f28c28' : '#f7c94a'); }   // 爐子冒煙、火光
  if (lv >= 2) { const cards = W.hero === 'cards' && W.friends.length;
    if (cards) { const F = W.friends; if (F.length >= 2) { oSp(F[0], 24, 47); oSp(F[1], 62, 47, { left:true }); oSp(h, 42, 45, { expr:Math.floor(n / 2100) % 2 ? 'happy' : undefined }); } else { oSp(F[0], 26, 47); oSp(h, 62, 47, { left:true, expr:Math.floor(n / 2100) % 2 ? 'happy' : undefined }); } }
    oRM('ctable', 30, 51); /* 3 級的爐灶在右邊，整桌往左 10 格，才不會擋住右邊那個人 */ if (!cards) { oRM('stool', 26, 52); oRM('stool', 52, 52); }
    const cd = Math.floor(n / 700) % 4; oR(36 + cd * 2, 40, 4, 3, OF5_O); oR(37 + cd * 2, 40, 2, 2, '#fff6e5'); oR(46, 40, 4, 3, OF5_O); oR(47, 40, 2, 2, '#e84537'); }   // 牌在桌上翻
  if (W.hero === 'sofa' && h) { oHo(74, 44, 24, 6, '#b04040'); oHo(94, 38, 4, 12, '#8a3030'); oSp(h, 84, 47, {}, true); oR(74, 49, 24, 3, '#b04040'); oZz(90, 34); }   // 壓力大睡沙發（爐子前，畫在牌桌後面不壓到）
  if (OFX !== ctx && wmOn() && !W.me) { if (W.hero === 'cards') oSp(me, 88, 49, { left:true, expr:'happy' }); if (W.hero === 'sofa') oSp(me, 62, 49); }   // §I2-3d 設施頁也看得到你陪他（大畫面在 withme.js 畫，有淡淡走進來）
  if (lv >= 5) oFlags(0, 2, 100);
}
function of5Guest(lv, W) { const n = OF5_NOW, hr = hourOf(); if (!lv) return;
  if (lv >= 3) oRM('rug', 30, 54);
  oRM('bed_house', 4, 50); if (lv >= 2) oRM('bed_house', 50, 50);
  if (lv >= 4) oRM('lamp', 92, 30);
  if (lv >= 5) { const tw = Math.floor(n / 300) % 2; oHo(40, 2, 13, 3, '#f7c94a'); oR(42, 6, 2, 2 + tw, '#fff6c0'); oR(49, 6, 2, 3 - tw, '#fff6c0'); }   // 水晶燈閃
  const g = W.guest; if (!g) return; const p = g.myst ? oVP('神秘客', '#4a2a6a', 'm', 50) : oVP('客戶', g.rich ? '#8a2a4a' : '#6a6a3a', 'm', 45);
  if (oNight() && hr >= 22) { oSp(p, 18, 44, {}, true); oZz(28, 34); return; }
  if (g.myst) { oSp(p, 80, 47, { left:true, expr:'serious' }); return; }   // 神秘客站在角落不動
  const q = (n / 9000) % 1, wk = q < .3 || (q > .5 && q < .8), x = q < .3 ? 30 + q / .3 * 40 : q < .5 ? 70 : q < .8 ? 70 - (q - .5) / .3 * 40 : 30;   // 客戶在房裡踱步
  oSp(p, x, 47, { moving:wk, left:q >= .3 && q < .8 });
}
function of5Yard(lv, W, w, hh) { const n = OF5_NOW, h = H(), gy = hh - 8;
  OFX.fillStyle = OF5_O; [[0, -44, 15], [-9, -34, 11], [9, -33, 11]].forEach(([dx, dy, r]) => { const tx = w - 16 + dx + (dy < -40 ? Math.sin(n / 900) : 0), ty = hh - 20 + dy; OFX.beginPath(); OFX.arc(tx, ty, r + 1.5, 0, 7); OFX.fill(); });
  { const tx = w - 16, ty = hh - 20; oR(tx - 3, ty - 26, 6, 26, OF5_O); oR(tx - 2, ty - 25, 4, 25, '#8a5a34'); [[0, -44, 15], [-9, -34, 11], [9, -33, 11]].forEach(([dx, dy, r]) => { OFX.fillStyle = '#4f9a4a'; OFX.beginPath(); OFX.arc(tx + dx + (dy < -40 ? Math.sin(n / 900) : 0), ty + dy, r, 0, 7); OFX.fill(); }); OFX.fillStyle = '#6cbf5a'; OFX.beginPath(); OFX.arc(tx - 4 + Math.sin(n / 900), ty - 48, 6, 0, 7); OFX.fill(); }   // 樹葉跟著風動
  oR(0, hh - 20, w, 20, '#6cbf5a'); oR(0, hh - 20, w, 1, '#3f7a3a'); for (let i = 0; i < w; i += 7) oR(i + 2, hh - 17 + (i % 3), 1, 2, '#4a9a44');
  for (let i = 0; i < w; i += 8) { oR(i, hh - 34, 4, 16, OF5_O); oR(i + 1, hh - 33, 2, 15, '#d8b080'); } oR(0, hh - 30, w, 2, OF5_O); oR(0, hh - 29, w, 1, '#b07848');
  if (!lv) { OFX.fillStyle = 'rgba(63,38,49,.55)'; OFX.font = '7px ' + of5Font(); OFX.textAlign = 'center'; OFX.textBaseline = 'middle'; OFX.fillText('空地', w / 2, hh / 2); OFX.textAlign = 'left'; return; }
  const tr = W.hero === 'yard' && h, sp = tr && W.spar && lv >= 3;
  const hitD = tr && !sp && (n % 700) < 150;   // 打到木樁晃一下
  oRM('dummy', 8 + (hitD ? -1 : 0), gy);
  if (lv >= 2) { const tx = 64, ty = hh - 34; oR(tx - 1, ty + 8, 3, 18, OF5_O); [[9, OF5_O], [8, '#f4eee0'], [6, '#e84537'], [4, '#f4eee0'], [2, '#e84537']].forEach(([r, c]) => { OFX.fillStyle = c; OFX.beginPath(); OFX.arc(tx, ty, r, 0, 7); OFX.fill(); });   // 靶
  }
  if (lv >= 5) oFlags(0, 4, w);
  if (tr) { if (sp) { oSp(h, 30, gy, { left:false, atkT:oSwing(900) }); oSp(oArm(W.spar), 52, gy, { left:true, atkT:oSwing(900, 450) }); } else oSp(h, 34, gy, { left:true, atkT:oSwing(700) }); }
  if (W.pupil === 'yard') oSp(oArm(W.pupilP), 82, gy, { left:true, atkT:oSwing(800, 300) });
}
// 施工中：鷹架＋工人敲
function of5Build(w, hh) { const n = OF5_NOW; oR(0, 0, w, hh, 'rgba(60,40,30,.35)'); for (let i = 6; i < w; i += 22) oHo(i, 4, 2, hh - 8, '#bd6c4a'); oHo(4, hh / 2 - 6, w - 8, 2, '#bd6c4a');
  oSp(oArm(oVP('工人', '#e09a50', 'm', 35)), w / 2, hh - 7, { left:false, atkT:oSwing(500) }); if ((n % 500) < 120) { oR(w / 2 + 10, hh - 26, 2, 2, '#f7c94a'); oR(w / 2 + 13, hh - 24, 2, 2, '#f7c94a'); } }   // 敲出火花
const of5Lock = (x, y) => { const lx = x + 45, ly = y + 24; oR(lx + 2, ly - 6, 6, 2, OF5_O); oR(lx + 1, ly - 5, 2, 6, OF5_O); oR(lx + 7, ly - 5, 2, 6, OF5_O); oR(lx, ly, 10, 9, OF5_O); oR(lx + 1, ly + 1, 8, 7, '#f8c844'); oR(lx + 4, ly + 3, 2, 3, OF5_O); };
function of5Plate(x, y, t, lv, mx, sub) { OFX.font = '7px ' + of5Font(); OFX.textBaseline = 'middle'; const tw = Math.ceil(OFX.measureText(t).width), sw = sub ? Math.ceil(OFX.measureText(sub).width) + 4 : 0, ww = tw + (sub ? sw : mx * 5 + 3) + 6;
  oR(x, y, ww, 11, OF5_O); oR(x + 1, y + 1, ww - 2, 9, '#fff6e5'); OFX.fillStyle = OF5_O; OFX.fillText(t, x + 3, y + 6);
  if (sub) { OFX.fillStyle = '#8a5a3c'; OFX.fillText(sub, x + 6 + tw, y + 6); } else for (let i = 0; i < mx; i++) { const cx = x + tw + 6 + i * 5; oR(cx, y + 3, 4, 5, OF5_O); oR(cx + 1, y + 4, 2, 3, i < lv ? '#f8c844' : '#fff6e5'); } }
// ---------- 整棟（版面同草圖：352×214） ----------
const OF5_W = 352, OF5_H = 214, OF5_OX = 8, OF5_OY = 4;
const OF5_RECT = () => { const ox = OF5_OX, oy = OF5_OY; return { intel:[ox + 19, oy + 70, 100, 54], dorm:[ox + 129, oy + 70, 100, 54], lounge:[ox + 19, oy + 135, 100, 54], guest:[ox + 129, oy + 135, 100, 54], gym:[ox + 246, oy + 66, 96, 125] }; };
function of5House(){ const ox = OF5_OX, oy = OF5_OY, RT = OF5_RECT(), Wh = of5Who(), nt = oNight();
  oR(0, 0, OF5_W, OF5_H, nt ? '#26304f' : '#cfe8f4');
  if (nt && !(typeof vcWet === 'function' && vcWet())) for (let i = 0; i < 14; i++) { const sx = (i * 53) % OF5_W, sy = (i * 29) % 60 + 2; if ((Math.floor(OF5_NOW / 700) + i) % 5) oR(sx, sy, 1, 1, '#fff6c0'); }   // 晚上星星閃
  const im = OF5_ORIG_IMG; if (im.complete && im.naturalWidth) { OFX.drawImage(im, 0, 0, 250, 132, ox, oy, 250, 132); OFX.drawImage(im, 0, 190, 250, 79, ox, oy + 126, 250, 79); }   // 屋頂＋第一排、第三排＋地基
  oR(ox + 16, oy + 133, 218, 59, '#8a5434'); oR(ox + 120, oy + 133, 8, 59, '#b07848'); oR(ox + 121, oy + 133, 1, 59, OF5_O); oR(ox + 126, oy + 133, 1, 59, OF5_O);
  oR(ox + 16, oy + 67, 218, 61, '#8a5434'); oR(ox + 120, oy + 67, 8, 61, '#b07848'); oR(ox + 121, oy + 67, 1, 61, OF5_O); oR(ox + 126, oy + 67, 1, 61, OF5_O);
  const lk = k => !!facLock(k), BG = { intel:'my_office', dorm:'bg_rent', lounge:'bg_tavern', guest:'bg_private' }, D = { intel:of5Intel, dorm:of5Dorm, lounge:of5Lounge, guest:of5Guest };
  Object.keys(BG).forEach(k => { const [x, y, w, h] = RT[k], L = facLv(k), L2 = lk(k);
    OFX.save(); OFX.translate(x, y); OFX.beginPath(); OFX.rect(0, 0, w, h); OFX.clip(); oRM(BG[k], 0, h);
    try { if (!L2) D[k](L, Wh); } catch (e) { console.error(e); }
    if (L2) { OFX.fillStyle = 'rgba(25,15,20,.55)'; OFX.fillRect(0, 0, w, h); } if (S.build && S.build.k === k) of5Build(w, h);
    OFX.restore(); if (L2) of5Lock(x, y);
    oR(x - 1, y - 1, w + 2, 1, OF5_O); oR(x - 1, y + h, w + 2, 1, OF5_O); oR(x - 1, y - 1, 1, h + 2, OF5_O); oR(x + w, y - 1, 1, h + 2, OF5_O); });
  { const [x, y, w, h] = RT.gym; OFX.save(); OFX.translate(x, y); OFX.beginPath(); OFX.rect(0, 0, w, h); OFX.clip(); oR(0, 0, w, h, nt ? '#26304f' : '#cfe8f4');
    try { of5Yard(facLv('gym'), Wh, w, h); } catch (e) { console.error(e); } if (S.build && S.build.k === 'gym') of5Build(w, h); OFX.restore(); }
  oR(ox + 236, oy + 188, 110, 6, '#9aa8b8'); oR(ox + 236, oy + 188, 110, 1, OF5_O);
  { OFX.font = '8px ' + of5Font(); OFX.textBaseline = 'middle'; const t = `${agName()}事務所・第 ${rankOf() + 1} 級`, tw = Math.ceil(OFX.measureText(t).width) + 12, x = ox + 125 - tw / 2;   // 招牌：蓋掉原圖上的舊字
    oR(ox + 72, oy + 47, 106, 19, OF5_O); oR(ox + 73, oy + 48, 104, 17, '#f8c844'); oR(x, oy + 51, tw, 13, OF5_O); oR(x + 1, oy + 52, tw - 2, 11, '#f8c844'); OFX.fillStyle = OF5_O; OFX.fillText(t, x + 6, oy + 58); }
  Object.keys(RT).forEach(k => { const [x, y] = RT[k], L = facLv(k), b = S.build && S.build.k === k;
    of5Plate(x + 2, k === 'gym' ? y + RT.gym[3] - 13 : y + 2, OFFICE[k].n, L, Math.max(OFFICE[k].max || 3, officeMax(k)), lk(k) ? facLock(k).replace(/ /g, '') : b ? '施工中' : L ? '' : '還沒蓋'); }); }
// ---------- 動畫：設施頁開著才畫（大約 12 格／秒） ----------
let OF5_LAST = 0;
function of5Loop(now){ requestAnimationFrame(of5Loop); const cv = document.getElementById('of5cv'); if (!cv || !cv.isConnected || !S || now - OF5_LAST < 80) return; OF5_LAST = now; OF5_NOW = now;
  const k = cv.width / OF5_W; OFX = cv.getContext('2d'); OFX.setTransform(k, 0, 0, k, 0, 0); OFX.imageSmoothingEnabled = false; try { of5House(); } catch (e) { console.error(e); } }
requestAnimationFrame(of5Loop);
function of5Click(e){ const cv = e.currentTarget, r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * OF5_W, y = (e.clientY - r.top) / r.height * OF5_H, RT = OF5_RECT();
  for (const k in RT) { const [a, b, w, h] = RT[k]; if (x >= a && x < a + w && y >= b && y < b + h) { facPop(k); return; } } }
// 設施頁（取代 office9.js 原本貼圖那版）
function facView(){ const up = upkeep(), cl = clinicLv();   // v23.04（方絢 12/21 選「事務所頁寫 10」，Duet v23.03 第 3 局：這裡寫 0、月結卡扣 10）：跟月結卡扣的同一個數字
  setTimeout(() => { const cv = document.getElementById('of5cv'); if (cv) cv.onclick = of5Click; }, 0);
  return `<div class="of5hs"><canvas id="of5cv" width="${OF5_W * 3}" height="${OF5_H * 3}" aria-label="事務所剖面圖，點一間看效果"></canvas></div>
    <button class="pb ns of5cl" data-of="clinic"><span class="of5ci">${IC('照顧', 3)}</span><span><b class="f16">村裡的診所・Lv ${cl}</b><small>${cl ? clWr(CLINIC.d[cl - 1].split('：')[1] || '') : '捐錢給診所：他受傷躺得少、看病便宜'}</small></span><i><i class="arr"></i></i></button>${smithyBtn().replace('data-b="sm_dn"', 'data-of="smithy"')}
    <div class="pb ns ofc f14 bzc offt">每月維護、開銷 ${up} 金・點一間看效果、升級</div>`; }
// ================= 村裡的診所：捐錢 =================
// §G2-薪 第 4、5 階段細跑第 5 條（方絢 12/23 看過順序表）：花下去以後剩的不夠月底發薪酬，小卡多一行紅字；照樣能按，不擋
const payShort = c => { const n = payNeed(); if (DKR.lock()) return `<div class="f14 cr bzc" style="color:#b03a30">${esc(DKR.lockTxt())}</div>`;   /* §G2-缺 */ return n > 0 && S.gold >= c && S.gold - c < n + upkeep() /* 月結先留每月開銷再發薪（payCan） */ ? `<div class="f14 cr bzc" style="color:#b03a30">月底要發薪酬 ${fmt(n)} 金，扣掉後會不夠</div>` : ''; };
const clLvMx = () => Math.min(CLINIC.max, officeMax('gym') * 3);   // 看事務所：平常 9 級，走到礦坑 12 級，走到海岸 15 級
const clWr = t => `<span class="clwr">${esc(t).replace(/ /g, '&nbsp;')}</span>`;   // §H3 方絢 12/26：診所的說明只在標點換行，不切開詞，數字和「折」「週」不分開
function clinicPop(){ const l = clinicLv(), mx = clLvMx(), c = clinicCost(l), nx = l < mx;
  ofPop(`<div class="bzhd"><span class="pb ns bzic">${IC('照顧', 4)}</span><div><b class="f16">Lv ${l}（最高 ${mx} 級）</b><span class="smlb"><i style="width:${l / CLINIC.max * 100}%"></i></span></div></div>
    <div class="pb ofc mtb smdn"><div><span>現在</span><b>${l ? clWr(CLINIC.d[l - 1]) : '還沒捐'}</b></div>${nx ? `<div><span>下一級</span><b>${clWr(CLINIC.d[l])}${l + 1 >= CLINIC.max ? '・名聲 +10' : ''}</b></div><div><span>捐</span><b>${fmt(c)} 金（不用維護費）</b></div>` : `<div><span>下一級</span><b>${l >= CLINIC.max ? '已經最高' : facWait().replace('升', '捐')}</b></div>`}</div>
    ${nx ? payShort(c) : ''}<div class="bzbt"><button class="pb au" data-of="donate" ${nx && S.gold >= c && !DKR.lock() ? '' : 'disabled'}>${l >= CLINIC.max ? '已經捐到最高' : nx ? (S.gold >= c ? `捐 ${fmt(c)} 金` : '錢不夠') : '還不能捐'}</button><button class="pb" data-of="no">先不要</button></div>`, CLINIC.n, '照顧'); }
function clinicDonate(){ const l = clinicLv(), c = clinicCost(l); if (l >= clLvMx() || S.gold < c || DKR.stop()) return;
  S.gold -= c; finAdd('office', -c); S.clinicLv = l + 1; S.clinicUp = { lv:l + 1, at:dk() };   // 診所外面施工一週（村子裡看得到工人）
  if (l + 1 >= CLINIC.max) addFame(10);
  ev('good', '診所', `你捐了 ${fmt(c)} 金給診所：${CLINIC.d[l]}`); closeMission(); renderAll(); }
{ const b0 = ofBtn; ofBtn = function(v){ if (v === 'clinic') { clinicPop(); return; } if (v === 'donate') { clinicDonate(); return; } return b0(v); }; }

// ================= 村裡的鐵匠鋪：捐錢（v22.53，開發者 12/17「跟診所一樣捐款」→「不用改房屋，改鐵砧顏色跟鐵鎚顏色就好」；方絢 12/26：30 級）　§E3-3 =================
const smLvMx = () => Math.min(SMITHY.max, officeMax('gym') * 6);   // 跟診所一樣看事務所：平常 18 級，走到礦坑 24 級，走到海岸 30 級
const smLvHi = lv => { const r = smLvRow(RAR.none, lv); return Math.round((r[2] + r[3] + r[4] + r[5]) * 1000) / 10; };   // 沒加好料時，做出菁英以上的機率
// 每一段的顏色（亮、中、暗），0＝原本的銀色
const SMCOL = [null, ['#b4ecac', '#5cb85c', '#2f7a3a'], ['#b4dcff', '#4f95e0', '#2a5a9a'], ['#dcbcf6', '#a06ad8', '#643a94'], ['#fff0a0', '#f2c14e', '#b07818'], ['#ffb4a4', '#ff5a48', '#a82418']];
const SMHAM = {};   // 換好顏色的鐵鎚圖示（每段一張）
function smHam(sc){ const t = smTier(), u = ART.ui['鐵匠']; if (!t || !u) return IC('鐵匠', sc);
  if (!SMHAM[t]) { SMHAM[t] = u[2]; const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = u[0]; c.height = u[1]; const x = c.getContext('2d'); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, u[0], u[1]), P = d.data, M = { c0cbdc:0, '8b9bb4':1, '52607c':2 }, C = SMCOL[t].map(h => [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16)));
      for (let k = 0; k < P.length; k += 4) { const h = [0, 1, 2].map(j => ('0' + P[k + j].toString(16)).slice(-2)).join(''); if (h in M) [P[k], P[k + 1], P[k + 2]] = C[M[h]]; }
      x.putImageData(d, 0, 0); SMHAM[t] = c.toDataURL(); document.querySelectorAll('img[data-smham]').forEach(e => { e.src = SMHAM[t]; }); }; im.src = u[2]; }
  return `<img class="ic" data-smham="1" src="${SMHAM[t]}" width="${u[0] * sc}" height="${u[1] * sc}" alt="鐵匠" draggable="false">`; }
function smithyBtn(){ const l = smithLv(); return `<button class="pb ns of5cl" data-b="sm_dn"><span class="of5ci">${smHam(3)}</span><span><b class="f16">村裡的鐵匠鋪・Lv ${l}</b><small>${l ? `做出菁英以上的機會 ${smLvHi(0)}% → ${smLvHi(l)}%` : '捐錢給老葛：更容易做出好裝備'}</small></span><i><i class="arr"></i></i></button>`; }
function smithyPop(){ const l = smithLv(), mx = smLvMx(), c = smithCost(l), nx = l < mx, A = smLvRow(RAR.none, l), B = smLvRow(RAR.none, l + 1), t1 = smTier(l + 1);
  // v22.66（12/18 討論決定 5、10）：機率表收進問號，畫面只留「下一級：好裝備多一點・要多少金」；按鈕不再寫一長串（原本「錢不夠（要 500 金）」會斷行）
  const row = r => [0, 1, 2, 3, 4].map(i => `${ICOL[i].n} ${Math.round(r[i] * 1000) / 10}%`).join('、');
  const pc = v => `${Math.round(v * 1000) / 10}%`, tip = `表:顏色,現在${nx ? ',下一級' : ''};${[0, 1, 2, 3, 4].map(i => `${ICOL[i].n},${pc(A[i])}${nx ? ',' + pc(B[i]) : ''}`).join(';')}#每升一級，好顏色更容易出現。`;   // 方絢 12/28「很亂」「寫 下一級」：五種顏色改成小表格（ui.js showTip 認「表:」）
  ofPop(`<div class="bzhd"><span class="pb ns bzic">${smHam(4)}</span><div><b class="f16">Lv ${l}（最高 ${mx} 級）<span${TIPA('問號', '捐了有什麼用', tip)}>${IC('問號', 2)}</span></b><span class="smlb"><i style="width:${l / SMITHY.max * 100}%"></i></span><small class="smlc">鐵砧、鐵鎚是${SMITHY.col[smTier(l)]}</small></div></div>
    <div class="pb ofc mtb smdn">${nx ? `<div><span>下一級</span><b>好裝備多一點${t1 !== smTier(l) ? `・鐵砧換${SMITHY.col[t1]}` : ''}${l + 1 >= SMITHY.max ? '・名聲 +10' : ''}</b></div><div><span>捐</span><b>${fmt(c)} 金</b></div>` : `<div><span>下一級</span><b>${l >= SMITHY.max ? '已經最高' : facWait().replace('升', '捐')}</b></div>`}</div>
    ${nx ? payShort(c) : ''}<div class="bzbt"><button class="pb au" data-of="sdonate" ${nx && S.gold >= c && !DKR.lock() ? '' : 'disabled'}>${nx ? (S.gold >= c ? `捐 ${fmt(c)} 金` : '錢不夠') : l >= SMITHY.max ? '已經捐到最高' : '還不能捐'}</button><button class="pb" data-of="no">先不要</button></div>`, SMITHY.n, '鐵匠'); }
function smithyDonate(){ const l = smithLv(), c = smithCost(l); if (l >= smLvMx() || S.gold < c || DKR.stop()) return;
  S.gold -= c; finAdd('office', -c); S.smithLv = l + 1;
  if (l + 1 >= SMITHY.max) addFame(10);
  ev('good', '鐵匠鋪', `你捐了 ${fmt(c)} 金給${smName()}：鐵匠鋪 Lv ${l + 1}${smTier(l + 1) !== smTier(l) ? `，招牌上的鐵砧換成${SMITHY.col[smTier(l + 1)]}` : ''}`); closeMission(); renderAll(); }
// 舊存檔的鐵匠鋪、診所等級換成新的算法（main.js migrate）後，紀錄寫一行，不跳卡
setInterval(() => { try { if (!S || !(S.smBack || S.clBack) || offline || typeof OFFP !== 'undefined' && OFFP || document.querySelector('#opCv')) return; const a = S.smBack, b = S.clBack; S.smBack = S.clBack = 0; if (b) ev('', '診所', `診所改成最高 ${CLINIC.max} 級，你捐過的 Lv ${b} 換成 Lv ${b * 3}，效果一樣`); if (a) ev('', '鐵匠鋪', `鐵匠鋪改成最高 ${SMITHY.max} 級，你捐過的 Lv ${a} 換成 Lv ${a * 2}，效果一樣`); } catch (e) { console.error(e); } }, 1500);
{ const b0 = ofBtn; ofBtn = function(v){ if (v === 'smithy') { smithyPop(); return; } if (v === 'sdonate') { smithyDonate(); return; } return b0(v); }; }
{ const r0 = rarOf; rarOf = function(sl, z, add){ return smLvRow(r0(sl, z, add)); }; }   // 打造的機率照鐵匠鋪等級往上推
{ const s0 = smithBtn; smithBtn = function(c){ if (c === 'dn') { smithyPop(); return; } return s0(c); }; }
// 鐵匠鋪外觀：房子不變，只有招牌上的鐵砧換顏色（招牌在圖上 x 28～34、y 24～28）
const SM_ANV = [[28, 24, 0], [29, 24, 0], [30, 24, 0], [31, 24, 0], [32, 24, 0], [33, 24, 0], [34, 24, 0], [28, 25, 1], [29, 25, 1], [30, 25, 1], [31, 25, 1], [32, 25, 1], [33, 25, 1], [34, 25, 1], [30, 26, 1], [31, 26, 1], [32, 26, 2], [30, 27, 1], [31, 27, 2], [29, 28, 1], [30, 28, 1], [31, 28, 1], [32, 28, 2]];
function smithProps(ix, iy){ const t = smTier(); if (!t) return; const C = SMCOL[t]; SM_ANV.forEach(([x, y, k]) => { ctx.fillStyle = C[k]; ctx.fillRect(ix + x, iy + y, 1, 1); }); }

// ================= 每一級的事（v22.16，開發者 12/15 一間一間定的） =================
const of5Fr = (ex) => S.npcs.filter(n => n.alive && !n.dark && n.aff >= 50 && !['rival', 'rival2', 'pupil'].includes(n.role) && n.id !== ex && !GMP[n.id] /* 公會長、金老闆不來後院對打 */ && !((n.sick || 0) > dk()));
// 收工後的新去處：交誼廳打牌（2 級）、來事務所睡沙發（3 級）、後院練習（訓練場 1 級）
Object.assign(LZ, {
  lchat: { n:'約朋友來交誼廳', g:['office', 1], txt:z => `在事務所交誼廳和${z.nm}${z.nm2 ? '、' + z.nm2 : ''}喝酒打牌` },
  sofa:  { n:'來事務所待一晚', g:['office', 1], txt:() => '壓力好大，來事務所交誼廳的沙發待著' },
  ytrain:{ n:'在後院練習',     g:['oyard', 0, V_BASE - 3] /* 院子裡（OYD_Y） */, txt:z => z.vs2 ? `在事務所後院跟${z.vs2}對打` : '在事務所後院練習' },
});
Object.assign(LZ_SAY, { lchat:['約了朋友來事務所打牌', '今晚交誼廳見'], sofa:['……今晚想待在事務所', '回家也睡不著'], ytrain:['去後院練一下', '木樁等我'] });
{ const p0 = lzPick; lzPick = function(h){ const z = p0(h), L = k => S.office[k] || 0;
    if (L('lounge') >= 3 && h.stress > 70 && chance(.5)) return { k:'sofa', id:null, nm:'' };
    if (z.k === 'chat' && L('lounge') >= 2 && chance(.5)) { z.k = 'lchat'; if (L('lounge') >= 4) { const f2 = pick(of5Fr(z.id)); if (f2) { z.id2 = f2.id; z.nm2 = f2.name; } } }
    if (z.k === 'train' && !z.vs && L('gym') >= 1 && !(S.f5P || []).some(x => x.f === 'gym') /* 後院還蓋著布，等揭幕 */ && chance(.7)) { z.k = 'ytrain'; if (L('gym') >= 3) { const p = (S.npcs || []).find(n => n.alive && n.role === 'merc' && n.aff >= 40 && !((n.sick || 0) > dk())) || pick(of5Fr()); if (p && chance(.5)) { z.vs2 = p.name; z.vsId = p.id; } } }
    return z; }; }
{ const s0 = lzSettle; lzSettle = function(h, z){ const L = k => S.office[k] || 0;
    if (z.k === 'lchat' && !offline) { adj('mood', 5); adj('stress', -6); affAdd(z.id, 5); if (z.id2) affAdd(z.id2, 4); if (L('lounge') >= 3 && dw(h, 'eating')) adj('mood', 2); return; }
    if (z.k === 'sofa' && !offline) { adj('stress', -12); adj('mood', 3); h.sofa = dk(); return; }
    if (z.k === 'ytrain' && !offline) { if (!lgTr(h)) gainExp(2 + (L('gym') >= 2 ? 1 : 0)); /* §I2-3i */ adj('sta', L('gym') >= 4 ? -2 : -5); adj('stress', 1); if (z.vsId) affAdd(z.vsId, 3);
      if (S.pupil && L('gym') >= 3) S.pupil.xp = (S.pupil.xp || 0) + .05; return; }
    return s0(h, z); }; }
{ const n0 = lzNow; lzNow = function(h){ const z = lzOn(h); if (z && z.k === 'boss' && (z.dk || (z.meal ? 'meal' : 'drink')) === 'drink' && (S.office.lounge || 0) >= 1) return ['office', 1]; return n0(h); }; }
{ const t0 = LZ.boss.txt; LZ.boss.txt = z => V.inside !== 'tavern' && (z.dk || (z.meal ? 'meal' : 'drink')) === 'drink' && (S.office.lounge || 0) >= 1 ? '在事務所交誼廳和老闆喝一杯' : t0(z); }
{ const d0 = dateSettle; dateSettle = function(h){ const d = h.date; d0(h); if (d && d.k === 'drink' && (S.office.lounge || 0) >= 3 && !offline) { adj('mood', 4); sys('（你在交誼廳的爐灶煮了宵夜）'); } }; }
// 每個月（officeTick 之後）：情報站眼線、招待所客人、年度派對、院內比武、診所免費治舊傷
{ const o0 = officeTick; officeTick = function(){ const was = S && S.ofDay; o0(); if (!S || !H() || was === S.day || S.ofDay !== S.day) return; try { of5Month(H()); } catch (e) { console.error(e); } }; }
function of5Month(h){ const L = k => S.office[k] || 0, mo = S.day % 12, yr = Math.floor(S.day / 12);
  try { rmRoyalRoll(); rmScoutRoll(); } catch (er) { console.error(er); }   /* §業-級：貴族派人來（SS）、公會主動給偵察守門 */
  if (L('intel') >= 2 && chance(.35)) { const n = pick(of5Fr()); const ks = Object.keys(BIZ).filter(k => !bzLock(k) && k !== 'under');
    if (n && ks.length) { const k = pick(ks); bzS(k).v = Math.min(100, bzS(k).v + 1); S.eyeAt = dk(); ev('good', '眼線', `${n.name}跑來事務所說：「我幫你在${BIZ[k].n}那邊說了好話。」（跟${BIZ[k].n}的交情 +1）`); } }
  const fam6 = !!(S.vb && S.vb.g);   /* §H3-6：他的家人正住在招待所，客戶先不來 */
  if (!fam6 && L('guest') >= 2 && chance(.15)) { const ks = Object.keys(BIZ).filter(k => !bzLock(k) && k !== 'under' && famLv(bzS(k).v) >= 2);
    if (ks.length) { const k = pick(ks), z = Math.min(typeof topZ === 'function' ? topZ() : 0, 6); const o = bzOffer(k, 5, z, 0, 1, 1, `${BIZ[k].n}親自帶來的案子`, { payX:GR_NUM.S.guest, sp:'S', until:S.day + 3, gvNo:1 /* 他們自己派人來的，不算伯爵託付的 */ });
      if (o) { S.offers.push(o); S.gStay = { until:dk(), k, rich:['noble', 'mer'].includes(k) ? 1 : 0 }; ev('good', '招待所', `${bizWho(k)}自己上門，住進招待所，帶來一件 S 級案子（在委託板上）`); } } }
  if (!fam6 && L('guest') >= 4 && chance(.1)) { const z = Math.min(typeof topZ === 'function' ? topZ() : 0, 6); const o = bzOffer('mer', 5, z, 0, 1, 1, '外國客戶帶來的案子', { payX:GR_NUM.S.far, sp:'S', until:S.day + 3 });
    if (o) { S.offers.push(o); S.gStay = { until:dk(), k:'mer', rich:1, far:1 }; ev('good', '招待所', '一位外國客戶住進招待所，帶來國外的案子（在委託板上）'); } }
  if (L('lounge') >= 5 && mo === 11 && S.partyY !== yr) { S.partyY = yr; S.npcs.forEach(n => { if (n.alive && !['rival', 'rival2'].includes(n.role)) n.aff = clamp(n.aff + 4, 0, 100); }); adj('mood', 10); adj('stress', -10);
    ev('good', '派對', `年底在事務所交誼廳辦了派對，全村的人都來了（大家的交情 +4）`); S.lgParty = dk(); }
  // 院內比武：7 月初辦。他受傷躺著、不在村子、罷工，就等他好了、回來了的下個月初再補辦；到 12 月初還不行，今年不辦（方絢 12/25「照表改」）。S.boutW＝哪一年在等他
  if (L('gym') >= 5 && S.bout !== yr && (mo === 6 || mo > 6 && S.boutW === yr)) { const bed = h.act === 'bed' || h.bedDays > 0 || !!h.hw, sick = '還在' + bedN(h), can = !bed && !['gone', 'private', 'visit', 'dying', 'dead', 'retired', 'left', 'camp', 'strike', 'slack'].includes(h.act) && !h.campOut && (offline || heroMapRaw(h) === 'vil');
    if (can) { S.bout = yr; S.boutW = null; const win = chance(.55 + Math.min(.3, h.lv * .02)); addFame(win ? 15 : 5); adj('mood', win ? 8 : -2);
      ev('good', '院內比武', win ? `事務所後院辦了比武，村民圍著看，${h.name}打贏了（名聲 +15）` : `事務所後院辦了比武，${h.name}這次輸了，大家還是玩得很開心（名聲 +5）`); }
    else if (mo === 11) { S.bout = yr; S.boutW = null; ev('', '院內比武', `${h.name}${bed ? sick : '沒空參加'}，今年的院內比武不辦了`); }
    else if (S.boutW !== yr) { S.boutW = yr; ev('', '院內比武', bed ? `${h.name}${sick}，院內比武等他好了再辦` : heroMapRaw(h) === 'vil' && h.act !== 'visit' && h.act !== 'gone' ? `${h.name}現在沒辦法參加，院內比武等他有空再辦` : `${h.name}不在村子，院內比武等他回來再辦`); } }
  const fy = clinicFreeY(); if (fy && (S.clinicFree == null || yr - S.clinicFree >= fy) && (hasP(h, 'scar') || hasP(h, 'side')) && !careHas('crehab') && careFree(h)) { const pf = S.clinicFree ?? null; S.clinicFree = yr; careQ('crehab', { paid:0, free:1, pf /* 沒做成就還回去（care.js careRefund） */ }); ev('good', '診所', '診所說這次免費幫他做復健（事務所捐的）'); }
}
// 招待所 5 級：故事線最後一章，神秘客人上門（一條線一次）
function stMyst(sit){ if (!S || (S.office.guest || 0) < 5) return;
    for (const k in STORY) { const s = stS(k), D = STORY[k]; if (s.on && (!s.op || k === sit) /* §故-2-3-演：開頭演過才來；sit 在伯爵家一次演完的章 */ && s.ch === D.ch.length - 1 && !s.myst) { s.myst = 1; S.gStay = { until:dk() + 1, myst:1 }; addFame(10);
      ev('good', '神秘客人', `一位戴兜帽的客人住進招待所頂樓套房，留下一句：「${D.n}的最後一章，我也在看著。」（名聲 +10）`); break; } } }
{ const s0 = stTick; stTick = function(){ s0(); stMyst(); }; }   // 每個月初看一次；整頁動畫的那幾條，開頭演完交出委託時也看一次（storyplay.js stvGive），不然當月做完就錯過了
// ================= 村子裡看得到 =================
// 後院練習：他站在事務所旁邊揮武器（跟鬥技場自主練習同一套動作）
{ const a0 = arenaMode; arenaMode = function(h){ const r = a0(h); if (r) return r; if (heroMap(h) === 'vil' && !V.inside && !V.mv && V.x != null && lzAt(h, 'ytrain')) return { kind:'train', fight:!lsRest() /* §I2-3h 練腳步、喝水、喘口氣那幾段不揮，時鐘照樣放慢 */ }; return null; }; }
// §H3-2 診所外觀：每 3 級做好一樣，中間兩級先看到做一半的（床架、床墊、病床…）；剛捐的那週旁邊有工人在敲
function clinicProps(ix, iy, w, hgt, now){ const l = clinicLv(), O = '#3f2631', R = (c, x, y, a, b) => { ctx.fillStyle = c; ctx.fillRect(Math.round(ix + x), Math.round(iy + y), a, b); }, hr = hourOf();
  if (l >= 1) { R(O, -12, hgt - 7, 12, 5); R(l >= 3 ? '#ffffff' : l === 2 ? '#9fb4cc' : '#b07848', -11, hgt - 6, 10, 3); if (l >= 3) R('#d4dce6', -11, hgt - 6, 3, 2); R(O, -11, hgt - 2, 1, 2); R(O, -2, hgt - 2, 1, 2); }   // 1 床架、2 床墊、3 門口多一張病床
  if (l >= 4) { R(O, -26, hgt - 12, 11, 12); R('#b07848', -25, hgt - 11, 9, 10); R(O, -25, hgt - 6, 9, 1); [['#de4646', -24], ['#6fcf97', -21], ['#5ca0e8', -18]].forEach(([c, x]) => { if (l >= 5) R(c, x, hgt - 10, 2, 3); if (l >= 6) R(c, x, hgt - 5, 2, 3); }); }   // 4 空藥櫃、5 補一半、6 藥櫃補滿
  if (l === 7) { R(O, w, hgt - 5, 20, 5); R('#b8b0a4', w + 1, hgt - 4, 18, 3); [2, 9, 16].forEach(x => { R(O, w + x - 1, hgt - 18, 4, 14); R('#b07848', w + x, hgt - 17, 2, 12); }); }   // 7 復健室的地基和木柱
  if (l === 8) { R(O, w, hgt - 18, 20, 18); R('#e8eef4', w + 1, hgt - 17, 18, 17); R('#cdd6e0', w + 1, hgt - 12, 18, 1); R('#cdd6e0', w + 1, hgt - 6, 18, 1); R(O, w + 4, hgt - 14, 11, 8); R('#6a5a60', w + 5, hgt - 13, 9, 6); }   // 8 牆砌好，還沒有屋頂和窗戶
  if (l >= 9) { R(O, w, hgt - 22, 20, 22); R('#e8eef4', w + 1, hgt - 21, 18, 21); R('#5a9a5a', w - 1, hgt - 25, 22, 4); R(O, w - 1, hgt - 25, 22, 1);   // 9：旁邊加蓋復健室
    R(O, w + 4, hgt - 17, 11, 8); R(hr >= 18 ? '#ffd27a' : '#9fd0ff', w + 5, hgt - 16, 9, 6); R(O, w + 9, hgt - 16, 1, 6); }
  if (l >= 10) { const x = Math.round(w / 2) + 17, y = hgt; R('rgba(0,0,0,.2)', x - 1, y - 1, 13, 2); R(O, x + 8, y - 14, 4, 14); R('#5ca0e8', x + 9, y - 13, 2, 7); R(O, x, y - 7, 11, 4); R('#8cc4f4', x + 1, y - 6, 8, 2); R(O, x, y - 3, 2, 3);   // 10 看診的椅子
    if (l >= 11) { R(O, x, y - 13, 8, 7); R('#b04a3a', x + 1, y - 12, 6, 5); R('#ffffff', x + 3, y - 12, 2, 5); R('#ffffff', x + 2, y - 10, 4, 1); R(O, x + 2, y - 15, 4, 1); R(O, x + 2, y - 14, 1, 1); R(O, x + 5, y - 14, 1, 1); } }   // 11 醫生的包包（請到醫生以後也留著，他站旁邊）
  if (l >= 12 && hr >= 8 && hr < 18) { const b = Math.floor(now / 900) % 2, x = w / 2 + 12, y = hgt;   // 12：多請一位醫生，白天站在門口
    R('rgba(0,0,0,.2)', x - 4, y - 1, 8, 2); R(O, x - 3, y - 4, 2, 4); R(O, x + 1, y - 4, 2, 4); R(O, x - 4, y - 11 + b, 8, 8); R('#ffffff', x - 3, y - 10 + b, 6, 6); R(O, x - 4, y - 17 + b, 8, 7); R('#ffd6aa', x - 3, y - 16 + b, 6, 5); R('#3f2631', x - 3, y - 16 + b, 6, 2); }
  if (l >= 13) { const x = w / 2 - 14, y = 2; R(O, x, y, 28, 8); R(l >= 14 ? '#f2c14e' : '#b07848', x + 1, y + 1, 26, 6); if (l >= 15) { ctx.fillStyle = O; ctx.font = '5px Cubic11'; ctx.textBaseline = 'middle'; ctx.fillText(`${agName()}事務所捐`.slice(0, 7), ix + x + 2, iy + y + 4.5); } }   // 13 木頭招牌、14 漆成金色、15 掛事務所的名字
  const u = S.clinicUp; if (u && u.at === dk() && hr >= 7 && hr < 19) { const k = Math.floor(now / 250) % 2, x = -36, y = hgt;   // 剛捐：工人在旁邊敲
    R(O, x - 3, y - 4, 2, 4); R(O, x + 1, y - 4, 2, 4); R(O, x - 4, y - 11, 8, 8); R('#e09a50', x - 3, y - 10, 6, 6); R(O, x - 4, y - 17, 8, 7); R('#ffd6aa', x - 3, y - 16, 6, 5); R('#f2c14e', x - 5, y - 18, 10, 3);
    R(O, x + 3, y - (k ? 16 : 10), 2, 6); R('#8a8a9a', x + 3, y - (k ? 18 : 11), 5, 3); R('#b07848', x + 6, y - 6, 10, 6); R(O, x + 6, y - 6, 10, 1); }
}
// 在事務所裡的時候，門口上方的表情：喝一杯、打牌開心，睡沙發想睡
{ const e0 = insideEmo; insideEmo = function(h){ if (V.inside === 'office') { const z = lzOn(h); if (z && (z.k === 'lchat' || z.k === 'boss')) return '開心'; if (z && z.k === 'sofa') return '想睡'; } return e0(h); }; }

// ================= 村子地圖上的後院（開發者 12/16 圈事務所右邊那塊草地，草圖 草圖_村子地圖上的後院_v2.png 選「只留木樁和靶」） =================
//   木籬圍一塊地：1 級木樁、2 級起多一個靶、5 級掛彩旗；他練習時走進院子裡、站在木樁旁邊揮劍，對練的人、徒弟也在院子裡（地圖上別處就不畫他們，見 map.js guestIds）
//   12/23（方絢「在事務所後院練習，也是一樣的狀況」：原本他站在籬笆前的路上）：籬笆退到後面和兩側、前面開口，院子往裡加深；從左到右＝你（陪他時）、他、木樁、徒弟
const OYD_W = 52, OYD_H = 17, OYD_D = 32, OYD_Y = V_BASE - 3;   // 院子多寬；他站在第幾格、木樁在第幾格；院子裡腳踩的高度
const oydX0 = () => { if (!S || !S.office) return null; const b = VSLOTS.find(b => b.k === 'office'); if (!b) return null; const F = BFRONT[fName('office', 0, ofStage())]; if (!F) return null; return Math.round(b.x + (b.w - F[0]) / 2) + F[0] + (facLv('guest') ? 18 : 2) + (facLv('intel') ? 17 : 0); };   // 招待所小屋、鴿子信箱再過去
Object.defineProperty(VD, 'oyard', { get(){ const x = oydX0(); return x == null ? VD.office : x + OYD_H; }, enumerable:false, configurable:true });   // 他練習時站的地方（院子裡、木樁左邊）
Object.defineProperty(VT, 'oyard', { get(){ return VT.office || 0; }, enumerable:false, configurable:true });
// 今晚排了後院練習：對練的人、徒弟從排好那刻起就在後院等他（跟 map.js guestIds 把他們從路上收走用同一個條件）
function oydWho(){ const h = H(), z = h && lzOn(h); if (!z || z.k !== 'ytrain') return {}; const lv = facLv('gym');
  const sp = z.vs2 && lv >= 3 ? (z.vsId && npc(z.vsId) && npc(z.vsId).alive ? npc(z.vsId) : vcP({ n:z.vs2, cl:'#6a3a3a', sex:'m', age:30 })) : null;
  const pp = lv >= 3 && S.pupil && S.pupil.id && facLv('dorm') && typeof pupilN === 'function' ? pupilN() : null;
  return { sp, pp:pp && pp.alive ? pp : null }; }
const oydIds = () => { const W = oydWho(), a = []; if (W.sp && W.sp.id) a.push(W.sp.id); if (W.pp) a.push(W.pp.id); return a; };
const oArmV = p => p.cls ? p : Object.assign({}, p, { cls:'warrior' });
// 泥土地、後面和兩側的木籬、靶、彩旗（外框兩格粗）；behind＝畫在籬笆後面的人
function oydYard(g, now, behind){ const lv = facLv('gym'), x0 = oydX0(), gy = V_BASE + VOFF[VT.office || 0] + 2;
  const O = '#3f2631', R = (c, x, y, a, b) => { g.fillStyle = c; g.fillRect(Math.round(x0 + x), Math.round(gy + y), a, b); }, circ = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x0 + x, gy + y, r, 0, 7); g.fill(); }, W = OYD_W, B = -16;   // B：後面那排籬笆的腳
  R(O, -2, B - 2, W + 4, 2 - B); R('#b8925e', 0, B - 1, W, 2 - B); R('#c9a572', 0, B + 5, W, 3); [[5, -11], [14, -4], [23, -8], [38, -3], [47, -10], [30, -12], [10, -8], [44, -6]].forEach(([x, y]) => R('#a07c4a', x, y, 2, 1)); [[8, -2], [27, -3], [41, -8]].forEach(([x, y]) => R('#d8b888', x, y, 3, 1));
  if (behind) behind(gy + B - 3);
  if (lv >= 2) { const tx = 3, ty = B - 20; R(O, tx - 2, ty + 4, 4, 16); R('#8a5a34', tx - 0.5, ty + 6, 1, 12); circ(tx, ty, 7, O); circ(tx, ty, 5, '#f4eee0'); circ(tx, ty, 3.8, '#e84537'); circ(tx, ty, 2.5, '#f4eee0'); circ(tx, ty, 1.2, '#e84537'); }   // 靶
  R(O, -2, B - 11, W + 4, 5); R(O, -2, B - 5, W + 4, 5); for (let i = -2; i <= W - 3; i += 7) R(O, i, B - 14, 5, 15);
  R('#b07848', 0, B - 9, W, 1); R('#b07848', 0, B - 3, W, 1); for (let i = -2; i <= W - 3; i += 7) R('#d8b080', i + 2, B - 12, 1, 12);
  [-2, W - 3].forEach(x => { R(O, x + 1, B - 6, 3, 14); [B + 8].forEach(y => { R(O, x, y - 9, 5, 14); R('#d8b080', x + 2, y - 7, 1, 11); }); });   // 兩側往前拉一根柱子，前面留給人走進來
  if (lv >= 5) { R(O, -1, B - 35, W + 2, 2); for (let x = 0; x < W; x += 7) { const c = ['#e84537', '#f7c94a', '#6eaadc', '#8cc8ec'][(x / 7 | 0) % 4], sw = Math.floor(now / 400 + x) % 2, fy = gy + B;   // 彩旗（比武那年的級數）會飄
    g.fillStyle = O; g.beginPath(); g.moveTo(x0 + x - 1, fy - 34); g.lineTo(x0 + x + 6, fy - 34); g.lineTo(x0 + x + 2.5 + sw * .5, fy - 27); g.fill(); g.fillStyle = c; g.beginPath(); g.moveTo(x0 + x + 1, fy - 33); g.lineTo(x0 + x + 4, fy - 33); g.lineTo(x0 + x + 2.5 + sw * .5, fy - 29.5); g.fill(); }
    [-1, W - 1].forEach(x => R(O, x, B - 35, 2, 24)); } }   // 掛彩旗的兩根竿子
// 木樁固定在院子裡（他或徒弟打到會晃）；自己練時跟他同一排，有人對練時立在兩個人後面
const oydDY = () => V_BASE + VOFF[VT.office || 0] - 5;
function oydDummy(g, A, nudge){ const x = Math.round(oydX0() + OYD_D + (nudge ? -1 : 0)), y = oydDY(); if (A && A.solo) return arDummy(x, y, A.L, A.c, g);   // §D1-5-2：閃白、往後倒再晃回來（arenafx.js）
  const v = rideCanvas('dummy', 'room'); g.drawImage(v, Math.round(x - v.width / 2), y + 1 - v.height); }
function oydDraw(now){ const lv = facLv('gym'), x0 = oydX0(); if (!lv || x0 == null) return; const t = VT.office || 0, yW = OYD_Y + VOFF[t];
  const hw = 180 / cam.z; if (x0 + OYD_W + 40 < cam.x - hw - 30 || x0 - 30 > cam.x + hw + 30) return;   // 不在畫面附近就不畫（自己判斷，不跟著事務所那棟一起被擋掉）
  const h = H(), tr = !!h && lzAt(h, 'ytrain'), W = oydWho(), AR = arenaRound(now, 'train'), af = tr && arFight(h), A5 = af ? arVil(h, now, af) : null, hitP = W.pp && !W.sp && tr && ((AR.p + .25) % 1) > .2 && ((AR.p + .25) % 1) < .42;
  oydYard(ctx, now, W.pp && W.sp ? y => drawSprite(ctx, oArmV(W.pp), x0 + OYD_D + 13, y, false, now, { moving:false, left:true, noEmo:true }) : null);   // 有人對練時，徒弟站在籬笆後面看，不擠進兩個人中間
  oydDummy(ctx, A5, hitP);
  // 對練的人站在他對面（他到了才出手，還沒到就站著等）；自己練時，徒弟在木樁另一邊一起打
  if (W.sp) { if (A5) { lsYvAt(h, A5); arenaGuest(now, oArmV(W.sp), yW); } else if (lsYvPal(oArmV(W.sp), x0 + OYD_H, yW, now)) {} /* §I2-3h 停下來喘口氣、道謝 */ else drawSprite(ctx, oArmV(W.sp), x0 + OYD_H + (RANGED(h) ? 29 : 28), yW, false, now, { moving:false, left:true, noEmo:true }); }
  else if (W.pp) drawSprite(ctx, oArmV(W.pp), x0 + OYD_D + 14, yW, false, now, Object.assign({ moving:false, left:true, noEmo:true }, tr ? { atkT:AR.t0 + 250 } : {})); }
// 左上小格子（agwalk.js agcVil）：同一塊院子；沒在打的時候木樁也在，打的那下由 arFoeMini 畫
function oydMini(g, x, hw, now){ const x0 = oydX0(); if (!facLv('gym') || x0 == null || x0 > x + hw || x0 + OYD_W < x - hw) return; oydYard(g, now); const h = H(), af = h && lzAt(h, 'ytrain') && arFight(h), A = af ? arVil(h, now, af) : null; if (!A || !A.solo) oydDummy(g, null);
  const W = oydWho(), y = OYD_Y + VOFF[VT.office || 0], o = { moving:false, left:true, noEmo:true }; if (W.sp && !A) drawSprite(g, oArmV(W.sp), x0 + OYD_H + 28, y, false, now, o); else if (W.pp && !W.sp) drawSprite(g, oArmV(W.pp), x0 + OYD_D + 14, y, false, now, o); }
{ const e0 = vilExtras; vilExtras = function(now){ e0(now); try { if ((VT.office || 0) === 0) oydDraw(now); } catch (e) { console.error(e); } }; }   // 跟大街同一層、畫在房子前面一起
{ const p0 = officeProps; officeProps = function(ix, iy, w, hgt, now){ p0(ix, iy, w, hgt, now); try { if ((VT.office || 0) !== 0) oydDraw(now); } catch (e) { console.error(e); } }; }
{ const w0 = vWalkTxt; vWalkTxt = function(h){ const t = w0(h); if (t === '走去') { const g = vilGoal(h); if (g && g[0] === 'oyard') return '走去事務所後院'; } return t; }; }
{ const o0 = openPop; openPop = function(...a){ const B = $('mBox'); if (B) B.style.minHeight = ''; return o0.apply(this, a); }; }   // v22.53：每次開新的小卡先放掉做藥水、強化動畫撐住的高度（craftfx.js cfxRun 會再撐回去；放這裡是因為 sim.js 比 craftfx.js 晚載入）
