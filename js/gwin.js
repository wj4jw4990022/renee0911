// §F3-守 §C2 §任-1a-2　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// v22.48（開發者 12/17 試跑第三題選甲「打贏有過場」；×10 是測試用，不做自動變慢；草圖 docs/草圖/草圖_打倒守門勝利畫面.png 全照推薦甲）：
//   ① 最後一下：時鐘停 0.3 秒（頓格）、整個畫面白閃、守門頭上冒大大的「!」、鏡頭往他們兩個拉近
//   ② 守門倒下（照原本 GDIE 的倒法）、碎片散一地（v23.09 起每區照守門換，GW_BITS）、寶箱和鑰匙從牠身上跳出來；畫面中間刷出紅色橫幅「打倒了！」停 2 秒收掉
//   ③ 鏡頭移到這一區最右端的出口：擋路的柵門往兩邊拉開、塵土揚起；他說一句（照個性），鏡頭回到他身上。全部約 6 秒，點一下畫面可以跳過
//   柵門平常就畫在還沒開的出口（下一區還沒開＝路還沒通）
let GWIN = null;   // 只在記憶裡：{ z, x, y, tk:最後一下打中的時間, pk:這一區的代號, sx, sy:出口的位置 }
// v23.14（細跑第 18 條，方絢 12/23）：看板停 2 秒、完全收掉（3.4 秒）→ 鏡頭才移到新路，柵門在正中間慢慢打開（4.6）→ 路牌完整（5.4～7.2）→ 鏡頭回他身上（7.3）→ 他說話（7.8）
const GW_MOVE = 3.6, GW_OPEN = 4.6, GW_BACK = 7.3, GW_SAY = 7.8;
const GW_END = 8.4, GW_CAP = 3.6, GW_CAPE = 8;   // GW_CAP～GW_CAPE：打贏森林守門，橫幅收掉以後鏡頭切到王都看城門打開（§K0-3 方絢 12/22 看過草圖）
const gwCap = () => !!GWIN && GWIN.z === 1, gwEnd = () => gwCap() ? 9.6 : GWIN && GWIN.sx == null ? 6.2 /* 出口不在旁邊：沒有新路可看 */ : GW_END;
const gwPk = z => Object.keys(KZ).find(k => KZ[k] === z), gwGo = z => { const pk = gwPk(z); return !!pk && (EXITS[pk] || []).some(k => KZ[k] === z + 1); };   // 這一區的出口直接通到下一區（草原→森林），才畫柵門、鏡頭才移過去
const gwP = now => GWIN ? (now - GWIN.tk) / 1000 : -9;
function gwStart(h, T, fx){ if (offline) return; BUB.q = []; BUB.cur = null;   /* 勝利畫面出來前，頭上還沒講完的別件事先收掉（第一二階段細跑 12/22） */ const z = T.z, pk = gwPk(z);
  GWIN = { z, x:T.x, y:T.y, tk:(fx ? fx.t + fxDly(fx) * 1000 : performance.now()) + 220, left:h.x < T.x, pk, sx:gwGo(z) ? signX(pk) : null, sy:WROAD(), said:0 }; }
// 第 4、5 階段細跑第 4 條（方絢 12/23 看過順序表）：打贏剛好升到 15、30、45 級，轉職那題（和別的問題）先排著，等慶祝演完、他說完「過去了！」、收工看板收掉才問；點一下跳過慶祝也一樣（sim.js ask、qNext）
let GW_ASK = 0;
const gwHold = () => !offline && (!!GWIN || performance.now() < GW_ASK || !!RES && !!RES.mini && gateHm(H()));
// 時鐘：頓格的 0.3 秒停住，之後到演完都放慢（main.js slowMul）
function gwSlow(){ const p = gwP(performance.now()); if (!GWIN || p < -1) return null; if (p > gwEnd()) { gwSay(); GWIN = null; return null; }   /* v22.53：沒在看草原也要跳「開放了」 */ return p >= 0 && p < .3 ? 0 : 1 / 3; }
// 鏡頭（map.js worldCam）：先拉近他和守門，再移到出口，最後交還
function gwCam(h, now){ const p = gwP(now); if (!GWIN || p < 0) return null; { const c = gwCap() && p >= GW_CAP && p < GW_CAPE; if (c !== !!GWIN.cap) { GWIN.cap = c; cam.snap = 1; scnFade(); } }   // 切到王都、切回來：跟換場景一樣暗一下、直接跳過去
  if (gwCap() && p >= GW_CAP && p < GW_CAPE) return [CAP.x1 - 60, CAPG[0] - 34, 360 / 160]; if (p > GW_BACK) return null; const z0 = Math.max(360 / 160, SH / (VH + 3 * DH + 40));
  if (p < GW_MOVE || GWIN.sx == null) return p > (GWIN.sx == null ? 4.2 : 99) ? null : [(h.x + GWIN.x) / 2, GWIN.y - 10, z0 * 1.25];
  return [GWIN.sx - 64, GWIN.sy, z0]; }
