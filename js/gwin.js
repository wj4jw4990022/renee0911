// §F3-守 §C2 §任-1a-2　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// v22.48（開發者 12/17 試跑第三題選甲「打贏有過場」；×10 是測試用，不做自動變慢；草圖 docs/草圖/草圖_打倒守門勝利畫面.png 全照推薦甲）：
//   ① 最後一下：時鐘停 0.3 秒（頓格）、整個畫面白閃、守門頭上冒大大的「!」、鏡頭往他們兩個拉近
//   ② 守門倒下（照原本 GDIE 的倒法）、碎片散一地（v23.09 起每區照守門換，GW_BITS）、寶箱和鑰匙從牠身上跳出來；畫面中間刷出紅色橫幅「打倒了！」停 2 秒收掉
//   ③ 鏡頭移到這一區最右端的出口：擋路的柵門往兩邊拉開、塵土揚起；他說一句（照個性），鏡頭回到他身上。全部約 6 秒，點一下畫面可以跳過
//   柵門平常就畫在還沒開的出口（下一區還沒開＝路還沒通）
let GWIN = null;   // 只在記憶裡：{ z, x, y, tk:最後一下打中的時間, pk:這一區的代號, sx, sy:出口的位置 }
const GW_END = 6.2;
const gwPk = z => Object.keys(KZ).find(k => KZ[k] === z), gwGo = z => { const pk = gwPk(z); return !!pk && (EXITS[pk] || []).some(k => KZ[k] === z + 1); };   // 這一區的出口直接通到下一區（草原→森林），才畫柵門、鏡頭才移過去
const gwP = now => GWIN ? (now - GWIN.tk) / 1000 : -9;
function gwStart(h, T, fx){ if (offline) return; const z = T.z, pk = gwPk(z);
  GWIN = { z, x:T.x, y:T.y, tk:(fx ? fx.t + fxDly(fx) * 1000 : performance.now()) + 220, left:h.x < T.x, pk, sx:gwGo(z) ? signX(pk) : null, sy:WROAD(), said:0 }; }
// 時鐘：頓格的 0.3 秒停住，之後到演完都放慢（main.js slowMul）
function gwSlow(){ const p = gwP(performance.now()); if (!GWIN || p < -1) return null; if (p > GW_END) { gwSay(); GWIN = null; return null; }   /* v22.53：沒在看草原也要跳「開放了」 */ return p >= 0 && p < .3 ? 0 : 1 / 3; }
// 鏡頭（map.js worldCam）：先拉近他和守門，再移到出口，最後交還
function gwCam(h, now){ const p = gwP(now); if (!GWIN || p < 0 || p > 4.9) return null; const z0 = Math.max(360 / 160, SH / (VH + 3 * DH + 40));
  if (p < 2.6) return [(h.x + GWIN.x) / 2, GWIN.y - 10, z0 * 1.25];
  if (GWIN.sx != null && p >= 2.9) return [GWIN.sx - 16, GWIN.sy, z0];
  return null; }
// 小東西：寶箱、鑰匙（外框兩格粗）
function gwChest(x, y){ x = Math.round(x); y = Math.round(y); const o = '#3f2631';
  ctx.fillStyle = o; ctx.fillRect(x - 7, y - 10, 14, 11); ctx.fillStyle = '#9a5a2a'; ctx.fillRect(x - 5, y - 8, 10, 7); ctx.fillStyle = '#f2c14e'; ctx.fillRect(x - 5, y - 6, 10, 1); ctx.fillRect(x - 1, y - 6, 2, 3); }
