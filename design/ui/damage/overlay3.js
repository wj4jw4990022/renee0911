// 11/29 18:34 勇者名字放腳下的草圖（從 overlay2 改：技能黃框貼頭頂）
(() => {
  window.SKV = window.SKV || 0;
  const orig = window._origWeather || drawWeather; window._origWeather = orig;
  window.drawWeather = function(now){
    orig(now);
    if (!SKV) return;
    const h = H(), z = cam.z;
    const S2 = (x, y) => [180 + (x - cam.x) * z, SH / 2 + (y - cam.y) * z];
    const m = window.SKM; if (!m) return;
    const [hx, hy] = S2(h.x, h.y), [mx, my] = S2(m.x, m.y);
    const T = (t, x, y, col, sz, a) => { ctx.globalAlpha = a || 1; fxText(t, x, y, col, sz); ctx.globalAlpha = 1; };
    const monBar = (frac, lost) => { const w = 16 * z * .8, bx = mx - w / 2, by = my - 14 * z;
      ctx.fillStyle = '#3b2616'; ctx.fillRect(bx - 1.5, by - 1.5, w + 3, 7);
      ctx.fillStyle = '#5a2a22'; ctx.fillRect(bx, by, w, 4);
      ctx.fillStyle = '#fff'; ctx.fillRect(bx, by, w * (frac + lost), 4);
      ctx.fillStyle = '#ff6b5a'; ctx.fillRect(bx, by, w * frac, 4); };
    const skillBox = (t) => { ctx.font = '13px Cubic11, sans-serif'; const tw = ctx.measureText(t).width, bw = tw + 12, bh = 17, bx = Math.round(hx - bw / 2), by = Math.round(hy - 21 * z - bh);
      ctx.fillStyle = '#3b2616'; ctx.fillRect(bx - 2, by - 2, bw + 4, bh + 4); ctx.fillStyle = '#ffe14d'; ctx.fillRect(bx, by, bw, bh);
      ctx.fillStyle = '#fff6b8'; ctx.fillRect(bx, by, bw, 2);
      ctx.fillStyle = '#3b2616'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t, hx, by + bh / 2 + 1); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; };
    const slash = () => { ctx.strokeStyle = '#fff6b8'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(mx - 9 * z, my - 11 * z); ctx.lineTo(mx + 6 * z, my + 2 * z); ctx.stroke();
      ctx.strokeStyle = '#ffe14d'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(mx - 9 * z, my - 11 * z); ctx.lineTo(mx + 6 * z, my + 2 * z); ctx.stroke(); };
    const sparkle = () => { ctx.fillStyle = '#7ee08a'; for (const [dx, dy] of [[-8, -6], [7, -10], [-4, -14], [9, -3]]) { const x = hx + dx * z * .7, y = hy + dy * z * .7; ctx.fillRect(x - 1, y - 3, 2, 6); ctx.fillRect(x - 3, y - 1, 6, 2); } };
    const CRIT = (t, x, y, sz) => { ctx.font = `${sz}px Cubic11, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const X = Math.round(x), Y = Math.round(y);
      ctx.fillStyle = '#3b2616'; for (let dx = -3; dx <= 3; dx++) for (let dy = -3; dy <= 4; dy++) if (Math.abs(dx) + Math.abs(dy) >= 3 && Math.abs(dx) <= 3 && Math.abs(dy) <= 3 || dy === 4 && Math.abs(dx) <= 1) ctx.fillText(t, X + dx, Y + dy);
      ctx.fillStyle = '#e8402f'; for (let dx = -2; dx <= 2; dx++) for (let dy = -2; dy <= 2; dy++) if (dx || dy) ctx.fillText(t, X + dx, Y + dy);
      ctx.fillStyle = '#ffe14d'; ctx.fillText(t, X, Y); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; };   // 爆擊（18:43）：黃字紅框、比普通大
    const HX = hx - 17 * z, HY = hy - 11 * z, MX = mx + 2, MY = my - 19 * z;
    if (SKV === 1) { monBar(.55, .3); T('12', MX, MY, '#ffffff', 24); }                                         // 打中
    if (SKV === 2) { monBar(.25, .55); T('11', MX - 6, MY - 22, '#ffffff', 20, .5); T('9', MX + 6, MY, '#ffffff', 24); }   // 連擊
    if (SKV === 3) { monBar(.0, .8); T('24', MX - 6, MY, '#ffe14d', 28); T('會心！', MX + 40, MY - 4, '#ffe14d', 14); }    // 爆擊
    if (SKV === 4) { monBar(.8, 0); T('-5', HX, HY, '#ff6b5a', 24); }                                           // 被打
    if (SKV === 5) { monBar(.8, 0); T('閃！', HX, HY, '#f4f0e6', 20); }                                          // 閃避
    if (SKV === 6) { monBar(.8, 0); T('擋！', HX, HY - 2, '#a8d8ff', 20); T('-1', HX + 2, HY + 18, '#a8d8ff', 14); }  // 格擋
    if (SKV === 7) { T('+3', HX, HY, '#7ee08a', 24); sparkle(); }                                               // 回復（打倒後）
    if (SKV === 8) { monBar(.0, .8); skillBox('重擊'); slash(); T('24', MX, MY, '#ffffff', 28); }                 // 技能
    if (SKV === 10) { monBar(.0, .8); skillBox('重擊'); slash(); T('24', MX - 6, MY, '#ffe14d', 28); T('會心！', MX + 40, MY - 4, '#ffe14d', 14); T('-5', HX, HY, '#ff6b5a', 24); }
    if (SKV === 11) { monBar(.0, .8); CRIT('24', MX, MY - 2, 32); }
    if (SKV === 12) { monBar(.55, .3); T('12', MX, MY, '#ffffff', 24); }
    if (SKV === 13) { monBar(.0, .8); skillBox('重擊'); slash(); CRIT('48', MX, MY - 2, 32); T('-5', HX, HY, '#ff6b5a', 24); }
    if (SKV === 9) { monBar(.55, .3); T('12', MX, MY, '#ffffff', 24); T('-5', HX, HY, '#ff6b5a', 24); }          // 全畫面範例
  };
})();
