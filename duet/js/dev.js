// §K2　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// v19.77 開發者試用（開發者 12/6「新增一個新的功能，叫做開發者試用，讓我可以看到各地區的畫面，還可以放大縮小畫面」）：
//   設定頁最下面的按鈕打開；上面一排選地區（點了跳過去、整區塞進畫面）、右邊 ＋／－ 放大縮小、手指或滑鼠拖曳移動、兩指或滾輪縮放；
//   看的時候每條路線四層都打開（只畫給你看，不改存檔），按「離開」回到勇者身上
let DEV = null;
function devSpots(){ const yb = RY1 + 3 * DH + 30, L = [['村子', 0, VW, VTOP, VH]];   // [名字, 左, 右, 上, 下]
  ZONES.forEach((Z, z) => { const r = Z.rect0; L.push([Z.n, r[0] - 10, r[2] + 24, 40, yb]); if (z === 1 && CAP.x1 > CAP.x0) L.push(['王都', CAP.x0, CAP.x1 + 14, -160, 170]); });
  return L; }
function devGo(i){ const s = devSpots()[i]; if (!s || !DEV) return; const [, a, b, t, u] = s; DEV.i = i; DEV.x = (a + b) / 2; DEV.y = (t + u) / 2; DEV.z = clamp(Math.min(360 / (b - a), SH / (u - t)), .15, 8); devBar(); }
function devZoom(k){ if (DEV) DEV.z = clamp(DEV.z * k, .15, 8); }
function devBar(){ const d = $('devBox'); if (!d) return; d.querySelectorAll('[data-dv]').forEach(b => { const on = +b.dataset.dv === DEV.i; b.style.background = on ? '#f2c14e' : '#2b2f40'; b.style.color = on ? '#2b2f40' : '#fff'; }); }
function devOpen(){ if (typeof closeSheet === 'function') closeSheet(); const host = cv.parentElement; let d = $('devBox');
  if (!d) { d = document.createElement('div'); d.id = 'devBox'; host.appendChild(d); }
  const bs = 'border:2px solid #3f2631;border-radius:8px;padding:4px 9px;font-size:14px;font-weight:bold;cursor:pointer;white-space:nowrap';
  d.style.cssText = 'position:absolute;inset:0;z-index:20;touch-action:none;cursor:grab';
  d.innerHTML = `<div style="position:absolute;left:6px;right:6px;top:6px;display:flex;gap:5px;overflow-x:auto;padding-bottom:2px">${devSpots().map((s, i) => `<button data-dv="${i}" style="${bs}">${s[0]}</button>`).join('')}</div>
    <div style="position:absolute;right:8px;top:50%;transform:translateY(-50%);display:flex;flex-direction:column;gap:6px">
      <button data-dz="1.25" style="${bs};font-size:20px;background:#fff;color:#2b2f40">＋</button><button data-dz="0.8" style="${bs};font-size:20px;background:#fff;color:#2b2f40">－</button></div>
    <button id="devOut" style="${bs};position:absolute;left:8px;bottom:10px;background:#e0624a;color:#fff">離開開發者試用</button>
    <div style="position:absolute;right:8px;bottom:12px;font-size:12px;color:#fff;background:rgba(0,0,0,.45);padding:2px 6px;border-radius:6px">拖曳移動・兩指或滾輪縮放・不會改存檔</div>`;
  DEV = { i:0, x:0, y:0, z:1 }; const cur = devSpots().findIndex(s => cam.x >= s[1] && cam.x <= s[2]); devGo(cur >= 0 ? cur : 0);
  d.querySelectorAll('[data-dv]').forEach(b => b.onclick = e => { e.stopPropagation(); devGo(+b.dataset.dv); });
  d.querySelectorAll('[data-dz]').forEach(b => b.onclick = e => { e.stopPropagation(); devZoom(+b.dataset.dz); });
  $('devOut').onclick = e => { e.stopPropagation(); devClose(); };
  const P = new Map(); let pinch = 0;
  const ppx = () => 360 / (cv.clientWidth || 360);   // 畫面上 1 點＝地圖上幾格（還要除以放大倍率）
  d.onpointerdown = e => { if (e.target.closest('button')) return; d.setPointerCapture(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY]); d.style.cursor = 'grabbing'; pinch = 0; };
  d.onpointermove = e => { if (!P.has(e.pointerId) || !DEV) return; const o = P.get(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY]);
    if (P.size >= 2) { const [p, q] = [...P.values()], dd = Math.hypot(p[0] - q[0], p[1] - q[1]); if (pinch) devZoom(dd / pinch); pinch = dd; return; }
    DEV.x -= (e.clientX - o[0]) * ppx() / DEV.z; DEV.y -= (e.clientY - o[1]) * ppx() / DEV.z; };
  d.onpointerup = d.onpointercancel = e => { P.delete(e.pointerId); pinch = 0; if (!P.size) d.style.cursor = 'grab'; };
  d.onwheel = e => { e.preventDefault(); devZoom(Math.exp(-e.deltaY * .0015)); };
  document.addEventListener('keydown', devKey); }
function devKey(e){ if (e.key === 'Escape') devClose(); }
function devClose(){ DEV = null; const d = $('devBox'); if (d) d.remove(); document.removeEventListener('keydown', devKey); cam.snap = 1; }
// v19.82（開發者 12/6「將雪山的怪物放進去我看看」）：開發者試用時，每條路線四層都站一排這區的怪給你看（只畫出來，不會真的打）
//   入口那層＝最弱的兩種、往下越來越強，最深那層有精英怪；怪腳底跟真的怪一樣貼在路面上
function devMons(now){ if (!DEV) return; const hw = 180 / cam.z, L = cam.x - hw - 40, R = cam.x + hw + 40, ROW = [['a', 'c', 'a'], ['a', 'c', 'b'], ['c', 'b', 'd'], ['b', 'd', 'e']];
  for (let z = 1; z < ZONES.length; z++) { const r = ZONES[z].rect0; if (r[2] < L || r[0] > R) continue;
    const a = (typeof safeEnd === 'function' ? safeEnd(z) : r[0] + 120) + 24, b = r[2] - 60;
    ROW.forEach((K, c) => { const y = WY1 + c * DH - 1; K.forEach((k, i) => { const x = Math.round(a + (b - a) * (i + .5) / K.length + (c % 2 ? 18 : 0)), f = Math.floor(now / 240 + i + c) % 4;
      drawMonster(ctx, 'z' + z + k, x, y, 'idle', f, false, (i + c) % 2 === 1, i); }); }); } }
