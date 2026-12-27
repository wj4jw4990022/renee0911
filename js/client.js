// §業-4-1　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · client.js：客戶那邊的人長什麼樣（「談什麼」那頁用，visit.js）；以前談成的好處做完照給（方絢 12/27「談加成拿掉」：不能再多要好處，舊進度談成的照原本給完）
'use strict';
// ---------- 客戶那邊的人 ----------
const NG_WHO = { guild:'公會的辦事員', vil:'村裡的人', mer:'商會的夥計', out:'據點的隊員', noble:'貴族家的管家', under:'戴兜帽的人' };
const NG_LOOK = { guild:['#3f6ea0', '#4f7eb4'], vil:['#8db050', '#c97b4a', '#b0586a'], mer:['#7a4f9a', '#5a5aa0'], out:['#8a5a41', '#6a6a4a'], noble:['#2f3550'], under:['#3a3f55'] };
function ngWho(e){ const p = e.gs.p, at = (L, k) => L[Math.floor(p / k) % L.length], sx = p % 2 ? 'f' : 'm';
  return { id:'gs' + p, name:'', role:'gs_' + e.k, sex:sx, age:[26, 34, 45, 38][p % 4], pw:0, seed:'gs' + e.k + p, hex:{ H:50, E:50, X:50, A:50, C:50, O:50 }, _cloth:at(NG_LOOK[e.k], 3), look:{ style:sx === 'f' ? at(['long', 'side'], 5) : at(['side', 'short'], 5), hair:e.k === 'noble' ? '#c8c4bc' : at(['#6b452d', '#5f4a6a', '#a8703f', '#8a8690'], 7), skin:at(['#f6dcc4', '#eab890', '#d8a888'], 11) } }; }
// 每一家的人身上一樣看得出來的東西
{ const R = g => (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(a, b, w, h); }, O = '#3f2631', in0 = (g, f) => { g.globalCompositeOperation = 'source-atop'; f(R(g)); g.globalCompositeOperation = 'source-over'; };
  GM_DECO.gs_guild = (g, y) => { const r = R(g); r(26, y + 12, 2, 2, '#f2c14e'); r(26, y + 12, 1, 1, '#fff3a0'); };
  GM_DECO.gs_mer = (g, y) => { const r = R(g); r(17, y - 1, 14, 4, O); r(19, y - 3, 10, 4, O); r(20, y - 1, 8, 2, '#7a4f9a'); r(20, y - 1, 8, 1, '#a87ac8'); };
  GM_DECO.gs_out = (g, y) => in0(g, r => { r(18, y + 10, 12, 2, '#c0503a'); r(18, y + 10, 12, 1, '#dc7a58'); });
  GM_DECO.gs_noble = (g, y) => in0(g, r => { r(22, y + 10, 4, 3, '#f4eee0'); r(23, y + 10, 2, 1, '#a02830'); });
  GM_DECO.gs_under = (g, y) => { const r = R(g); r(15, y - 1, 18, 5, O); r(15, y + 3, 4, 8, O); r(29, y + 3, 4, 8, O); r(18, y - 3, 12, 3, O); r(18, y, 12, 3, '#4a4f68'); r(19, y - 1, 10, 1, '#6a7090'); r(17, y + 3, 1, 6, '#4a4f68'); r(30, y + 3, 1, 6, '#4a4f68'); }; }

// ---------- 舊進度：以前談成的好處（報酬、期限、名聲已經寫在案子上，biz.js bizAfter 照給） ----------
// 做完：客戶給的素材（倉庫沒位子的，照素材價折成金幣）
function ngGift(o, nm){ const [k, n] = o.gift; o.gift = null; S.mat = S.mat || {};
  if (matRoom(k)) { S.mat[k] = (S.mat[k] || 0) + n; if (!offline) buyFx([{ src:matSrcURL(k), t:`+${n}` }]); /* 他頭上彈出素材和 +2 */ ev('good', '案子', `「${nm}」照談好的，客戶送來 ${matName(k)} ×${n}，放進倉庫了`); }
  else { const g = Math.round(matPrice(k) * n); S.gold += g; finAdd('mat', g); ev('good', '案子', `倉庫滿了，客戶送的 ${matName(k)} ×${n} 換成 ${fmt(g)} 金`); } }
// 重傷的錢客戶付：出這件任務時倒下，救治費不用事務所出（sim.js healPlan 看 h.careP）
let NG_CARE = 0;
{ const r0 = resolveMission; resolveMission = function(){ const o = H() && H().mission; NG_CARE = o && o.care || 0; try { return r0.apply(this, arguments); } finally { NG_CARE = 0; } }; }
{ const n0 = nearDeath; nearDeath = function(){ const h = H(); if (h) h.careP = NG_CARE;   /* 只認這件任務結算的時候：晚上的案子白天也掛在身上，不能看 h.mission */ return n0.apply(this, arguments); }; }
{ const d0 = dyingChoose; dyingChoose = function(k){ const h = H(), w = h && h.careP; try { return d0.apply(this, arguments); } finally { if (w) { h.careP = 0; if (k === 1) ev('good', '神官', `照談好的，救${h.name}的錢${BIZ[w].n}付了`); } } }; }
