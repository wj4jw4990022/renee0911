// §K2　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · vlook.js：看村子別的地方（v21.60，開發者 12/13 選甲，草圖 docs/草圖/草圖_看村子_甲_小地圖.jpg）
//   小地圖多一頁「村子」：點一棟，鏡頭過去停在那裡；左下「回○○身上」按了回去跟著他。V.look 不存檔。
'use strict';
const VLK_T = [[2, '山坡上', ['grave', 'mayor', 'temple', 'arena']], [1, '民宅區', ['house', 'home']], [0, '大街', ['inn', 'tavern', 'stage', 'office', 'guild', 'smith', 'tailor', 'shop', 'clinic', 'stable', 'station', 'gate']]];
const VLK_N = { office:'事務所', guild:'公會', station:'驛站' };
const vlkMid = b => b.x + b.w / 2;
const vlkAll = () => [...VSLOTS, ...VBLK];   // §村-1～3：開工以後的大樹、學堂、故事館也能點過去看（還沒開工的不列）（VBLK 在 vbuild.js）
const vlkSlots = t => [...VSLOTS.filter(b => b.t === t && VLK_T.find(r => r[0] === t)[2].includes(b.k)), ...VBLK.filter(b => b.t === t && vbBuilt(b.vb))];
const vlkNear = (t, x) => vlkSlots(t).sort((a, b) => Math.abs(vlkMid(a) - x) - Math.abs(vlkMid(b) - x))[0] || null;
// 他現在在哪一棟（在屋裡時他的位置就在門口，一樣算得出來）；人在野外＝null
function vlkHere(h){ if (heroMap(h) !== 'vil' || V.x == null || heroHidden(h)) return null; return vlkNear(V.st ? V.st.to : V.t || 0, villagePos(h)[0]); }
// 哪幾棟有事：跟地圖上的黃點、左上事務所那格同一套判斷
function vlkDots(){ const D = new Set(), add = (k, i) => { const b = VSLOTS.find(b => b.k === k && (k !== 'house' || b.i === i)); if (b) D.add(b); };
  const e = vcOn(); if (e) add(e.at, e.i); if (typeof stvWait === 'function') ['smith', 'office'].forEach(at => { if (stvWait(at)) add(at); });   // §故-2-3-演：鐵匠、金老闆在等你
  (S.byeT || []).forEach(T => { if (!byeCan(T)) return; if (BYE_B[T.id]) return add(BYE_B[T.id]);
    const p = T.id === 'reporter' && VC_OUT.has('reporter') && vilPos.get('reporter'), b = p && vlkNear(p.t || 0, p.x); if (b) D.add(b); });   // 記者沒有自己的房子：算他現在站的那一棟
  const w = byeWait(); if (w && vilPos.get(w.id) && byeAtDoor(w)) add(byeSpot()); return D; }   // 有人在事務所門口頂著「？」等你
function vlkName(b, h){ if (b.k === 'home') return HOME_B !== 'home' ? '出租小屋' : `${h.name}${famRing(h) ? '家' : '的家'}`;
  if (b.k === 'house') { const n = S.npcs.filter(n => n.alive && n.shop).slice(0, 4)[b.i]; return n ? n.shop.slice(0, 4) : '民宅'; }   // 跟地圖上的門牌同一套
  return VLK_N[b.k] || b.n; }
function vlkPage(h){ const D = vlkDots(), me = vlkHere(h), hm = h.child ? 3 : famRing(h) ? 2 : h.house ? 1 : 0;
  return `<div class="vlt">點一棟，鏡頭就過去・黃點＝那裡有事</div>` + VLK_T.map(([t, n]) => `<div class="vlg">${n}</div><div class="vlr">${vlkSlots(t).map(b => { const F = b.vb ? [0, 0, vbPic(b.vb)] : BFRONT[fName(b.k, b.i, stageOf(), hm)], on = D.has(b), is = b === me;
    return `<button class="vlb${is ? ' h' : ''}" data-vl="${vlkAll().indexOf(b)}">${F ? `<img class="b" src="${F[2]}" alt="">` : ''}<span class="n">${esc(vlkName(b, h))}</span><i class="d" role="img" aria-label="有事"${on ? '' : ' hidden'}></i>${is ? `<span class="f">${pimg(h)}</span>` : ''}</button>`; }).join('')}</div>`).join(''); }
