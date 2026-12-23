// §F3-守 §C2 §任-1a-2　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// v22.48（開發者 12/17 試跑第三題選甲「打贏有過場」；×10 是測試用，不做自動變慢；草圖 docs/草圖/草圖_打倒守門勝利畫面.png 全照推薦甲）：
//   ① 最後一下：時鐘停 0.3 秒（頓格）、整個畫面白閃、守門頭上冒大大的「!」、鏡頭往他們兩個拉近
//   ② 守門倒下（照原本 GDIE 的倒法）、碎片散一地（v23.09 起每區照守門換，GW_BITS）、寶箱和鑰匙從牠身上跳出來；畫面中間刷出紅色橫幅「打倒了！」停 2 秒收掉
//   ③ 鏡頭移到這一區最右端的出口：擋路的柵門往兩邊拉開、塵土揚起；他說一句（照個性），鏡頭回到他身上。全部約 6 秒，點一下畫面可以跳過
//   柵門平常就畫在還沒開的出口（下一區還沒開＝路還沒通）
let GWIN = null;   // 只在記憶裡：{ z, x, y, tk:最後一下打中的時間, pk:這一區的代號, sx, sy:出口的位置 }
// §D1-5-開路（方絢 12/23「打完守門後，打開森林的動畫，要優化」）：看板收掉（3.4 秒）→ 鏡頭移到新路的大門 → 守門掉的鑰匙飛過來、插進鎖 → 鎖和纏在門上的東西掉下來 → 門往裡面打開、光照出來 → 鏡頭穿過門，看到下一區真正的樣子（左邊的據點先不拍，之後才介紹）、寫出名字 → 回他身上說話
//   三種：有大門的（草原→森林、荒地→礦坑、海岸→雪山、雪山→魔王城）、王都城門（森林→荒地）、沒有門直接看下一區（礦坑→海岸）；時間都在 gwTm
const GW_FENCE = { gate:3.6, key:3.9, lock:4.8, open:5.3, go:8, back:10.6, say:11, end:11.6 }, GW_CITY = { cap:3.6, go:8, back:10.6, say:11, end:11.6 }, GW_LOOK = { go:3.6, back:6.4, say:6.8, end:7.4 };
const GW_CAP = GW_CITY.cap, gwTm = () => !GWIN ? GW_LOOK : GWIN.z === 1 ? GW_CITY : GWIN.sx == null ? GW_LOOK : GW_FENCE;
const gwCap = () => !!GWIN && GWIN.z === 1, gwEnd = () => gwTm().end;
const gwPk = z => Object.keys(KZ).find(k => KZ[k] === z), gwGo = z => { const pk = gwPk(z); return !!pk && (EXITS[pk] || []).some(k => KZ[k] === z + 1); };   // 這一區的出口直接通到下一區（草原→森林），才畫柵門、鏡頭才移過去
const gwP = now => GWIN ? (now - GWIN.tk) / 1000 : -9;
function gwStart(h, T, fx){ if (offline) return; BUB.q = []; BUB.cur = null;   /* 勝利畫面出來前，頭上還沒講完的別件事先收掉（第一二階段細跑 12/22） */ const z = T.z, pk = gwPk(z);
  GWIN = { z, x:T.x, y:T.y, tk:(fx ? fx.t + fxDly(fx) * 1000 : performance.now()) + 220, left:h.x < T.x, pk, sx:gwGo(z) ? signX(pk) : null, sy:WROAD(), said:0 }; }
