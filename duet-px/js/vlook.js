// §K2　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · vlook.js：看村子別的地方（v21.60，開發者 12/13 選甲，草圖 docs/草圖/草圖_看村子_甲_小地圖.jpg）
//   方絢 12/25：小地圖分兩頁。「村莊」＝村子；租過王都分部才在下面多「村子｜王都」兩顆。「野外」＝原本七區那幾頁（wild.js cellCard）
//   點一棟，鏡頭過去停在那裡；左下「回○○身上」按了回去跟著他。V.look 不存檔。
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
// ---------- 兩頁：「村莊」「野外」 ----------　§K2-5
let MAPL = {};   // 這次打開小地圖，兩頁各停在哪（來回切不會跑掉；關掉就忘記）
const vlkCap = () => !!(S.cb && S.cb.on != null);   // 分部開張過（關門也算：留著、變灰）
const zoneAt = x => ZONES.findIndex(Z => x <= Z.rect0[2] + 14);   // 走在路上：照他站的位置
const vlkBackW = h => h.act === 'home' || (h.act === 'mission' && mPhase(h) === 'back');   // 收工走回村的路上（打怪、委託都算）：照他站的位置，不標在哪一層、哪一棟
const vlkWildC = (h, z) => vlkBackW(h) ? -1 : postIn(h) ? 0 /* 住小屋（委託過夜也算）：在第一層 */ : h.act === 'camp' ? h.campC || 0 : ['hunt', 'mission'].includes(h.act) ? cellOf(z) : h.act === 'post' ? 0 : -1;   // 在第幾層
const vlkWildZ = h => { const z = vlkBackW(h) ? zoneAt(h.x) : h.act === 'hunt' ? h.zone : h.act === 'mission' && h.mission ? h.mission.z : h.act === 'camp' ? h.campZ : h.act === 'post' ? h.postZ : zoneAt(h.x); return z >= 0 && ZONES[z] ? z : 0; };   // 他在野外哪一區（紮營、住據點也算）
// 他在哪一頁：'v' 村子、'c' 王都、'w' 野外
function vlkWhere(h){ if (['dead', 'retired', 'left', 'gone', 'private', 'visit'].includes(h.act)) return ''; if (cbAt(h)) return 'c';   /* 做荒地委託、晚上住分部：人在王都 */ if (heroMap(h) === 'vil') return cnAway(h) && !(TRIP && TRIP.k === 'tour') /* 還在村子走去坐車、或馬車剛進站 */ ? 'c' : 'v'; if (!vlkBackW(h) && ((h.act === 'hunt' && h.zone >= 0) || (h.act === 'mission' && h.mission && h.mission.z >= 0))) return 'w'; return wGroup(h.x) === 'c' ? 'c' : 'w'; }
// 打開時先看他在的那一頁；他在王都但沒租分部：看村子
function vlkStart(h){ const w = vlkWhere(h); return w === 'w' ? vlkWildZ(h) : w === 'c' && vlkCap() ? 'c' : 'v'; }
const vlkCapDot = () => vlkCap() && !capOn() && cbShutOk();   // 分部關著、錢夠補房租了
const vlkI = (on, k) => `<i class="d" data-vd="${k}" role="img" aria-label="有事"${on ? '' : ' hidden'}></i>`, vlkF = (on, h) => on ? `<span class="f">${pimg(h)}</span>` : '';
function vlkTop(h){ const w = vlkWhere(h), vil = typeof MAPZ === 'string', inV = w === 'v' || w === 'c' && vlkCap();
  return `<div class="vlp"><button class="vlpb${vil ? ' g' : ''}" data-mt="v">${vlkF(inV, h)}<b>村莊</b>${vlkI(!vil && (vlkDots().size || vlkCapDot()), 't')}</button><button class="vlpb${vil ? '' : ' g'}" data-mt="w">${vlkF(w === 'w', h)}<b>野外</b></button></div>`; }
function vlkSub(h){ if (!vlkCap()) return ''; const c = MAPZ === 'c', w = vlkWhere(h);   // 沒租過分部：只有村子，不多一排按鈕
  return `<div class="vls"><button class="pb mzt${c ? '' : ' g'}" data-mz="v">${vlkF(w === 'v', h)}村子${vlkI(c && vlkDots().size, 'v')}</button><button class="pb mzt${c ? ' g' : ''}${capOn() ? '' : ' gy'}" data-mz="c">${vlkF(w === 'c', h)}王都${S.capSeen ? '' : '<em>新</em>'}${vlkI(!c && vlkCapDot(), 'c')}</button></div>`; }
