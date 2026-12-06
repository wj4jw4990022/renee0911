// 勇者經紀人 · ware.js：v19.7 倉庫的藥水、寶箱、商店（E2、D3、K4-4b 甲、K4-4c 甲、K4-4f 甲）
'use strict';
// ---------- 藥水小中大（D3）：血量、體力、魔力 × 小中大；小級商店買，中、大級草藥 3 個＋工錢請診所做；事務所的藥水櫃，給阿雷帶 ----------
const PT = [['h', '血量', 'pots', 'potM', 'potL'], ['s', '體力', 'staPots', 'staM', 'staL'], ['m', '魔力', 'mpPots', 'mpM', 'mpL']], PSZ = ['小', '中', '大'];
const PV = { h:[.4, .7, 1], s:[30, 50, 80], m:[.5, .75, 1] }, PSHOP = { h:20, s:20, m:25 }, PFEE = [0, 20, 60];
const potKey = (k, i) => 'pot_' + k + i, potName = (k, i) => `${PT.find(p => p[0] === k)[1]}藥水（${PSZ[i]}）`;
const potOpen = i => i === 0 || (S && S.hero && S.hero.zonesSeen && (i === 1 ? S.hero.zonesSeen[2] : S.hero.zonesSeen[4]));   // 中＝荒地去過、大＝海岸去過
const carry = (h, k, i) => h[PT.find(p => p[0] === k)[2 + i]] || 0;
const potBox = () => (S.potBox = S.potBox || {});
const potTot = h => (h.pots || 0) + (h.potM || 0) + (h.potL || 0);
// 喝血量藥水：先喝最小夠用的
function drinkHp(h){ if (!potTot(h)) return false; const need = 1 - h.hp, i = need > .85 && h.potL ? 2 : need > .55 && h.potM ? 1 : h.pots ? 0 : h.potM ? 1 : 2; const f = PT[0][2 + i]; h[f]--; h.hp = Math.min(1, h.hp + PV.h[i]); return true; }
function potSync(h, after){ let used = potTot(h) - after; for (const f of ['pots', 'potM', 'potL']) { const u = Math.min(used, h[f] || 0); h[f] = (h[f] || 0) - u; used -= u; } }
function potGive(k, i){ const h = H(), f = PT.find(p => p[0] === k)[2 + i], bk = potKey(k, i); if (!(potBox()[bk] > 0) || (h[f] || 0) >= POT_MAX) return; potBox()[bk]--; h[f] = (h[f] || 0) + 1; toast(`給${h.name} 1 瓶${potName(k, i)}`); renderAll(); }
const HERBS = i => Object.keys(S.mat || {}).filter(k => /^g\d_1$/.test(k) && S.mat[k] > 0 && (i < 2 || +k[1] >= 4));
function potBrew(k, i){ const fee = Math.round(PFEE[i] * potDisc()); let need = 3; const hs = HERBS(i); if (hs.reduce((a, x) => a + S.mat[x], 0) < 3 || S.gold < fee || !potOpen(i)) return;
  hs.forEach(x => { const u = Math.min(need, S.mat[x]); S.mat[x] -= u; need -= u; if (!(S.mat[x] > 0)) delete S.mat[x]; }); S.gold -= fee; finAdd('shop', -fee); potBox()[potKey(k, i)] = (potBox()[potKey(k, i)] || 0) + 1; toast(`診所做好 1 瓶${potName(k, i)}`); renderAll(); }
