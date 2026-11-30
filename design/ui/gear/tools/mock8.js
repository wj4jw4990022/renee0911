(() => {
const PX = (rows, pal, s = 3) => { const w = rows[0].length, hh = rows.length; let r = '';
  rows.forEach((row, y) => [...row].forEach((ch, x) => { if (pal[ch]) r += `<rect x="${x}" y="${y}" width="1" height="1" fill="${pal[ch]}"/>`; }));
  return `<svg width="${w * s}" height="${hh * s}" viewBox="0 0 ${w} ${hh}" shape-rendering="crispEdges" style="display:block">${r}</svg>`; };
const P = { k:'#3f2631', m:'#8a96a3', l:'#cdd5dd', b:'#a0522d', o:'#d2884a', y:'#fac846', r:'#c84a4a', w:'#f2f2ee' };
const IC2 = {
  head:['....kkkk....','..kkllllkk..','.kllmmmmllk.','.klmmmmmmlk.','kllmmmmmmllk','klmkkkkkkmlk','klk......klk','kk........kk'],
  hand:['..k.k.k.....','.kokokok....','.kokokok.k..','.koooooookk.','.kooooooook.','.kooooooook.','..koooooook.','..kooooook..','...kkkkkk...'],
  foot:['...kkkk.....','...kbbk.....','...kbbk.....','...kbbk.....','...kbbkkkk..','..kbbbbbbbk.','..kbbbbbbbbk','..kkkkkkkkkk'],
  acc:['....kkkk....','...kyyyyk...','..kyk..kyk..','..ky.rr.yk..','..kyk..kyk..','...kyyyyk...','....kkkk....'],
  sub:['.kkkkkkkk.','.kmmmmmmk.','.kmllllmk.','.kmlrrlmk.','.kmlrrlmk.','..kmllmk..','...kmmk...','....kk....'],
};
const icon = (h, s, it, z = 32) => { const m = ZMAT[it ? it.z : 0]; return s === 'w' ? k2Img(wTypeOf(h), m, z) : s === 'body' ? (window.ARMT ? `<img src="${ARMT[m]}" width="${z}" height="${z}" style="image-rendering:pixelated">` : eqImg('armor' + m, z)) : k2Img(s === 'sub' ? subOf(h) : s === 'acc2' ? 'acc' : s, m, z); };
const NM = { w:'武器', sub:'副手', acc:'飾品', acc2:'飾品', head:'護額', body:'衣服', hand:'手套', foot:'鞋子' };
const slot = (h, s, sel) => { const g = gearOf(h), it = g[s]; if (s === 'sub' && !subOf(h)) return `<div class="cslot" style="flex:none;width:64px"><span class="cbx em" style="width:52px;height:52px"></span></div>`;
  const c = it ? ICOL[it.c].c : null;
  return `<div class="cslot" style="flex:none;width:${window.SZ||52}px"><span class="pb ns cbx" style="width:${window.SZ||52}px;height:${window.SZ||52}px;position:relative;display:flex;align-items:center;justify-content:center;${c ? `box-shadow:inset 0 0 0 3px ${c};` : ''}${sel ? 'outline:3px solid #fac846;outline-offset:2px;' : ''}">${it ? icon(h, s, it, window.IZ||32) : '<span class="f14 mu" style="opacity:.6">' + NM[s] + '</span>'}${it && it.f ? `<b style="position:absolute;right:3px;bottom:1px;font-size:12px;line-height:1;color:var(--text);text-shadow:1px 1px 0 #fff">+${it.f}</b>` : ''}</span></div>`; };
const bodyImg = h => { const cv = kenCanvas(h, 'idle', 0), c = cv.getContext('2d'), d = c.getImageData(0, 0, cv.width, cv.height).data; let x0 = cv.width, y0 = cv.height, x1 = 0, y1 = 0;
  for (let y = 0; y < cv.height; y++) for (let x = 0; x < cv.width; x++) if (d[(y * cv.width + x) * 4 + 3] > 10) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const w = x1 - x0 + 1, hh = y1 - y0 + 1, o = document.createElement('canvas'); o.width = w; o.height = hh; o.getContext('2d').drawImage(cv, x0, y0, w, hh, 0, 0, w, hh); return o.toDataURL(); };
window.SKSEL = null;
const ABC = { cri:'#e84537', reg:'#3fae4a', mp:'#2f7fe0', hit:'#a85cd0', eva:'#1e9ab4', aspd:'#c8961e', cmb:'#f08a2a', df:'#4a5068', hpp:'#d0548a' };
const ABN = { cri:'紅', reg:'綠', mp:'藍', hit:'紫', eva:'青', aspd:'黃', cmb:'橘', df:'鋼鐵黑', hpp:'粉紅' };
const topK = x => { let b = null, bv = -1; x.x.forEach(([k, v]) => { const w = k === 'hpp' || k === 'mp' ? v / 2 : v; if (w > bv) { bv = w; b = k; } }); return b; };
const HNAME = x => { const k = topK(x); return `<b style="color:${ABC[k]}">${ABN[k]}（${STAT_N[k]}）</b>`; };
const SUMS = (h, x) => { const m = {}; itemTxt(h, x).split('・').forEach(t => { const mm = t.match(/^(\S+?) \+([\d.]+)/); if (mm) m[mm[1]] = (m[mm[1]] || 0) + +mm[2]; }); return m; };
const CMP = (t, cur) => { const mm = t.match(/^(\S+?) \+([\d.]+)/); if (!mm) return t; const a = SUMS(H(), window.NEWIT)[mm[1]] || 0, b = SUMS(H(), cur)[mm[1]] || 0;
  return a > b ? `<b class="cg">${t}</b>` : a < b ? `<b class="cr">${t}</b>` : t; };
const HC = t => { for (const k in ABC) if (t.startsWith(STAT_N[k])) return `<b style="color:${ABC[k]}">${t}</b>`; return t; };
window.lootView = function(h){
  const g = gearOf(h), sel = window.SKSEL;
  const doll = `<div class="pb ofc"><div class="ofr"><b class="f16">身上的裝備</b><span class="rsp"></span><span class="ofl"${''}>${IC('戰力', 1)}<b class="f16" id="pw" style="display:inline-block">${Math.round(power(h))}</b></span></div>
    <div style="display:flex;align-items:stretch;justify-content:space-between;gap:4px">
      <div style="display:flex;flex-direction:column;gap:6px">${(window.LCOL||['head', 'body', 'hand', 'foot']).map(s => slot(h, s, sel === s)).join('')}</div>
      <div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px">
        <div style="position:relative;width:132px;height:150px;display:flex;align-items:flex-end;justify-content:center">
          <div style="position:absolute;bottom:6px;width:96px;height:14px;border-radius:50%;background:var(--shd);opacity:.5"></div>
          <img src="${bodyImg(h)}" style="position:relative;height:126px;image-rendering:pixelated;margin-bottom:12px"></div>
        <b class="f16">${esc(h.name)}</b><span class="f14 mu">${BRANCH[h.br] ? BRANCH[h.br].n[Math.max(0, (h.job || 1) - 1)] : CLS[h.cls].n} Lv${h.lv}</span>
        <div style="display:flex;gap:10px;margin-top:4px">${['w', 'sub'].map(s => slot(h, s, sel === s)).join('')}</div>
      </div>
      <div style="display:flex;flex-direction:column;gap:6px">${(window.RCOL||['acc']).map(s => slot(h, s, sel === s)).join('')}</div>
    </div>
    <div class="f14 mu">點格子看詳細、強化。外框顏色＝等級：<b style="color:${ICOL[0].tx}">白</b>・<b style="color:${ICOL[1].tx}">綠</b>・<b style="color:${ICOL[2].tx}">藍</b>・<b style="color:${ICOL[3].tx}">紫</b>・<b style="color:${ICOL[4].tx}">金</b></div></div>`;
  const st = statPanel(h); const stats = st.slice(0, st.indexOf('</div></div>') + 12);
  const chestRow = c => `<div class="ofr zr" style="gap:8px">${chestSvg(c.t, 3)}<div style="flex:1"><b class="f16">${CHEST[c.t].n}</b><div class="f14 mu">${ZONES[c.z].n}・成功率 ${Math.round(CHEST[c.t].p * 100)}%</div></div><button class="pb au" style="min-width:72px;min-height:40px;font-size:16px">開箱</button></div>`;
  const ware = [...S.ware].sort((a, b) => b.t - a.t || b.z - a.z);
  const box = `<div class="pb ofc"><div class="ofr" style="gap:8px"><b class="f16">寶箱</b><span class="rsp"></span>${keySvg(false)}<b class="f16">×${S.keys || 0}</b></div>${ware.slice(0, 3).map(chestRow).join('')}</div>`;
  return doll + stats + box;
};
window.SKDETAIL = h => { const it = gearOf(h).hand, col = ICOL[it.c], p = forgeP(it);
  openPop(`<div class="ofr" style="gap:10px"><span class="pb ns cbx" style="width:60px;height:60px;display:flex;align-items:center;justify-content:center;box-shadow:inset 0 0 0 3px ${col.c}">${icon(h, 'hand', it)}</span>
    <div><b class="f22" style="color:${col.tx}">${esc(itemName(h, it))}</b><div class="f14 mu">${col.n}・${ZONES[it.z].n}・手套</div></div></div>
    <div class="pb ofc" style="margin:10px 0 0;background:#fff8e8">${itemTxt(h, it).split('・').map(t => `<div class="f16">${t}</div>`).join('')}</div>
    <div class="f14 mu" style="margin:6px 0">強化一級：爆擊、命中 +10%（最多 +10）</div>
    <div class="ofr" style="gap:8px">${priceBtn('style="flex:1;min-height:48px"', p, S.gold < p, '強化 +1')}<button class="pb" style="flex:1;min-height:48px;font-size:16px">回收（+${fmt(recycleP(it))} 金）</button></div>`, '手套', IC('鐵匠', 2), true);
  $('popOk').style.display = 'none'; };
window.SKLOOT = h => { const cur = gearOf(h).foot, it = { slot:'foot', z:3, c:4, x:[['eva', 8], ['cri', 7], ['reg', 2]], f:0 }; window.NEWIT = it;
  const card = (t, x) => { const col = ICOL[x.c]; return `<div class="pb" style="flex:1;padding:8px;background:#fff8e8;box-shadow:inset 0 0 0 3px ${col.c};display:flex;flex-direction:column;gap:4px">
    <div class="f14 mu">${t}</div><div class="ofr" style="gap:6px"><span class="pb ns cbx" style="width:44px;height:44px;display:flex;align-items:center;justify-content:center">${icon(h, 'foot', x)}</span><div style="min-width:0"><b class="f16" style="color:${col.tx}">${esc(itemName(h, x))}</b><div class="f14 mu">${col.n}</div></div></div>
    ${itemTxt(h, x).split('・').map(t => `<div class="f14">${t === '' ? '' : (x === window.NEWIT ? CMP(t, cur) : t)}</div>`).join('')}</div>`; };
  openPop(`<div style="text-align:center;margin-bottom:6px">${chestSvg(2, 6, true)}<div class="f14 mu">打開了金箱・${ZONES[it.z].n}</div></div>
    <div class="ofr" style="gap:8px;align-items:stretch">${card('身上', cur)}<b class="f22" style="align-self:center">→</b>${card('新的', it)}</div>
    <div style="height:8px"></div>
    <div class="ofr" style="gap:8px"><button class="pb au" style="flex:1;min-height:48px;font-size:16px">換上<div class="f14">舊的回收 +${fmt(recycleP(cur))} 金</div></button><button class="pb" style="flex:1;min-height:48px;font-size:16px">不換<div class="f14">新的回收 +${fmt(recycleP(it))} 金</div></button></div>`, '開箱', IC('寶物', 2), true);
  $('popOk').style.display = 'none'; };
window.PWANIM = d => { const pw = document.getElementById('pw'), r = pw.getBoundingClientRect(), v0 = +pw.textContent;
  if (!document.getElementById('pwcss')) { const st = document.createElement('style'); st.id = 'pwcss'; st.textContent = `@keyframes pwUp{0%{transform:translate(0,0) scale(.4);opacity:0}15%{transform:translate(0,-6px) scale(1.35);opacity:1}30%{transform:translate(0,-10px) scale(1)}80%{opacity:1}100%{transform:translate(0,-46px) scale(1);opacity:0}}@keyframes pwBump{0%,100%{transform:scale(1)}20%{transform:scale(1.4)}}`; document.head.appendChild(st); }
  const f = document.createElement('div'); f.textContent = `戰力 ${d > 0 ? '▲' : '▼'}${Math.abs(d)}`;
  f.style.cssText = `position:fixed;right:${innerWidth - r.right}px;top:${r.top + 18}px;transform-origin:right center;z-index:9999;font:bold 22px var(--font,sans-serif);color:${d > 0 ? '#2e9e4a' : '#d03c32'};text-shadow:2px 0 #fff,-2px 0 #fff,0 2px #fff,0 -2px #fff,2px 2px #3f2631;white-space:nowrap;animation:pwUp 1.4s ease-out forwards;pointer-events:none`;
  document.body.appendChild(f); pw.style.animation = 'pwBump .5s'; pw.style.color = d > 0 ? '#2e9e4a' : '#d03c32';
  const t0 = performance.now(); const tick = () => { const k = Math.min(1, (performance.now() - t0) / 600); pw.textContent = Math.round(v0 + d * k); if (k < 1) requestAnimationFrame(tick); else setTimeout(() => pw.style.color = '', 600); }; tick(); };
})();