// 第 4、5 階段細跑第 4 條（方絢 12/23 看過順序表）：打贏剛好升到 15、30、45 級，轉職那題（和別的問題）先排著，等慶祝演完、他說完「過去了！」、收工看板收掉才問；點一下跳過慶祝也一樣（sim.js ask、qNext）
let GW_ASK = 0;
const gwHold = () => !offline && (!!GWIN || performance.now() < GW_ASK || !!RES && !!RES.mini && gateHm(H()));
// 時鐘：頓格的 0.3 秒停住，之後到演完都放慢（main.js slowMul）
function gwSlow(){ const p = gwP(performance.now()); if (!GWIN || p < -1) return null; if (p > gwEnd()) { gwSay(); GWIN = null; return null; }   /* v22.53：沒在看草原也要跳「開放了」 */ return p >= 0 && p < .3 ? 0 : 1 / 3; }
// 現在演到哪一段：fight＝看他和守門、gate＝新路的大門、cap＝王都城門、go＝看下一區、back＝回他身上
const gwPh = p => { const T = gwTm(); return p >= T.back ? 'back' : p >= T.go ? 'go' : T.cap && p >= T.cap ? 'cap' : T.gate && p >= T.gate ? 'gate' : 'fight'; };
const gwEz = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, GW_GX = 74;   // GW_GX：大門中間離這一區最右邊的路標多遠
// 鏡頭（map.js worldCam）：先拉近他和守門，再到大門、穿過去看下一區，最後交還
function gwCam(h, now){ const p = gwP(now); if (!GWIN || p < 0) return null; const T = gwTm(), ph = gwPh(p); if (ph !== (GWIN.ph || 'fight')) { GWIN.ph = ph; cam.snap = 1; scnFade(); }   // 換地方：跟換場景一樣暗一下、直接跳過去
  if (ph === 'back') return null; const z0 = Math.max(360 / 160, SH / (VH + 3 * DH + 40)); if (ph === 'fight') return [(h.x + GWIN.x) / 2, GWIN.y - 10, z0 * 1.25];
  cam.snap = 1; const q = gwEz((p - T.go + .8) / .8);   // 這兩段鏡頭自己慢慢推；最後 0.8 秒往門裡推進去
  if (ph === 'gate') { const a = gwEz((p - T.gate) / 1.2); return [GWIN.sx - GW_GX, GWIN.sy - 14 - q * 8, z0 * (1.15 + .15 * a + 1.1 * q)]; }
  if (ph === 'cap') return [CAP.x1 - 64, CAPG[0] - 24 - q * 4, 360 / 160 * (1 + .95 * q)];
  const n = GWIN.z + 1, R = ZONES[n].rect0, a = clamp((p - T.go) / (T.back - T.go), 0, 1), x0 = safeEnd(n) + 72, x1 = Math.min(R[2] - 100, x0 + 60); return [x0 + (x1 - x0) * a, WROAD() - 12, z0 * (1.12 - .1 * gwEz(a))]; }
const gwPan = () => { const p = gwP(performance.now()); return !!GWIN && ['gate', 'cap', 'go'].includes(gwPh(p)); };   // 鏡頭正看著別的地方
// 小東西：寶箱、鑰匙（外框兩格粗）
function gwChest(x, y){ x = Math.round(x); y = Math.round(y); const o = '#3f2631';
  ctx.fillStyle = o; ctx.fillRect(x - 7, y - 10, 14, 11); ctx.fillStyle = '#9a5a2a'; ctx.fillRect(x - 5, y - 8, 10, 7); ctx.fillStyle = '#f2c14e'; ctx.fillRect(x - 5, y - 6, 10, 1); ctx.fillRect(x - 1, y - 6, 2, 3); }