let PSEL = 'h', PBREW = 1;
function potView(h){ const cell = (k, i) => { const n = potBox()[potKey(k, i)] || 0; return `<button class="pb ns pbx${n ? '' : ' dim'}${potOpen(i) ? '' : ' lock'}" data-b="po_c_${k}_${i}"><small>${PSZ[i]}</small>${matImgTag(potKey(k, i), 30)}<b class="mcn">${n}</b></button>`; };
  const hs = HERBS(PBREW), hn = hs.reduce((a, x) => a + S.mat[x], 0), fee = Math.round(PFEE[PBREW] * potDisc());
  return `<div class="pb ns ofc pcar"><span class="pcf">${pimg(h)}<small>${esc(h.name)}身上</small></span>${PT.map(([k]) => `<span class="pb ns pcc">${matImgTag(potKey(k, 0), 26)}<small>${carry(h, k, 0) + carry(h, k, 1) + carry(h, k, 2)}／${POT_MAX}</small></span>`).join('')}</div>
    <div class="pb ns ofc pcab"><div class="f14 pct">事務所的藥水櫃（小＝商店買；中、大＝草藥請診所做）</div>${PT.map(([k, n]) => `<div class="pcr"><b>${n}</b>${[0, 1, 2].map(i => cell(k, i)).join('')}</div>`).join('')}</div>
    <div class="pb ns ofc pbrew"><div class="f14 mu" style="text-align:center">做中、大級藥水</div><div class="smz">${PT.map(([k, n]) => `<button class="pb ns${PSEL === k ? ' g' : ''}" data-b="po_k_${k}">${n}</button>`).join('')}${[1, 2].map(i => `<button class="pb ns${PBREW === i ? ' g' : ''}" data-b="po_z_${i}" ${potOpen(i) ? '' : 'disabled'}>${PSZ[i]}${potOpen(i) ? '' : (i === 1 ? '（去過荒地開放）' : '（去過海岸開放）')}</button>`).join('')}</div>
      <div class="prr">${matImgTag('g0_1', 28)}<span class="f14">草藥 ${hn} 個${PBREW === 2 ? '（要海岸以後的）' : ''}<br><small class="mu">3 個做 1 瓶${PSZ[PBREW]}級・工錢 ${fee} 金</small></span><button class="pb ns au" data-b="po_brew" ${hn < 3 || S.gold < fee || !potOpen(PBREW) ? 'disabled' : ''}><b>請診所做</b></button></div></div>`; }
function potCard(k, i){ const h = H(), n = potBox()[potKey(k, i)] || 0;
  openPop(`<div class="mcd pcd"><span class="pb ns mci">${matImgTag(potKey(k, i), 64)}</span><div><b class="f16">櫃子裡 ${n} 瓶</b><div class="f14 mu">${esc(h.name)}身上 ${carry(h, k, i)} 瓶</div></div></div>
    <div class="pb ns ofc mtb pctb"><div><span>效果</span><b>${k === 's' ? `體力 +${PV.s[i]}` : `回${PV[k][i] >= 1 ? '滿' : Math.round(PV[k][i] * 10) + ' 成'}${k === 'h' ? '血量' : '魔力'}`}</b></div><div><span>怎麼來</span><b>${i ? `草藥 3 個＋工錢 ${PFEE[i]} 金，請診所做` : '商店買'}</b></div><div><span>商店</span><b>${i ? '買不到（只能請診所做）' : `${PSHOP[k]} 金一瓶`}</b></div><div><span>${esc(h.name)}怎麼喝</span><b>${k === 'h' ? '先喝最小夠用的' : k === 's' ? '體力快沒了才喝' : '要放技能沒魔力時喝'}</b></div></div>
    <div class="mcb"><button class="pb ns au" id="pcG" ${n && carry(h, k, i) < POT_MAX ? '' : 'disabled'}>現在給${esc(h.name)} 1 瓶</button><button class="pb ns" id="pcN">先不要</button></div>`, potName(k, i), '照顧', true);
  $('popOk').style.display = 'none'; $('pcN').onclick = closeMission; $('pcG').onclick = () => { potGive(k, i); potCard(k, i); }; }