function gwKey(x, y){ x = Math.round(x); y = Math.round(y); ctx.fillStyle = '#3f2631'; ctx.fillRect(x - 5, y - 5, 12, 6); ctx.fillStyle = '#f2c14e'; ctx.fillRect(x - 3, y - 3, 3, 2); ctx.fillRect(x, y - 3, 5, 1); ctx.fillRect(x + 3, y - 2, 1, 1); }
// 出口的柵門：下一區還沒開就擋著；演出時往兩邊拉開（wild.js 畫路標的地方叫）
function gwFence(z, x, G0){ const p = GWIN && GWIN.z === z ? gwP(performance.now()) : -9, opening = p > -1;
  if (!gwGo(z) || (!opening && zoneOpen(z + 1))) return; const k = opening ? clamp((p - 3.3) / .8, 0, 1) : 0; if (k >= 1 && p > 5) return;
  x = Math.round(x + 10); const o = '#3f2631', w = 13, h = 22, d = Math.round(k * 16);
  [[-1, x - w - d], [1, x + d]].forEach(([s, bx]) => { ctx.fillStyle = o; ctx.fillRect(bx - 2, G0 - h - 2, w + 4, h + 3);
    ctx.fillStyle = '#8b6436'; for (let i = 0; i < 3; i++) ctx.fillRect(bx + i * 5, G0 - h, 3, h); ctx.fillStyle = '#a8784a'; ctx.fillRect(bx, G0 - h + 5, w, 2); ctx.fillRect(bx, G0 - 7, w, 2);
    ctx.fillStyle = '#3c8c46'; for (let j = 0; j < h; j += 4) ctx.fillRect(bx + (j / 4 % 3) * 4, G0 - h + j, 3, 2); ctx.fillStyle = '#74c058'; for (let j = 2; j < h; j += 6) ctx.fillRect(bx + ((j + 2) / 6 % 3) * 4 + 1, G0 - h + j, 2, 1); });
  if (k > 0 && k < 1 || (opening && p >= 3.3 && p < 4.6)) { const a = clamp((p - 3.3) / 1.3, 0, 1); ctx.globalAlpha = .55 * (1 - a);   // 塵土
    for (let i = 0; i < 8; i++) { ctx.fillStyle = '#e9dcc0'; ctx.fillRect(Math.round(x - 18 + i * 5 + a * (i - 3.5) * 4), Math.round(G0 - 3 - a * 6 - (i % 3) * 2), 4, 3); } ctx.globalAlpha = 1; }
  if (opening && p > 3.9 && p < 5.6) { ctx.font = fz(8) + 'px Cubic11, sans-serif'; const t = `往${ZONES[Math.min(6, z + 1)].n}的路開了！`, tw = ctx.measureText(t).width, ty = Math.round(G0 - h - 18 - Math.min(1, (p - 3.9) * 3) * 4);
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
  if (p > 4.3) gwSay(); }
function gwSay(){ const G = GWIN; if (!G || G.said) return; G.said = 1; const h = H(), nx = ZONES[Math.min(6, G.z + 1)].n; if (typeof zoneNews === 'function') zoneNews(G.z);
  say(pickS(h && ['brave', 'hot'].includes(h.trait) ? [`${nx}，我來了！`, '路開了！走走走！'] : h && h.trait === 'careful' ? ['……路開了。先回去準備好再進去。', `${nx}……看起來不好惹。`] : [`過去了！老闆，${nx}我來了`, '守門被我打倒了！路開了！'])); }
// 畫面上（螢幕座標，map.js drawResBanner 旁邊）：白閃、橫幅、跳過提示
function gwOverlay(now){ if (!GWIN) return; const p = gwP(now), G = GWIN; if (p < 0) return;
  if (p < .35) { ctx.fillStyle = `rgba(255,255,255,${.75 * (1 - p / .35)})`; ctx.fillRect(0, 0, 360, SH); }
  if (p > .9 && p < 3.1) { const yb = Math.round(SH * .26), hb = 50, a = clamp((p - .9) / .25, 0, 1), b = clamp((p - 2.85) / .25, 0, 1), x0 = Math.round(360 * b), x1 = Math.round(360 * a);
    if (x1 > x0) { ctx.fillStyle = '#3f2631'; ctx.fillRect(x0, yb - 2, x1 - x0, hb + 4); ctx.fillStyle = '#c9483a'; ctx.fillRect(x0, yb, x1 - x0, hb); ctx.fillStyle = '#e8695a'; ctx.fillRect(x0, yb, x1 - x0, 2);
      ctx.save(); ctx.beginPath(); ctx.rect(x0, yb, x1 - x0, hb); ctx.clip(); ctx.textAlign = 'center';
      ctx.font = '20px Cubic11, sans-serif'; ctx.fillStyle = '#3f2631'; ctx.fillText('打倒了！', 182, yb + 25); ctx.fillStyle = '#ffffff'; ctx.fillText('打倒了！', 180, yb + 23);
      ctx.font = '11px Cubic11, sans-serif'; ctx.fillStyle = '#ffe7a0'; ctx.fillText(`${ZONES[G.z].n}的守門　${GATE_N[G.z]}`, 180, yb + 41); ctx.textAlign = 'left'; ctx.restore(); } }
  if (p > .4 && p < GW_END - .3) { ctx.font = '9px Cubic11, sans-serif'; ctx.fillStyle = 'rgba(241,236,224,.75)'; const t = '點一下畫面跳過'; ctx.fillText(t, 352 - ctx.measureText(t).width, SH - 8); } }
// 點一下畫面跳過（頓格那一下不算，免得打到最後一下時剛好在點）
let GW_EAT = 0;   // 跳過那一下的 click 也吞掉，不然同一下點到地圖上的東西
cv.addEventListener('pointerdown', e => { const p = gwP(performance.now()); if (GWIN && p > GW_END) { gwSay(); GWIN = null; } if (!GWIN || p < .35) return; gwSay(); GWIN = null; GW_EAT = performance.now(); e.stopImmediatePropagation(); e.preventDefault(); }, true);
cv.addEventListener('click', e => { if (performance.now() - GW_EAT < 600) { GW_EAT = 0; e.stopImmediatePropagation(); e.preventDefault(); } }, true);
