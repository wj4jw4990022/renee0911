// §K總-15　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · itembox.js：點一樣物品（素材、卷軸、石頭、藥水、寶物、裝備、商店的貨）→ 旁邊浮出小框寫作用，不跳整頁（方絢 12/27「點一下浮出小框框顯示作用，不用整頁」）
//   還是用 openPop 那一層（時間停住、✕、點旁邊關掉都一樣），只是縮成小框、貼著被點的那一樣。內容各自寫在 loot.js、ware.js、scroll5.js、cards.js、office9.js、pages7.js
'use strict';
const ITB_B = /^(mt_s_|po_c_|gs_|hg_[st]_|sh_(pot_|gift_|s\d$|day_|b[xd]$))/, ITB_O = /^(tre_|shp_|trepick$)/;   // 哪些格子算「一樣物品」
let ITA = null, ITB_MO = 0, ITB_DN = 0, ITB_SIG = '';   // ITA＝剛剛點的是哪一格（只記代號：頁面重畫後格子會換新的）；ITB_MO＝「更多」開著；ITB_DN＝這次開在下面還是上面（開「更多」不換邊）；ITB_SIG＝上次排好的位置
const itIs = b => !!b && (ITB_B.test(b.dataset.b || '') || ITB_O.test(b.dataset.of || '')), itSel = b => b.dataset.b ? `[data-b="${b.dataset.b}"]` : `[data-of="${b.dataset.of}"]`;
const itAll = s => [...document.querySelectorAll('#sheet ' + s)], itOn = () => $('mission').classList.contains('itb');
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#sheet [data-b], #sheet [data-of]'); if (!b) return; if (!itIs(b)) { ITA = null; return; } const s = itSel(b); ITA = { s, i:itAll(s).indexOf(b) }; }, true);
const itEl = () => { if (!ITA) return null; const L = itAll(ITA.s), b = L[ITA.i] || L[0], r = b && b.getBoundingClientRect(); return r && r.width ? b : null; };
// 變回平常的大卡（openPop、closeMission 都會叫）
function itOff(){ const M = $('mission'); if (!M.classList.contains('itb')) return; const B = $('mBox'); M.classList.remove('itb', 'itin'); B.style.left = B.style.top = B.style.maxHeight = ''; const a = M.querySelector('.itar'); if (a) a.remove(); document.querySelectorAll('.itsel').forEach(x => x.classList.remove('itsel')); }
// 排位置：下面放得下放下面，不然上面；都放不下就放比較大的那邊、框裡面自己捲。找不到那一格（從別的地方叫出來的）放正中間，沒有箭頭
function itPut(force){ if (!itOn()) return; const M = $('mission'), B = $('mBox'), a = M.querySelector('.itar'), el = itEl(), R = M.getBoundingClientRect(), z = UIZ || 1, r = el && el.getBoundingClientRect();
  document.querySelectorAll('.itsel').forEach(x => { if (x !== el) x.classList.remove('itsel'); }); if (el) el.classList.add('itsel');
  const sig = [R.width, R.height, z, r ? [r.left, r.top, r.width, r.height].map(Math.round) : 0].join(); if (!force && sig === ITB_SIG) return; ITB_SIG = sig;
  const sc = B.scrollTop; B.style.maxHeight = Math.floor((R.height - 16) / z) + 'px'; const w = B.offsetWidth * z; let h = B.offsetHeight * z, x = (R.width - w) / 2, y = (R.height - h) / 2;
  a.hidden = !el; if (el) { const G = 12 * z, top = r.top - R.top, bot = r.bottom - R.top, dn = R.height - bot - G - 8, up = top - G - 8, below = ITB_MO ? ITB_DN : h <= dn || h > up && dn >= up, room = below ? dn : up, cx = r.left - R.left + r.width / 2;
    if (!ITB_MO) ITB_DN = below;
    if (!ITB_MO && h > room && room > 200 * z) { B.style.maxHeight = Math.floor(room / z) + 'px'; h = room; }
    x = clamp(cx - w / 2, 8, Math.max(8, R.width - w - 8)); y = below ? bot + G : top - G - h; if (h > room) { y = clamp(y, 8, Math.max(8, R.height - h - 8)); a.hidden = true; }   // 「更多」長出來放不下：原地往旁邊推一點，不要整個跳到另一邊
    a.classList.toggle('dn', !below); a.style.left = clamp(cx, x + 18 * z, x + w - 18 * z) / z + 'px'; a.style.top = (below ? y : y + h) / z + 'px'; }
  B.style.left = x / z + 'px'; B.style.top = y / z + 'px'; B.scrollTop = sc; }
setInterval(() => { try { if (itOn()) itPut(); } catch (e) { console.error(e); } }, 150);   // 後面那頁重畫、手機轉向：重新對準那一格
// 開小框：f 是原本叫 openPop（或 ofPop）的那段。已經開著再叫一次＝換內容，留在原地
function itShow(f){ const was = itOn(); if (!was) ITB_MO = 0; f(); const M = $('mission'), B = $('mBox'); M.classList.add('itb'); M.classList.toggle('itin', !was); { const a = document.createElement('i'); a.className = 'itar'; M.appendChild(a); }
  const m = B.querySelector('.itm'), d = B.querySelector('.itd'); if (m) { const set = () => { d.hidden = !ITB_MO; m.textContent = ITB_MO ? '收起來 ▲' : '更多 ▼'; }; set(); m.onclick = e => { e.stopPropagation(); ITB_MO = ITB_MO ? 0 : 1; set(); itPut(1); }; }
  if ($('popOk')) $('popOk').style.display = 'none';
  // 點旁邊＝關掉；點到的剛好是另一樣物品，就直接換成那一樣（同一樣＝關掉）。空的裝備格、關不起來的卡不放行
  M.onclick = e => { if (e.target.id !== 'mission') return; const cur = itEl(), nx = document.elementsFromPoint(e.clientX, e.clientY).map(x => x.closest && x.closest('#sheet [data-b], #sheet [data-of]')).find(Boolean); closeMission();
    if (nx && nx !== cur && itIs(nx) && !nx.disabled && nx.isConnected && !(/^hg_s_/.test(nx.dataset.b || '') && !gearOf(H())[nx.dataset.b.slice(5)])) nx.click(); };
  itPut(1); }
// ---------- 小框裡的幾塊 ----------
const itHead = (ic, nm, sub) => `<div class="ith"><span>${ic}</span><div><b>${nm}</b>${sub ? `<small>${sub}</small>` : ''}</div></div>`;
const itUse = t => t ? `<div class="itu">${t}</div>` : '';
const itMore = L => { L = L.filter(Boolean); return L.length ? `<button class="itm" type="button">更多 ▼</button><div class="itd" hidden>${L.map(x => `<div>${x}</div>`).join('')}</div>` : ''; };
