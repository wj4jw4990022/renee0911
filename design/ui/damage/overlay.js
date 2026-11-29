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
    const flash = () => { const off = document.createElement('canvas'); off.width = 48; off.height = 48; const g = off.getContext('2d'); g.imageSmoothingEnabled = false;
      drawSprite(g, h, 24, 39, false, now, { moving:false, left:false });
      g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(255,70,60,.42)'; g.fillRect(0, 0, 48, 48);
      ctx.imageSmoothingEnabled = false; ctx.drawImage(off, hx - 24 * z, hy - 39 * z, 48 * z, 48 * z); };
    if (SKV === 1) { monBar(.5, .25); T('8', mx + 2, my - 19 * z, '#ffffff', 24); T('7', mx + 10, my - 26 * z, '#ffffff', 18, .4); }
    if (SKV === 2) { monBar(.75, 0); T('-5', hx - 17 * z, hy - 11 * z, '#ff6b5a', 24); }
    if (SKV === 5) { monBar(.75, 0); T('擋 -2', hx - 17 * z, hy - 11 * z, '#a8d8ff', 20); }
    if (SKV === 3) { T('-5', hx - 17 * z, hy - 11 * z, '#ff6b5a', 24); }
    if (SKV === 4) { monBar(.5, .25); flash(); }
    if (SKV === 6) { monBar(.25, .25); T('會心！', mx + 2, my - 19 * z, '#ffe14d', 20); T('擦傷', hx - 17 * z, hy - 11 * z, '#ff9a8a', 18); }
  };
})();