// 卡片高度：照村子有幾排房子算，每一頁都一樣高，換頁不會跳（css #mBox:has(.vlp)）
function vlkFit(){ $('mBox').style.setProperty('--vr', VLK_T.reduce((a, [t]) => a + Math.ceil(vlkSlots(t).length / 4), 0)); $('mBox').style.setProperty('--vs', vlkCap() ? 1 : 0); }
function vlkTabs(mode){ const B = $('mBox'); B.querySelectorAll('[data-mz]').forEach(b => b.onclick = () => { const k = b.dataset.mz; MAPZ = k === 'v' || k === 'c' ? k : +k; cellCard(mode, 1); });
  B.querySelectorAll('[data-mt]').forEach(b => b.onclick = () => { const k = b.dataset.mt; MAPZ = MAPL[k] ?? (k === 'v' ? 'v' : vlkWildZ(H())); cellCard(mode, 1); }); }
// 王都那一頁：九棟，照上中下三層排；點一棟鏡頭過去
const VLC_T = [[2, '最上層'], [1, '中層'], [0, '大街']];
function vlkCapHere(h){ if (vlkWhere(h) !== 'c') return null; if (cnAway(h)) return capBld('arena'); if (cbAt(h)) return capBld('branch'); if (vlkBackW(h)) return null;   // 只是路過
  const t = CAPG.reduce((a, y, i) => Math.abs(y - h.y) < Math.abs(CAPG[a] - h.y) ? i : a, 0); return CAPB_L.filter(b => b.t === t).sort((a, b) => Math.abs(CAP.x0 + a.nx - h.x) - Math.abs(CAP.x0 + b.nx - h.x))[0] || null; }
const vlkCapPic = b => b.img ? (BFRONT[b.img] || [])[2] : (CAPART[b.art] || [])[2];
function vlkCapPage(h){ const me = vlkCapHere(h), on = capOn();
  return `<div class="vlt${on ? ' r' : ''}">${on ? '點一棟，鏡頭就過去' : '分部關著，補清房租就能用（在「業務」頁）'}</div>` + VLC_T.map(([t, n]) => `<div class="vlg">${n}</div><div class="vlr">${CAPB_L.filter(b => b.t === t).map(b => { const p = vlkCapPic(b), is = b === me;
    return `<button class="vlb${is ? ' h' : ''}${on ? '' : ' gy'}" data-vc="${CAPB_L.indexOf(b)}">${p ? `<img class="b" src="${p}" alt="">` : ''}<span class="n">${b.id === 'branch' ? '分部' : esc(b.n)}</span>${vlkF(is, h)}</button>`; }).join('')}</div>`).join(''); }
// 鏡頭過去王都那一棟（cap：看野外這一段；不用 me，那是「鏡頭跟著你」。高度照那一層的路面，跟 branch.js cbLook 同一套）
function vlkGoCap(b){ vlkGo({ x:CAP.x0 + b.nx - 1, w:2, t:0, y:128 - (CAPG[0] - CAPG[b.t]) }); Object.assign(V.look, { cap:1 }); }
function vlkPage(h){ const D = vlkDots(), me = vlkHere(h), hm = h.child ? 3 : famRing(h) ? 2 : h.house ? 1 : 0;
  return `<div class="vlt r">${vlkWhere(h) === 'c' && !vlkCap() ? `${esc(h.name)}在王都` : '點一棟，鏡頭就過去・黃點＝那裡有事'}</div>` + VLK_T.map(([t, n]) => `<div class="vlg">${n}</div><div class="vlr">${vlkSlots(t).map(b => { const F = b.vb ? [0, 0, vbPic(b.vb)] : BFRONT[fName(b.k, b.i, stageOf(), hm)], on = D.has(b), is = b === me;
    return `<button class="vlb${is ? ' h' : ''}" data-vl="${vlkAll().indexOf(b)}">${F ? `<img class="b" src="${F[2]}" alt="">` : ''}<span class="n">${esc(vlkName(b, h))}</span><i class="d" role="img" aria-label="有事"${on ? '' : ' hidden'}></i>${is ? `<span class="f">${pimg(h)}</span>` : ''}</button>`; }).join('')}</div>`).join(''); }
const vlkOpen = () => MAPZ != null && $('mission').classList.contains('on') && !!$('mBox').querySelector('.vlp');   // 小地圖開著（不管哪一頁）
// 他在野外時村子沒在更新，打開小地圖後才補上「現在誰在哪」，黃點跟著重看
setInterval(() => { try { if (!vlkOpen()) return; const D = vlkDots(), dt = { t:typeof MAPZ !== 'string' && (D.size || vlkCapDot()), v:MAPZ === 'c' && D.size, c:MAPZ === 'v' && vlkCapDot() }; $('mBox').querySelectorAll('[data-vd]').forEach(e => { e.hidden = !dt[e.dataset.vd]; }); $('mBox').querySelectorAll('[data-vl]').forEach(b => { b.querySelector('.d').hidden = !D.has(vlkAll()[+b.dataset.vl]); }); } catch (e) {} }, 250);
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