function potBtn(c){ const [a, k, i] = c.split('_'); if (a === 'c') { potCard(k, +i); return; } if (a === 'k') PSEL = k; if (a === 'z') PBREW = +k; if (a === 'brew') { potBrew(PSEL, PBREW); return; } renderAll(); }
// ---------- 寶箱（E2）：木箱不用鑰匙；銀箱鑰匙斷一成、金箱兩成半，斷了就沒了（不能修）；開出金幣、素材包、卷軸、精英素材、方塊、寶物 ----------
const KEY_BREAK = [0, .1, .25];
function openChest2(id){ const h = H(); S.ware = S.ware || []; const i = S.ware.findIndex(c => c.id === id); if (i < 0) return; const ch = S.ware[i];
  if (ch.t > 0 && (S.keys || 0) < 1) { toast('沒有鑰匙'); return; }
  let broke = false; if (ch.t > 0) { S.keys--; broke = chance(KEY_BREAK[ch.t]); if (!broke) S.keys++; }   // 用了沒斷，鑰匙還在
  S.ware.splice(i, 1); const z = clamp(ch.z, 0, 6), got = [];
  const addM = (k, n) => { S.mat = S.mat || {}; S.mat[k] = (S.mat[k] || 0) + n; got.push(`${matName(k)} ×${n}`); };
  if (ch.t === 0) { const x = Math.random(); if (x < .4) { const g = Math.round(ZONES[z].gold * 25 * rand(.8, 1.2)); S.gold += g; finAdd('mat', g); got.push(`${fmt(g)} 金`); }
    else if (x < .8) { for (let t = 0, n = ri(3, 5); t < n; t++) addM(matKey(z, ri(0, 3)), 1); addM('g' + z + '_' + ri(0, 1), ri(1, 2)); if (chance(.2)) addM('r' + matKey(z, ri(0, 3)), 1); got.unshift('素材包：'); }
    else addM('s0', 1); }
  else if (ch.t === 1) { const x = Math.random(); if (x < .35) addM('s1', 1); else if (x < .65) addM('e' + z, 1); else addM('cube', 1); }
  else { const before = h.charms.length; findTreasure(z); got.push(h.charms.length > before ? '一個寶物（帶在身上）' : '一個寶物（放進寶物庫）'); if (chance(.6)) addM('cube', 1); else addM('s2', 1); }
  openPop(`<div style="text-align:center">${chestSvg(ch.t, 6, true)}<div class="f14 mu">${CHEST[ch.t].n}・${ZONES[z].n}</div></div><div class="pb ofc" style="text-align:center">${got.map(t => `<div class="f16">${esc(t)}</div>`).join('')}</div>${ch.t ? `<div class="f14 ${broke ? 'cr' : 'cg'}" style="text-align:center">${broke ? '鑰匙斷了（不能修）' : '鑰匙沒斷'}</div>` : ''}
    <div class="mcb"><button class="pb" id="ckMore" ${S.ware.some(c => c.t === 0 || (S.keys || 0) > 0) ? '' : 'disabled'}>再開一個</button><button class="pb au" id="ckOk">好</button></div>`, '開箱', IC('寶物', 2), true);
  $('popOk').style.display = 'none'; $('ckOk').onclick = () => { closeMission(); renderAll(); }; $('ckMore').onclick = () => { const nx = S.ware.find(c => c.t === 0 || (S.keys || 0) > 0); if (nx) openChest2(nx.id); }; renderAll(); save(); }
function chestView(h){ S.ware = S.ware || []; const bag = (h.bag || []).length;
  const shelfRow = t => { const g = {}; S.ware.filter(c => c.t === t).forEach(c => { (g[c.z] = g[c.z] || []).push(c); });
    return `<div class="csr"><div class="csl"><b>${CHEST[t].n}</b><small>${t ? `要鑰匙・斷 ${Math.round(KEY_BREAK[t] * 100)}%` : '不用鑰匙'}</small></div><div class="csb">${Object.keys(g).map(z => `<button class="ns csx" data-b="ck2_${g[z][0].id}"><small>${ZONES[z].n}</small>${chestSvg(t, 5)}${g[z].length > 1 ? `<b>×${g[z].length}</b>` : ''}</button>`).join('') || '<span class="f14 mu">（沒有）</span>'}</div></div>`; };
  return `<div class="pb ofc ckt">${pxImg(MAT_IMG.key, 32, 32)}<div><b class="f16">鑰匙 ${S.keys || 0} 把</b><small>斷了不能修</small></div><div><b class="f16">寶箱 ${S.ware.length}／${WARE_MAX}</b><small>${esc(h.name)}身上還背 ${bag} 個</small></div></div>
    <div class="pb ofc cshelf"><div class="f14 mu" style="text-align:center">寶箱架（點一個開）</div>${[2, 1, 0].map(shelfRow).join('')}</div>
    <div class="pb ofc mnote f14">木：金幣、素材包、卷軸｜銀：卷軸、精英素材、方塊<br>金：那一區的寶物＋方塊或好卷軸</div>`; }