function gwKey(x, y){ x = Math.round(x); y = Math.round(y); ctx.fillStyle = '#3f2631'; ctx.fillRect(x - 5, y - 5, 12, 6); ctx.fillStyle = '#f2c14e'; ctx.fillRect(x - 3, y - 3, 3, 2); ctx.fillRect(x, y - 3, 5, 1); ctx.fillRect(x + 3, y - 2, 1, 1); }
// 出口的大門（外框兩格粗）：下一區還沒開就關著、上鎖；演出時打開，之後就拿掉、路通了（wild.js 畫路標的地方叫）
// 每一區照下一區換：柱子、門板、纏在門上的東西、門後面看到的樣子、飄出來的東西、名字的顏色
const GW_LOOKS = {
  1:{ ti:'#3f9a48', post:['#8a5a34', '#b47c48', '#6d4326'], door:['#8b6436', '#a8784a', '#6d4a28'], wrap:['#3c8c46', '#74c058'], bits:['#74c058', '#3c8c46', '#e8b03a', '#c8d860'], glow:'#e8f8a0' },
  2:{ ti:'#d88a2a' },
  3:{ ti:'#8a6ac8', post:['#8a7a6a', '#b0a08c', '#63564a'], door:['#7a5636', '#9a7048', '#5a3e26'], wrap:['#c9a26c', '#ead09a'], bits:['#8fd3f4', '#c49af0', '#e8f8ff', '#b0a698'], glow:'#ffd890' },
  4:{ ti:'#2f8fc8' },
  5:{ ti:'#5a9ad8', post:['#8ea4b8', '#c4d6e6', '#6a7e94'], door:['#6d7f94', '#92a8bc', '#526274'], wrap:['#bfe8ff', '#ffffff'], bits:['#ffffff', '#ffffff', '#d8f0ff', '#bfe8ff'], glow:'#ffffff' },
  6:{ ti:'#a03ad8', post:['#4a3a58', '#6e5a80', '#33263f'], door:['#54415f', '#71587e', '#3c2c46'], wrap:['#8b9bb4', '#c0cbdc'], bits:['#ff8a3a', '#ffd24a', '#c06cff', '#ff5a4a'], glow:'#e0a0ff' },
};
// 門後面：下一區的樣子（x、g＝門口中間的地面，W 半寬，H 高）
function gwBehind(n, x, g, W, H, now, R){ const L = x - W, t = now / 1000;
  const path = (a, b) => { for (let i = 0; i < 12; i++) { const w = 5 + i * 1.7; R(i % 5 === 4 ? b : a, x - w, g - 12 + i, w * 2, 1); } };
  if (n === 1) { R('#bfe48a', L, g - H, 2 * W, H); R('#e4f6b0', L, g - H, 2 * W, 12); [[-3, 6], [-5, 10], [-6, 12], [-5, 10], [-3, 6]].forEach(([d, w], i) => R('#fdffe0', x + d, g - H + 11 + i * 2, w, 2));
    [[-10, 22, '#9ccc80', 9], [9, 24, '#9ccc80', 9], [-14, 16, '#6aa85c', 13], [14, 17, '#6aa85c', 13]].forEach(([d, h, c, w]) => { for (let i = 0; i < 4; i++) { const q = w * (.4 + i * .2); R(c, x + d - q / 2, g - 14 - h + i * h / 4, q, h / 4 + 1); } R('#7a5230', x + d - 1, g - 14, 2, 4); });
    for (let i = 0; i < 9; i++) { R('#5aa050', L + i * 5 - 1, g - H, 5, 7 + (i * 7) % 6); R('#3c8c46', L + i * 5 - 1, g - H, 5, 3 + (i * 5) % 4); }
    [[-18, 7], [18, 7]].forEach(([d, w]) => { R('#3f2631', x + d - w / 2 - 2, g - H, w + 4, H - 6); R('#7a5230', x + d - w / 2, g - H, w, H - 8); R('#a07040', x + d - w / 2, g - H, 2, H - 8); });
    ctx.globalAlpha = .35 + .1 * Math.sin(t * 2); ctx.fillStyle = '#fffde0'; [[-4, 6], [5, 5]].forEach(([d, w]) => { ctx.beginPath(); ctx.moveTo(x + d, g - H); ctx.lineTo(x + d + w, g - H); ctx.lineTo(x + d + w - 9, g - 6); ctx.lineTo(x + d - 13, g - 6); ctx.fill(); }); ctx.globalAlpha = 1;
    R('#4f9a48', L, g - 12, 2 * W, 12); for (let i = 0; i < 8; i++) R('#74c058', L + i * 6, g - 13 - i % 2, 3, 2); path('#d8b070', '#c09858'); }
  else if (n === 3) { R('#2c2430', L, g - H, 2 * W, H); R('#3d3340', L + 5, g - H + 6, 2 * W - 10, H - 8); R('#4e4250', L + 10, g - H + 12, 2 * W - 20, H - 14);
    [-1, 1].forEach(s => { R('#3f2631', x + s * 13 - 3, g - H + 9, 6, H - 12); R('#a8763e', x + s * 13 - 1, g - H + 11, 2, H - 14); }); R('#3f2631', x - 17, g - H + 6, 34, 7); R('#a8763e', x - 15, g - H + 8, 30, 3);
    { const f = .5 + .15 * Math.sin(t * 9); ctx.globalAlpha = f * .5; R('#ffb84a', x - 8, g - H + 11, 16, 16); ctx.globalAlpha = 1; R('#3f2631', x - 4, g - H + 13, 8, 10); R('#ffd86a', x - 2, g - H + 15, 4, 6); }
    [[-19, 9, '#8fd3f4', '#e8f8ff'], [16, 12, '#c49af0', '#f4e8ff'], [20, 7, '#8fd3f4', '#e8f8ff']].forEach(([d, h, c, l], i) => { R('#3f2631', x + d - 4, g - 5 - h, 8, h + 2); R(c, x + d - 2, g - 3 - h, 4, h - 1); if (Math.sin(t * 5 + i * 2) > .2) R(l, x + d - 2, g - 3 - h, 2, 3); });
    R('#6a5c58', L, g - 8, 2 * W, 8); for (let i = 0; i < 4; i++) R('#7a5230', x - 6 - i * 2, g - 10 + i * 3, 12 + i * 4, 1); for (let i = 0; i < 12; i++) { R('#c0cbdc', x - 4 - i * .7, g - 12 + i, 1, 1); R('#c0cbdc', x + 3 + i * .7, g - 12 + i, 1, 1); } }
  else if (n === 5) { R('#a8cce8', L, g - H, 2 * W, H); R('#d4e8f6', L, g - H + 16, 2 * W, H); for (let i = 0; i < 22; i++) R(i < 7 ? '#ffffff' : '#8fb0cc', x - 1 - i, g - H + 10 + i, 2 + i * 2, 1); R('#b8d0e4', x + 2, g - H + 17, 6, 12);
    [[-17, 1], [17, 1], [-9, .7]].forEach(([d, k]) => { for (let i = 0; i < 4; i++) { const w = (5 + i * 2) * k; R('#3f2631', x + d - w - 1, g - 31 * k - 6 + i * 6 * k, w * 2 + 2, 7 * k); } for (let i = 0; i < 4; i++) { const w = (5 + i * 2) * k; R('#4a7a78', x + d - w + 1, g - 31 * k - 5 + i * 6 * k, w * 2 - 2, 5 * k); R('#ffffff', x + d - w + 1, g - 31 * k - 5 + i * 6 * k, w * 2 - 2, 2); } });
    R('#f4faff', L, g - 11, 2 * W, 11); path('#d4e4f2', '#b8d0e4'); for (let i = 0; i < 14; i++) R('#ffffff', L + (i * 17 + t * 9) % (2 * W), g - H + (i * 23 + t * 22) % H, 1 + i % 2, 1 + i % 2); }
  else { R('#2a1838', L, g - H, 2 * W, H); R('#4a2560', L, g - H + 18, 2 * W, H); R('#7a3480', L, g - H + 30, 2 * W, H); R('#f0c8ff', x + 9, g - H + 5, 7, 7); R('#2a1838', x + 7, g - H + 4, 6, 6);
    [[-7, 24, 6], [0, 34, 8], [8, 26, 6]].forEach(([d, h, w]) => { R('#170d20', x + d - w / 2, g - 8 - h, w, h); R('#170d20', x + d - w / 2 + 1, g - 11 - h, w - 2, 3); R('#170d20', x + d - 1, g - 14 - h, 2, 4); }); R('#170d20', x - 14, g - 22, 28, 14);
    [[-7, 22], [0, 32], [0, 22], [8, 24]].forEach(([d, h], i) => { if (Math.sin(t * 3 + i) > -.7) R('#ff6a4a', x + d - 1, g - 8 - h + 5, 2, 3); });
    R('#3a2646', L, g - 9, 2 * W, 9); path('#6a4a78', '#53385f'); }
}
function gwFence(z, sx, G0){ const now = performance.now(), n = z + 1, K = GW_LOOKS[n], p = GWIN && GWIN.z === z ? gwP(now) : -9, on = p > -1;
  if (!gwGo(z) || (!on && zoneOpen(n)) || (on && p > GW_FENCE.back) || (GWIN && GWIN.z === z - 1 && gwPh(gwP(now)) === 'go') /* 剛開的這一區：先不拍它通往再下一區的大門 */) return; const T = GW_FENCE, x = Math.round(sx - GW_GX), g = G0, o = '#3f2631', W = 21, H = 44, R = (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(Math.round(a), Math.round(b), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };
  const k = on ? gwEz((p - T.open) / 1) : 0, shake = on && p > T.lock - .1 && p < T.open ? Math.round(Math.sin(p * 60)) : 0;
  // 門洞
  ctx.save(); ctx.beginPath(); ctx.rect(x - W, g - H, 2 * W, H); ctx.clip(); if (k > 0) gwBehind(n, x, g, W, H, now, R);
  // 兩扇門：往裡面轉開（越開越窄、越暗）
  if (k < 1 || on) [[-1, x - W], [1, x + W]].forEach(([s, hx]) => { const w = Math.max(6, Math.round(W * (1 - .74 * k))), dx = s < 0 ? hx : hx - w; R(o, dx, g - H, w, H); if (w > 4) { R(K.door[0], dx + (s < 0 ? 0 : 2), g - H + 2, w - 2, H - 3); for (let i = 1; i < 4; i++) R(K.door[2], dx + i * w / 4, g - H + 2, 1, H - 3); R(K.door[1], dx + (s < 0 ? 0 : 2), g - H + 7, w - 2, 3); R(K.door[1], dx + (s < 0 ? 0 : 2), g - 11, w - 2, 3); R(o, dx + (s < 0 ? 0 : 2), g - H + 10, w - 2, 1); R(o, dx + (s < 0 ? 0 : 2), g - 8, w - 2, 1); }
    if (k > 0) { ctx.globalAlpha = .35 * k; R('#1a1020', dx, g - H, w, H); ctx.globalAlpha = 1; } });
  ctx.restore();
  // 門柱、橫梁、梁上的小木牌
  [-1, 1].forEach(s => { const a = x + s * (W + 5) - 5 + 0; R(o, a - 2, g - H - 9, 14, H + 11); R(K.post[0], a, g - H - 7, 10, H + 7); R(K.post[1], a, g - H - 7, 3, H + 7); R(K.post[2], a + 8, g - H - 7, 2, H + 7); for (let i = 0; i < 4; i++) R(K.post[2], a + 3, g - H + 4 + i * 11, 4, 1); R(o, a - 4, g - H - 13, 18, 7); R(K.post[1], a - 2, g - H - 11, 14, 3); });
  R(o, x - W - 2, g - H - 7, 2 * W + 4, 9); R(K.post[0], x - W, g - H - 5, 2 * W, 5); R(K.post[1], x - W, g - H - 5, 2 * W, 1);
  // 柱子上一直纏著的（藤蔓、繩子、冰、鐵鍊）
  [-1, 1].forEach(s => { for (let i = 0; i < 6; i++) R(K.wrap[i % 2], x + s * (W + 5) - 5 + (i * 5) % 9, g - H - 4 + i * 8, 4, 3); });
  // 纏在門上的：鎖開了一段一段掉下來
  for (let i = 0; i < 12; i++) { const row = i % 2, c = i >> 1, f = on ? Math.max(0, p - T.lock - .06 * ((i * 5) % 12)) : 0, vx = (c - 2.5) * 9, bx = x - W + 3 + c * 7, by = g - (row ? 17 + c * 2 : 29 - c * 2) + ((c * 3) % 4) - 2, y = by - (f ? 14 * f : 0) + 120 * f * f; if (f && y > g - 1) continue; R(o, bx - 2 + vx * f + shake, y - 1, 9, 5); R(K.wrap[0], bx - 1 + vx * f + shake, y, 7, 3); R(K.wrap[1], bx + vx * f + shake, y, 3, 1); }
  // 鎖
  { const f = on ? Math.max(0, p - T.lock) : 0, y = Math.min(g - 9, g - 27 + 150 * f * f), a = f > 1.6 ? 0 : 1; if (a) { const lx = x + shake + (f ? 5 * Math.min(f, .4) : 0); R(o, lx - 5, y - 7 - (f ? 3 : 0), 10, 8); R('#c0cbdc', lx - 3, y - 5 - (f ? 3 : 0), 6, 6); R(o, lx - 1, y - 3 - (f ? 3 : 0), 2, 4); R(o, lx - 7, y - 1, 14, 12); R('#f2c14e', lx - 5, y + 1, 10, 8); R('#ffe68a', lx - 5, y + 1, 10, 2); R(o, lx - 1, y + 3, 2, 4); } }
  if (!on) return;
  // 鑰匙：從左上飛過來、拖一串亮點，插進鎖裡轉一下
  if (p > T.key && p < T.lock) { const a = clamp((p - T.key) / .6, 0, 1), e = gwEz(a), at = q => [x - 84 + 76 * q, g - 62 + 40 * q - Math.sin(q * Math.PI) * 20]; for (let i = 1; i < 7; i++) if (a < 1) { const [tx, ty] = at(Math.max(0, e - i * .05)); R(i % 2 ? '#fff8b0' : '#ffd24a', tx, ty - 3 + (i % 3), 2, 2); } const [kx, ky] = at(e); gwKey(kx, ky + (a >= 1 && Math.floor(p * 14) % 2 ? 1 : 0)); }
  if (p > T.lock - .1 && p < T.lock + .3) { const r = 7 + (p - T.lock + .1) * 45; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; R(i % 2 ? '#ffffff' : '#ffe27a', x + Math.cos(a) * r - 1, g - 22 + Math.sin(a) * r * .8 - 1, 3, 3); } }
  // 光從門縫照出來，鋪在路上
  if (k > 0) { ctx.globalAlpha = .4 * k; ctx.fillStyle = K.glow; ctx.beginPath(); ctx.moveTo(x - W * k, g); ctx.lineTo(x + W * k, g); ctx.lineTo(x + (W + 16) * k, g + 13); ctx.lineTo(x - (W + 16) * k, g + 13); ctx.fill(); ctx.globalAlpha = 1; }
  // 塵土、那一區的東西吹出來（葉子、水晶粉、雪、火星）
  { const q = p - T.open; if (q > 0 && q < 1) { ctx.globalAlpha = .6 * (1 - q); for (let i = 0; i < 12; i++) R('#e9dcc0', x - 30 + i * 5 + (i - 5.5) * q * 5, g - 3 - q * 7 - i % 3 * 2, 5, 3); ctx.globalAlpha = 1; }
    if (q > .2) for (let i = 0; i < 26; i++) { const t = q - .2 - (i % 9) * .13; if (t < 0 || t > 1.7) continue; const s = i % 2 ? 1 : -1, d = 10 + (i * 37) % 48, X = x + (i * 13) % 24 - 12 + s * d * t, Y = g - 14 - (i * 7) % 22 - 12 * t + 13 * t * t + Math.sin(t * 6 + i) * 3; if (Y > g + 10) continue; ctx.globalAlpha = Math.min(1, (1.7 - t) * 2); const w = Math.floor(t * 6 + i) % 2 ? 3 : 2; R(K.bits[i % 4], X, Y, w, 2); } ctx.globalAlpha = 1; }
  if (p > T.open + .4 && p < T.go - .8) { ctx.font = fz(8) + 'px Cubic11, sans-serif'; const t = `往${ZONES[n].n}的路開了！`, tw = ctx.measureText(t).width, ty = Math.round(g - H - 20 - Math.min(1, (p - T.open - .5) * 4) * 4); R(o, x - tw / 2 - 6, ty - 10, Math.ceil(tw) + 12, 15); R('#fff8e4', x - tw / 2 - 4, ty - 8, Math.ceil(tw) + 8, 11); ctx.fillStyle = o; ctx.fillText(t, Math.round(x - tw / 2), ty); } }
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
    gwChest(G.x + d * (6 + 12 * t), G.y + 4 - arc); { const u = G.sx != null ? clamp((p - 3) / .6, 0, 1) : 0, kx = G.x + d * (2 + 22 * t) + 70 * u * u, ky = G.y - 2 - arc * 1.3 - 60 * gwEz(u); if (u) for (let i = 1; i < 6; i++) { ctx.fillStyle = i % 2 ? '#fff8b0' : '#ffd24a'; ctx.fillRect(Math.round(kx - i * 5 * u), Math.round(ky + i * 5 * u), 2, 2); } gwKey(kx, ky); }   // 看板收掉前後，鑰匙自己飛起來往新路去
    if (t >= 1 && Math.floor(now / 160) % 2) { ctx.fillStyle = '#fff8b0'; ctx.fillRect(Math.round(G.x + d * 18 - 9), Math.round(G.y - 10), 2, 2); ctx.fillRect(Math.round(G.x + d * 24 + 6), Math.round(G.y - 14), 2, 2); } }
  if (gwPh(p) === 'go') { const n = G.z + 1; AMB_ROW[0].forEach((k, i, A) => { const x = ambRowX(n, 0, i, A.length, now); drawMonster(ctx, 'z' + n + ambKey(n, k), x, WY1 - 1, 'idle', Math.floor(now / 240 + i) % 4, false, Math.cos(now / 2400 + i * 1.7 + n) < 0, i); }); }   // 下一區第一層的怪在那裡走來走去（真的怪等他走過去才放）
  if (p > gwTm().say) gwSay(); }