// 他在野外時村子沒在更新，打開這頁後才補上「現在誰在哪」，黃點跟著重看
setInterval(() => { try { if (MAPZ !== 'v' || !$('mission').classList.contains('on')) return; const D = vlkDots(); $('mBox').querySelectorAll('[data-vl]').forEach(b => { b.querySelector('.d').hidden = !D.has(vlkAll()[+b.dataset.vl]); }); } catch (e) {} }, 250);
function vlkGo(b){ closeMission(); MAPZ = null; V.pan = null; V.drag = null; if (PIP.shown) { cam.snap = 1; scnFade(); } V.look = { b, hn:H().name, gen:S.gen }; }
function vlkBack(){ if (V.look) V.look = null; }
// 鏡頭還要不要停在那裡：換代、他不在了、演到大場面（劇場、大事）時自動回去
function vlkOn(h){ const L = V.look; if (!L) return null; if (offline || L.hn !== h.name || L.gen !== S.gen || ['dead', 'retired', 'left', 'dying'].includes(h.act) || (typeof DR !== 'undefined' && DR) || $('app').classList.contains('drama')) { V.look = null; return null; } return L.b; }
// 左下的按鈕（每一格更新，跟右下他的狀態列同一個高度）
{ const m0 = meetTop; meetTop = function(now){ m0(now);
    try { let el = $('vlkB'); const on = !!V.look && !(typeof sheetT !== 'undefined' && sheetT) && !$('app').classList.contains('chatx') && !($('evp') && $('evp').classList.contains('on')); $('app').classList.toggle('vlk', on);
      if (!on) { if (el) el.hidden = true; return; }
      if (!el) { el = document.createElement('button'); el.id = 'vlkB'; el.type = 'button'; el.className = 'vlkb'; el.onclick = e => { e.stopPropagation(); vlkBack(); }; $('app').appendChild(el); }
      const n = H().name; if (el._n !== n) { el._n = n; el.innerHTML = `${IC('跟拍', 1)}<span>回${esc(n)}身上</span>`; }
      el.hidden = false; zPlace(el, 'bottom', $('chat').getBoundingClientRect().top - 8 * (UIZ || 1)); } catch (e) { if (!scnErr++) console.error(e); } }; }
// 你去跟他說話、叫他做事：鏡頭先回到他身上，才看得到他的反應
{ const d0 = doCmd; doCmd = function(k){ vlkBack(); return d0(k); }; }
//   小選單是照他在畫面哪裡擺的：他不在畫面裡時，鏡頭先直接跳回去、畫好了再開
{ const o0 = openCmd; openCmd = function(){ if (!V.look) return o0(); const p = heroScr(); if (p && p.x > 0 && p.x < cv.clientWidth && p.y > 0 && p.y < cv.clientHeight) return o0();
    vlkBack(); cam.snap = 1; scnFade(); const t0 = performance.now(), go = () => { const q = heroScr(); if (q || performance.now() - t0 > 1500) return o0(); setTimeout(go, 80); }; setTimeout(go, 120); }; }   // 他在屋裡時要等屋內畫面亮起來才知道他站哪
// 他在野外、開著「村子」頁時，村子只是在背後更新誰在哪：只准畫在村子那一段，不蓋到野外的天空
{ const d0 = drawVillage; drawVillage = function(now){ if (cam.x - 180 / cam.z - 80 <= VW) return d0(now); ctx.save(); ctx.beginPath(); ctx.rect(-4000, -4000, VW + 4000, 8000); ctx.clip(); try { d0(now); } finally { ctx.restore(); } }; }