const gwPan = () => { const p = gwP(performance.now()); return !!GWIN && GWIN.sx != null && p >= GW_MOVE; };   // 鏡頭正看著新路
// 小東西：寶箱、鑰匙（外框兩格粗）
function gwChest(x, y){ x = Math.round(x); y = Math.round(y); const o = '#3f2631';
  ctx.fillStyle = o; ctx.fillRect(x - 7, y - 10, 14, 11); ctx.fillStyle = '#9a5a2a'; ctx.fillRect(x - 5, y - 8, 10, 7); ctx.fillStyle = '#f2c14e'; ctx.fillRect(x - 5, y - 6, 10, 1); ctx.fillRect(x - 1, y - 6, 2, 3); }
function gwKey(x, y){ x = Math.round(x); y = Math.round(y); ctx.fillStyle = '#3f2631'; ctx.fillRect(x - 5, y - 5, 12, 6); ctx.fillStyle = '#f2c14e'; ctx.fillRect(x - 3, y - 3, 3, 2); ctx.fillRect(x, y - 3, 5, 1); ctx.fillRect(x + 3, y - 2, 1, 1); }
// 出口的柵門：下一區還沒開就擋著；演出時往兩邊拉開（wild.js 畫路標的地方叫）
function gwFence(z, x, G0){ const p = GWIN && GWIN.z === z ? gwP(performance.now()) : -9, opening = p > -1;
  if (!gwGo(z) || (!opening && zoneOpen(z + 1))) return; const k = opening ? clamp((p - GW_OPEN) / .9, 0, 1) : 0; if (k >= 1 && p > GW_BACK) return;
  x = Math.round(opening ? x - 64 : x + 10);   // v23.14：演出時柵門畫在畫面中間（鏡頭停在這一區的最右邊，再過去就是別的地方）；平常擋在最邊上的出口
  const o = '#3f2631', w = 13, h = 22, d = Math.round(k * 16);
  [[-1, x - w - d], [1, x + d]].forEach(([s, bx]) => { ctx.fillStyle = o; ctx.fillRect(bx - 2, G0 - h - 2, w + 4, h + 3);
    ctx.fillStyle = '#8b6436'; for (let i = 0; i < 3; i++) ctx.fillRect(bx + i * 5, G0 - h, 3, h); ctx.fillStyle = '#a8784a'; ctx.fillRect(bx, G0 - h + 5, w, 2); ctx.fillRect(bx, G0 - 7, w, 2);
    ctx.fillStyle = '#3c8c46'; for (let j = 0; j < h; j += 4) ctx.fillRect(bx + (j / 4 % 3) * 4, G0 - h + j, 3, 2); ctx.fillStyle = '#74c058'; for (let j = 2; j < h; j += 6) ctx.fillRect(bx + ((j + 2) / 6 % 3) * 4 + 1, G0 - h + j, 2, 1); });
  if (k > 0 && k < 1 || (opening && p >= GW_OPEN && p < GW_OPEN + 1.3)) { const a = clamp((p - GW_OPEN) / 1.3, 0, 1); ctx.globalAlpha = .55 * (1 - a);   // 塵土
    for (let i = 0; i < 8; i++) { ctx.fillStyle = '#e9dcc0'; ctx.fillRect(Math.round(x - 18 + i * 5 + a * (i - 3.5) * 4), Math.round(G0 - 3 - a * 6 - (i % 3) * 2), 4, 3); } ctx.globalAlpha = 1; }
  if (opening && p > 5.4 && p < 7.2) { ctx.font = fz(8) + 'px Cubic11, sans-serif'; const t = `往${ZONES[Math.min(6, z + 1)].n}的路開了！`, tw = ctx.measureText(t).width, ty = Math.round(G0 - h - 18 - Math.min(1, (p - 5.4) * 3) * 4);
    ctx.fillStyle = o; ctx.fillRect(Math.round(x - tw / 2 - 5), ty - 9, Math.ceil(tw) + 10, 13); ctx.fillStyle = '#fff8e4'; ctx.fillRect(Math.round(x - tw / 2 - 3), ty - 7, Math.ceil(tw) + 6, 9); ctx.fillStyle = o; ctx.fillText(t, Math.round(x - tw / 2), ty); } }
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
  if (p > .8 && p < 3) { const t = clamp((p - .8) / .6, 0, 1), arc = Math.sin(t * Math.PI) * 22;   // 寶箱、鑰匙跳出來落地，閃一下
    gwChest(G.x + d * (6 + 12 * t), G.y + 4 - arc); gwKey(G.x + d * (2 + 22 * t), G.y - 2 - arc * 1.3);
    if (t >= 1 && Math.floor(now / 160) % 2) { ctx.fillStyle = '#fff8b0'; ctx.fillRect(Math.round(G.x + d * 18 - 9), Math.round(G.y - 10), 2, 2); ctx.fillRect(Math.round(G.x + d * 24 + 6), Math.round(G.y - 14), 2, 2); } }
  if (p > (gwCap() ? GW_CAPE + .3 : GWIN.sx == null ? 4.3 : GW_SAY)) gwSay(); }