function gwSay(){ const G = GWIN; if (!G || G.said) return; G.said = 1; GW_ASK = performance.now() + 3600;   /* 他這句說完 */ const h = H(), nx = ZONES[Math.min(6, G.z + 1)].n; if (typeof zoneNews === 'function') zoneNews(G.z);
  gladSay(G.z === 1 ? `${nx}，我來了！` : pickS(h && ['brave', 'hot'].includes(h.trait) ? [`${nx}，我來了！`, '路開了！走走走！'] : h && h.trait === 'careful' ? ['……路開了。先回去準備好再進去。', `${nx}……看起來不好惹。`] : [`過去了！老闆，${nx}我來了`, '守門被我打倒了！路開了！'])); }
// 畫面上（螢幕座標，map.js drawResBanner 旁邊）：白閃、橫幅、跳過提示
function gwOverlay(now){ if (!GWIN) return; const p = gwP(now), G = GWIN; if (p < 0) return;
  if (p < .35) { ctx.fillStyle = `rgba(255,255,255,${.75 * (1 - p / .35)})`; ctx.fillRect(0, 0, 360, SH); }
  if (p > .9 && p < 3.4) { const yb = Math.round(SH * .26), hb = 50, a = clamp((p - .9) / .25, 0, 1), b = clamp((p - 3.15) / .25, 0, 1), x0 = Math.round(360 * b), x1 = Math.round(360 * a);
    if (x1 > x0) { ctx.save(); ctx.beginPath(); ctx.rect(0, yb - 10, 360, hb + 30); ctx.clip(); ctx.translate(Math.round(-310 * (1 - a) + 310 * b), 0);   // §美-1 v23.09（第 13 條）：整條紅色平塗換成米色底、粗框的牌子，紅色標題（照樣從左邊滑進來、往右邊收走）
      akSign(62, yb - 4, 236, hb + 8); akTitle('打倒了！', 180, yb + 23, 21, '#e8483a');
      ctx.font = '12px Cubic11, sans-serif'; ctx.fillStyle = '#3f2631'; const t2 = `${ZONES[G.z].n}的守門　${GATE_N[G.z]}`; ctx.fillText(t2, 180 - ctx.measureText(t2).width / 2, yb + 41); ctx.restore(); } }
  { const T = gwTm(), q = p - T.go, L = T.back - T.go; if (q > .35 && q < L) {   // 下一區的名字：從上面掉下來彈一下，換場景前收起來
    const a = clamp((q - .35) / .3, 0, 1), b = clamp((q - L + .25) / .25, 0, 1), y = Math.round(SH * .2 - 90 * (1 - gwEz(a)) - 130 * gwEz(b) + (a >= 1 && q < .85 ? Math.sin((q - .65) / .2 * Math.PI) * 4 * (1 - (q - .65) / .2) : 0)), n = ZONES[Math.min(6, G.z + 1)].n;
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
  if (p > 1.9 && p < GW_CITY.go - GW_CAP - .8) { ctx.font = fz(8) + 'px Cubic11, sans-serif'; const t = `往${ZONES[2].n}的路開了！`, tw = ctx.measureText(t).width, ty = g - H0 - 34; R(o, x - tw / 2 - 6, ty - 10, Math.ceil(tw) + 12, 15); R('#fff8e4', x - tw / 2 - 4, ty - 8, Math.ceil(tw) + 8, 11); ctx.fillStyle = o; ctx.fillText(t, Math.round(x - tw / 2), ty); } }
// v23.09（第三階段重跑）：「打倒了守門」「升格」「撿到寶箱」這幾則訊息，等畫面上橫幅刷出來才顯示；錢和結果照舊當下算好。只是先不畫，存檔裡一直都有
let GW_HOLD = null;   // { L:這次打贏寫的訊息, to:最晚幾點放出來 }
const gwHeld = m => !!GW_HOLD && GW_HOLD.L.has(m) && !!GWIN && gwP(performance.now()) < .9 && performance.now() < GW_HOLD.to;
{ const w0 = gateWin; gateWin = function(){ const last = S.msgs[S.msgs.length - 1], r = w0.apply(this, arguments);
  if (!offline && GWIN) { const i = S.msgs.lastIndexOf(last); GW_HOLD = { L:new Set(S.msgs.slice(i + 1).filter(m => m.k.startsWith('ev'))), to:performance.now() + 8000 }; renderFeed(true);
    const t = setInterval(() => { if (GW_HOLD && S && [...GW_HOLD.L].some(gwHeld)) return; clearInterval(t); GW_HOLD = null; if (S) renderFeed(true); }, 200); } return r; }; }
// 慶祝一收掉馬上問（10 倍速時他一下就到家、開始講別的，不能等每 2 秒那個）：轉職排最前面
{ let was = 0; setInterval(() => { try { if (!S || offline) return; if (gwHold()) { was = (S.qq || []).length ? 1 : 0; return; } if (!was) return; const Q = S.qq || [], i = Q.findIndex(q => q.key === 'job'); if (i < 0) { was = 0; return; } if (S.q) return;
  if (i > 0) Q.unshift(Q.splice(i, 1)[0]); if (qNext()) { was = 0; if (typeof popMark === 'function') popMark(); renderReplies(); renderAll(); } } catch (e) { console.error(e); } }, 80); }