// ---------- 方塊：一件裝備的附帶能力重新擲一次（條數、範圍照稀有度） ----------
function useCube(sl){ const h = H(), it = gearOf(h)[sl]; S.mat = S.mat || {}; if (!it || !(S.mat.cube > 0)) return; S.mat.cube--; if (!(S.mat.cube > 0)) delete S.mat.cube;
  const nw = mkItem(h, it.slot, it.z, it.c); it.x = nw.x; toast('附帶能力重新擲了一次'); renderAll(); save(); }
// ---------- 商店（K4-4f 甲）：小級藥水、卷軸 +2%／+6%、禮物、便當；事務所付錢，買的東西放倉庫 ----------
const SHOP = [['藥水', [['pot_h0', 20], ['pot_s0', 20], ['pot_m0', 25]]], ['卷軸', [['s0', 40], ['s1', 120]]], ['禮物、便當', [['gift_cake', 30], ['gift_wine', 60], ['gift_flower', 15], ['gift_bento', 20]]]];
const GIFT_N = { gift_cake:'甜點禮盒', gift_wine:'好酒', gift_flower:'花束', gift_bento:'便當' };
const shopImg = k => k === 'gift_wine' ? (typeof ART !== 'undefined' && ART.room && ART.room.mug ? `<canvas class="shw" data-room="mug" width="32" height="32"></canvas>` : '') : matImgTag(k, 32);
function storeView(h){ const tao = typeof npc === 'function' ? S.npcs.find(n => n.alive && n.shop) : null;
  return `<div class="pb ofc ckt" style="background-color:#fff6c8"><span class="prf">${tao ? pimg(tao) : (typeof faceOf === 'function' ? faceOf(null, '瑪莎') : IC('金幣', 2))}</span><div style="flex:1;text-align:center"><b class="f16">${tao ? esc(tao.title || '商店') + '的' + esc(tao.name) : '商店的瑪莎'}：「今天要買什麼呀？」</b><small>事務所付錢・買的東西放倉庫</small></div></div>
    ${SHOP.map(([n, L]) => `<div class="pb ns shh">${n}</div><div class="shg">${L.map(([k, p]) => `<button class="pb ns shc2" data-b="sh_${k}" ${S.gold < p ? 'disabled' : ''}>${shopImg(k)}<small>${k.startsWith('pot_') ? potName(k[4], 0) : k.startsWith('gift_') ? GIFT_N[k] : SCR_N[+k.slice(1)]}</small><b>${p} 金</b></button>`).join('')}</div>`).join('')}`; }
function shopBuy(k){ const L = SHOP.flatMap(x => x[1]), e = L.find(x => x[0] === k); if (!e || S.gold < e[1]) return; S.gold -= e[1]; finAdd('shop', -e[1]);
  if (k.startsWith('pot_')) potBox()[k] = (potBox()[k] || 0) + 1; else { S.mat = S.mat || {}; S.mat[k] = (S.mat[k] || 0) + 1; }
  toast(`買了 ${k.startsWith('pot_') ? potName(k[4], 0) : k.startsWith('gift_') ? GIFT_N[k] : SCR_N[+k.slice(1)]}`); renderAll(); }
function shopDrawCanvas(){ document.querySelectorAll('canvas.shw').forEach(c => { if (c._d) return; c._d = 1; try { const src = rideCanvas(c.dataset.room, 'room'), g = c.getContext('2d'), s = Math.min(32 / src.width, 32 / src.height); g.imageSmoothingEnabled = false; g.drawImage(src, (32 - src.width * s) / 2, (32 - src.height * s) / 2, src.width * s, src.height * s); } catch (e) {} }); }