function gwSay(){ const G = GWIN; if (!G || G.said) return; G.said = 1; GW_ASK = performance.now() + 3600;   /* 他這句說完 */ const h = H(), nx = ZONES[Math.min(6, G.z + 1)].n; if (typeof zoneNews === 'function') zoneNews(G.z);
  gladSay(G.z === 1 ? `${nx}，我來了！` : pickS(h && ['brave', 'hot'].includes(h.trait) ? [`${nx}，我來了！`, '路開了！走走走！'] : h && h.trait === 'careful' ? ['……路開了。先回去準備好再進去。', `${nx}……看起來不好惹。`] : [`過去了！老闆，${nx}我來了`, '守門被我打倒了！路開了！'])); }
// 畫面上（螢幕座標，map.js drawResBanner 旁邊）：白閃、橫幅、跳過提示
function gwOverlay(now){ if (!GWIN) return; const p = gwP(now), G = GWIN; if (p < 0) return;
  if (p < .35) { ctx.fillStyle = `rgba(255,255,255,${.75 * (1 - p / .35)})`; ctx.fillRect(0, 0, 360, SH); }
  if (p > .9 && p < 3.4) { const yb = Math.round(SH * .26), hb = 50, a = clamp((p - .9) / .25, 0, 1), b = clamp((p - 3.15) / .25, 0, 1), x0 = Math.round(360 * b), x1 = Math.round(360 * a);
    if (x1 > x0) { ctx.save(); ctx.beginPath(); ctx.rect(0, yb - 10, 360, hb + 30); ctx.clip(); ctx.translate(Math.round(-310 * (1 - a) + 310 * b), 0);   // §美-1 v23.09（第 13 條）：整條紅色平塗換成米色底、粗框的牌子，紅色標題（照樣從左邊滑進來、往右邊收走）
      akSign(62, yb - 4, 236, hb + 8); akTitle('打倒了！', 180, yb + 23, 21, '#e8483a');
      ctx.font = '12px Cubic11, sans-serif'; ctx.fillStyle = '#3f2631'; const t2 = `${ZONES[G.z].n}的守門　${GATE_N[G.z]}`; ctx.fillText(t2, 180 - ctx.measureText(t2).width / 2, yb + 41); ctx.restore(); } }
  if (p > .4 && p < gwEnd() - .3) { ctx.font = '9px Cubic11, sans-serif'; ctx.fillStyle = 'rgba(241,236,224,.75)'; const t = '點一下畫面跳過'; ctx.fillText(t, 352 - ctx.measureText(t).width, SH - 8); } }
// 點一下畫面跳過（頓格那一下不算，免得打到最後一下時剛好在點）
let GW_EAT = 0;   // 跳過那一下的 click 也吞掉，不然同一下點到地圖上的東西
cv.addEventListener('pointerdown', e => { const p = gwP(performance.now()); if (GWIN && p > gwEnd()) { gwSay(); GWIN = null; } if (!GWIN || p < .35) return; if (GWIN.cap || gwPan()) { cam.snap = 1; scnFade(); } gwSay(); GWIN = null; GW_EAT = performance.now(); e.stopImmediatePropagation(); e.preventDefault(); }, true);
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
