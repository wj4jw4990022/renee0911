// ================= v18.6：寶箱、鑰匙、裝備等級（外框顏色）、鐵匠強化／回收、魔力（11/29 21:50～22:11 定案，docs/勇者經紀人_寶箱與魔力.md） =================
// 裝備只從寶箱開。勇者撿到寶箱背在身上（最多 5 個），回村睡覺時放進事務所倉庫（20 個）；鑰匙一種，開銀箱八成、金箱五成會成功，失敗鑰匙斷掉（鎖匠 30 金修好）。
// 裝備：{ slot, z:寶箱的區域 0～6, c:顏色 0 白 1 綠 2 藍 3 紫 4 金, x:[[能力, 數值]] 附帶, f:強化 0～10 }；勇者身上 h.gear = { w, body, head, hand, foot, acc, sub }

const ICOL = [{ n:'普通', c:'#e8e2d4', tx:'#8a8070' }, { n:'優良', c:'#6ccf6a', tx:'#3f9a3d' }, { n:'稀有', c:'#59a8ff', tx:'#2f7fd6' }, { n:'罕見', c:'#b77cff', tx:'#8a4fd6' }, { n:'傳說', c:'#f2c14e', tx:'#b8860b' }];
const COL_BASE = [1, 1.1, 1.2, 1.35, 1.5], COL_EXTRA = [0, 1, 1, 2, 3], COL_RANGE = [null, [2, 4], [4, 7], [4, 7], [6, 10]];
const ZMAT = [0, 0, 1, 1, 2, 2, 3];
const WATK_Z = [1, 1.3, 1.6, 2.1, 2.6, 3.4, 4.2];
const SLOT_BASE = { body:{ k:'df', v:[4, 8, 12, 17, 22, 27, 32] }, head:{ k:'hpp', v:[4, 8, 12, 17, 22, 28, 35] }, hand:{ k:'cri', v:[2, 3, 4, 5.5, 7, 8.5, 10], k2:'hit', v2:[1, 1.5, 2, 3, 4, 5, 6] },   // v18.14：手套多一項命中
 
  foot:{ k:'aspd', v:[2, 3, 5, 6.5, 8, 10, 12], k2:'eva', v2:[1, 1.5, 2, 3, 4, 5, 6] }, acc:{ k:'reg', v:[1, 1.5, 3, 4, 5, 6.5, 8], k2:'mp', v2:[4, 6, 8, 11, 14, 17, 20] } };
const SUB_BASE = { shield:{ k:'blk', v:[4, 6, 8, 10, 12, 14, 16] }, quiver:{ k:'cmb', v:[3, 4.5, 6, 8, 10, 12, 14] }, book:{ k:'cri', v:[2, 3, 4, 5.5, 7, 8.5, 10], k2:'mp', v2:[6, 9, 12, 16, 20, 25, 30] } };
const SLOT_N = { w:'武器', body:'衣服', head:'頭盔', hand:'手套', foot:'鞋子', acc:'飾品', sub:'副手' };
const SLOTS7 = ['w', 'body', 'head', 'hand', 'foot', 'acc', 'sub'];
const XPOOL = ['df', 'aspd', 'hit', 'cri', 'eva', 'cmb', 'reg', 'hpp', 'mp'];
const CHEST = [{ n:'木箱', p:1, ic:'wood' }, { n:'銀箱', p:.8, ic:'silver' }, { n:'金箱', p:.5, ic:'gold' }];
const CHEST_Z = [[.9, .1, 0], [.9, .1, 0], [.6, .35, .05], [.6, .35, .05], [.3, .5, .2], [.3, .5, .2], [0, .5, .5]];
const CHEST_COL = [[.6, .35, .05, 0, 0], [0, .4, .45, .15, 0], [0, 0, .4, .45, .15]];
const BAG_MAX = 5, WARE_MAX = 20, KEY_FIX = 30, DROP_CHEST = .05, DROP_KEY = .08;   // v18.15（11/30 11:02 開發者選 A）：寶箱 3%→5%、鑰匙 6%→8%
const chestMul = h => h && h.cls === 'thief' ? 1.5 : 1;   // v18.15（選 C）：盜賊「眼尖」撿到寶箱的機率 ×1.5
STAT_N.mp = '魔力';
// 寶箱圖（kenney-tiny-dungeon 16×16 改色，design/ui/chest/icons）
const CHEST_PX = { wood:['#3b2616', '#a0522d', '#d2884a', '#e8d9b0'], silver:['#3b2616', '#8a96a3', '#cdd5dd', '#f2f2ee'], gold:['#3b2616', '#c8961e', '#ffd75a', '#fff3c4'] };
function chestSvg(t, s = 3, open){ const [k, b, l, m] = CHEST_PX[CHEST[t].ic];
  const rows = open ? ['.kkkkkkkkkk.', 'kmmmmmmmmmmk', 'kkkkkkkkkkkk', 'kbbbbmmbbbbk', 'kbbbbmmbbbbk', 'kllllllllllk', 'kbbbbbbbbbbk', 'kkkkkkkkkkkk']
    : ['.kkkkkkkkkk.', 'kllllllllllk', 'kbbbbbbbbbbk', 'kmmmmkkmmmmk', 'kbbbbmmbbbbk', 'kbbbbkkbbbbk', 'kbbbbbbbbbbk', 'kkkkkkkkkkkk'];
  const pal = { k, b, l, m }; let r = ''; rows.forEach((row, y) => [...row].forEach((c, x) => { if (c !== '.') r += `<rect x="${x}" y="${y}" width="1" height="1" fill="${pal[c]}"/>`; }));
  return `<svg width="${12 * s}" height="${8 * s}" viewBox="0 0 12 8" shape-rendering="crispEdges" style="vertical-align:middle;flex:none">${r}</svg>`; }
function keySvg(broken, s = 3){ const rows = broken ? ['.kkk...', 'kyyyk..', 'kykyk..', 'kyyyk..', '.kkk.kk', '.....ky', '......k'] : ['.kkk......', 'kyyyk.....', 'kykykkkkkk', 'kyyykyyyyk', '.kkk.kykyk', '.....k.k.k'];
  const pal = { k:'#3b2616', y:broken ? '#a08040' : '#f2c14e' }; let r = ''; rows.forEach((row, y) => [...row].forEach((c, x) => { if (c !== '.') r += `<rect x="${x}" y="${y}" width="1" height="1" fill="${pal[c]}"/>`; }));
  return `<svg width="${rows[0].length * s}" height="${rows.length * s}" viewBox="0 0 ${rows[0].length} ${rows.length}" shape-rendering="crispEdges" style="vertical-align:middle;flex:none">${r}</svg>`; }

const wpick = ps => { let x = Math.random(), i = 0; for (; i < ps.length - 1; i++) { if (x < ps[i]) return i; x -= ps[i]; } return i; };
const mainKey = (h, it) => it.slot === 'w' ? 'atk' : it.slot === 'sub' ? (SUB_BASE[subOf(h)] || {}).k : SLOT_BASE[it.slot].k;
function rollItem(h, z, c){
  const slots = SLOTS7.filter(s => s !== 'sub' || subOf(h)), slot = pick(slots), it = { slot, z, c, x:[], f:0 };
  const own = slot === 'w' ? 'atk' : slot === 'sub' ? SUB_BASE[subOf(h)].k : SLOT_BASE[slot].k;
  for (let i = 0; i < COL_EXTRA[c]; i++) { const k = pick(XPOOL.filter(k => k !== own && !it.x.some(e => e[0] === k))), [a, b] = COL_RANGE[c]; it.x.push([k, ri(a, b) * (k === 'hpp' || k === 'mp' ? 2 : 1)]); }
  return it;
}
// 這件裝備的主要能力（含顏色、強化）：[[能力, 數值]]
function itemMain(h, it){ if (!it) return []; const m = COL_BASE[it.c] * (1 + .1 * (it.f || 0));
  if (it.slot === 'w') return [['atkx', WATK_Z[it.z] * COL_BASE[it.c] * (1 + .06 * (it.f || 0))]];
  const B = it.slot === 'sub' ? SUB_BASE[subOf(h)] : SLOT_BASE[it.slot]; if (!B) return [];
  return [[B.k, B.v[it.z] * m], ...(B.k2 ? [[B.k2, B.v2[it.z] * m]] : [])]; }
function itemName(h, it){ if (!it) return '（沒有）'; const mt = ZMAT[it.z];
  const base = it.slot === 'w' ? ['木製', '鐵製', '鋼製', '秘銀'][mt] + WTYPE[wTypeOf(h)].n : it.slot === 'sub' ? (SUB2[subOf(h)] ? SUB2[subOf(h)].ln[mt] : '副手') : GEAR2[it.slot].ln[mt];
  return base + (it.f ? ` +${it.f}` : ''); }
const itemTxt = (h, it) => [...itemMain(h, it), ...(it.x || [])].map(([k, v]) => k === 'atkx' ? `威力 ×${v.toFixed(1)}` : statTxt(k, v)).join('・');
// 勇者身上的裝備；舊存檔（武器、衣服用錢買的、h.eq）照材質換成白色同等級
function gearOf(h){
  if (h.gear) return h.gear;
  const zOf = m => [0, 2, 4, 6][m || 0], eq = h.eq || {}, g = {};
  const cOf = r => [0, 2, 3, 4][r || 0];
  g.w = { slot:'w', z:zOf(h.wpn), c:0, x:(h.wx || []).slice(), f:h.wf || 0 };
  g.body = { slot:'body', z:zOf(eq.body ? eq.body.m : h.arm), c:cOf(eq.body && eq.body.r), x:(eq.body && eq.body.x) || [], f:h.af || 0 };
  ['head', 'hand', 'foot', 'acc', 'sub'].forEach(s => { const e = eq[s]; g[s] = e && e.m ? { slot:s, z:zOf(e.m), c:cOf(e.r), x:e.x || [], f:0 } : (e && e.r ? { slot:s, z:0, c:cOf(e.r), x:e.x || [], f:0 } : null); });
  h.gear = g; return g;
}
function equipItem(h, it){ const g = gearOf(h), old = g[it.slot]; g[it.slot] = it; if (it.slot === 'w') { h.wpn = ZMAT[it.z]; h.wf = it.f || 0; } if (it.slot === 'body') { h.arm = ZMAT[it.z]; h.af = it.f || 0; } return old; }
const recycleP = it => it ? Math.round(20 * Math.pow(1 + it.z, 1.6) * [1, 2, 4, 8, 16][it.c] * (1 + (it.f || 0) * .2)) : 0;
const forgeP = it => Math.round((60 + 50 * (it.f || 0)) * (1 + it.z) * (1 + it.c * .3));
// 魔力
const MPC = { warrior:.8, archer:1, thief:1, mage:1.6 };
const maxMp = h => Math.round((20 + h.lv * 2) * (MPC[h.cls] || 1) + (hStats(h).mpx || 0));
const SKCOST = { 重擊:5, 二連射:5, 火球:5, 鐵壁:8, 旋風斬:12, 突刺:8, 龍之咆哮:12, 犧牲:20, 箭雨:8, 暴風箭雨:20, 瞄準:8, 致命一箭:20, 爆炎:6, 隕石:10, 冰凍:8, 暴風雪:20,
  治癒:8, 淨化:12, 影分身:8, 背刺:12, 煙霧彈:8, 金錢鏢:20 };

// ---------- 掉落 ----------
const rollChestT = z => wpick(CHEST_Z[clamp(z, 0, 6)]);
function giveChest(h, t, z, src){ h.bag = h.bag || [];
  if (h.bag.length >= BAG_MAX) { if (!offline && h.bagFull !== S.day) { h.bagFull = S.day; ev('warn', '寶箱', `${h.name}${src}看到${CHEST[t].n}，但身上已經背了 ${BAG_MAX} 個，帶不走`); } return false; }
  h.bag.push({ id:Date.now() % 1e9 + Math.floor(Math.random() * 1e4), t, z:clamp(z, 0, 6) }); if (!offline || t >= 1) ev('good', '寶箱', `${h.name}${src}撿到${CHEST[t].n}（${ZONES[clamp(z, 0, 6)].n}）`); return true; }
function gainKey(n, src){ S.keys = (S.keys || 0) + n; if (src && !offline) ev('good', '鑰匙', `${src}拿到 ${n} 把鑰匙`); }
// 每天晚上：背回來的寶箱放進倉庫、魔力補滿
function lootDay(){ const h = H(); S.ware = S.ware || []; h.bag = h.bag || [];
  if (h.act !== 'mission' && h.bag.length) { const room = WARE_MAX - S.ware.length, n = Math.min(room, h.bag.length); if (n > 0) { S.ware.push(...h.bag.splice(0, n)); } }
  h.mpv = maxMp(h); }

// ---------- 開箱、鎖匠、鐵匠 ----------
function openChest(id){ const h = H(); S.ware = S.ware || []; const i = S.ware.findIndex(c => c.id === id); if (i < 0) return;
  if ((S.keys || 0) < 1) { toast('沒有鑰匙'); return; }
  const ch = S.ware[i]; S.keys--;
  if (!chance(CHEST[ch.t].p)) { S.keyBroken = (S.keyBroken || 0) + 1; renderAll(); openPop(`<div style="text-align:center">${chestSvg(ch.t, 6)}<div class="f16" style="margin-top:6px">鑰匙斷掉了……${CHEST[ch.t].n}還鎖著。</div><div class="f14 mu">斷掉的鑰匙可以請鎖匠修（${KEY_FIX} 金）。</div></div>`, '開箱', IC('寶物', 2), true); return; }
  S.ware.splice(i, 1);
  if (ch.t === 2 && chance(.1)) { const before = h.charms.length; findTreasure(clamp(ch.z, 0, 6)); renderAll(); openPop(`<div style="text-align:center">${chestSvg(ch.t, 6, true)}<div class="f16" style="margin-top:6px">${h.charms.length > before ? `開出了寶物「${TREASURES[h.charms[h.charms.length - 1]].n}」！` : '開出了寶物（帶不下，換成錢了）'}</div></div>`, '開箱', IC('寶物', 2), true); return; }
  const it = rollItem(h, ch.z, wpick(CHEST_COL[ch.t])); showLoot(h, it, ch);
}
function showLoot(h, it, ch){
  const cur = gearOf(h)[it.slot], ds = statDiff(h, () => { gearOf(h)[it.slot] = it; }), col = ICOL[it.c];
  const html = `<div style="text-align:center;margin-bottom:6px">${chestSvg(ch.t, 6, true)}<div class="f14 mu">打開了${CHEST[ch.t].n}</div></div>
    <div class="pb" style="border:3px solid ${col.c};box-shadow:0 0 0 2px #3b2616 inset;padding:8px;background:#fff8e8">
      <div class="ofr" style="gap:8px"><b class="f22" style="color:${col.tx}">${col.n} ${esc(itemName(h, it))}</b></div>
      <div class="f14 mu">${ZONES[it.z].n}・${SLOT_N[it.slot]}</div><div class="f14">${itemTxt(h, it) || ''}</div>
      <div class="f14" style="margin-top:4px">${diffTxt(ds)}</div></div>
    <div class="f14 mu" style="margin:6px 0">跟身上的「${cur ? ICOL[cur.c].n + ' ' + esc(itemName(h, cur)) : '（沒有）'}」比</div>
    <div class="ofr" style="gap:8px"><button class="pb au" id="lootEq" style="flex:1;min-height:48px;font-size:16px;padding:4px 6px">換上${cur ? `（舊的回收 +${fmt(recycleP(cur))} 金）` : ''}</button><button class="pb" id="lootRc" style="flex:1;min-height:48px;font-size:16px;padding:4px 6px">回收（+${fmt(recycleP(it))} 金）</button></div>`;
  openPop(html, '開箱', IC('寶物', 2), true);
  $('popOk').style.display = 'none';
  $('lootEq').onclick = () => { const old = equipItem(h, it); if (old) { const g = recycleP(old); S.gold += g; } adj('mood', 4); say(`${itemName(h, it)}！謝謝老闆`); closeMission(); renderAll(); save(); };
  $('lootRc').onclick = () => { S.gold += recycleP(it); closeMission(); renderAll(); save(); };
}
function fixKey(){ if (!(S.keyBroken > 0) || S.gold < KEY_FIX) return; S.gold -= KEY_FIX; S.keyBroken--; S.keys = (S.keys || 0) + 1; renderAll(); }
function forgeItem(slot){ const h = H(), it = gearOf(h)[slot]; if (!it || (it.f || 0) >= 10) return; const p = forgeP(it); if (S.gold < p) return; S.gold -= p; it.f = (it.f || 0) + 1;
  if (slot === 'w') h.wf = it.f; if (slot === 'body') h.af = it.f; affAdd('chen', 2); renderAll(); save(); }
// 花錢頁：倉庫（鑰匙、寶箱）＋鐵匠（強化身上的裝備）
function lootView(h){
  S.ware = S.ware || []; h.bag = h.bag || []; const g = gearOf(h);
  const chestRow = c => `<div class="ofr zr" style="gap:8px">${chestSvg(c.t, 3)}<div style="flex:1"><b class="f16">${CHEST[c.t].n}</b><div class="f14 mu">${ZONES[c.z].n}・成功率 ${Math.round(CHEST[c.t].p * 100)}%</div></div><button class="pb au" data-b="ck_${c.id}" ${(S.keys || 0) < 1 ? 'disabled' : ''} style="min-width:72px;min-height:40px;font-size:16px">開箱</button></div>`;
  const ware = [...S.ware].sort((a, b) => b.t - a.t || b.z - a.z);
  const box = `<div class="pb ofc"><div class="ofr" style="gap:8px">${keySvg(false)}<b class="f16">鑰匙 ×${S.keys || 0}</b><span class="rsp"></span>${S.keyBroken ? `${keySvg(true)}<span class="f14">斷掉的 ×${S.keyBroken}</span>${priceBtn('data-b="kfix"', KEY_FIX, S.gold < KEY_FIX, '鎖匠修')}` : ''}</div>
      <div class="f14 mu" style="margin-top:4px">打怪、做委託會撿到寶箱和鑰匙。銀箱、金箱不一定開得起來，失敗鑰匙會斷，箱子還在。</div></div>
    <div class="pb ofc"><div class="ofr"><b class="f16">倉庫的寶箱</b><span class="rsp"></span><span class="f14 mu">${S.ware.length}／${WARE_MAX}・${esc(h.name)}身上 ${h.bag.length}／${BAG_MAX}</span></div>
      ${ware.length ? ware.map(chestRow).join('') : '<div class="f14 mu">還沒有寶箱</div>'}
      ${h.bag.length ? `<div class="f14 mu" style="margin-top:4px">${esc(h.name)}身上還背著 ${h.bag.length} 個（晚上回村會放進倉庫）</div>` : ''}</div>`;
  const slotCard = s => { const it = g[s]; if (s === 'sub' && !subOf(h)) return ''; const col = it ? ICOL[it.c] : ICOL[0];
    const can = it && (it.f || 0) < 10, p = it ? forgeP(it) : 0;
    return `<div class="pb" style="border:3px solid ${col.c};padding:6px;background:#fff8e8;min-height:64px;display:flex;flex-direction:column;gap:2px"><div class="f14 mu">${SLOT_N[s]}</div><b class="f16" style="color:${it ? col.tx : '#8a8070'}">${it ? esc(itemName(h, it)) : '（沒有）'}</b><div class="f14">${it ? itemTxt(h, it) : ''}</div>
      ${can ? `<div style="margin-top:auto">${priceBtn(`data-b="fg_${s}"`, p, S.gold < p, '強化 +1')}</div>` : it ? '<div class="f14 cg">強化到頂了</div>' : ''}</div>`; };
  const smith = `<div class="pb ofc"><b class="f16">身上的裝備（鐵匠強化）</b><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:6px">${SLOTS7.map(slotCard).join('')}</div>
    <div class="f14 mu" style="margin-top:6px">外框顏色＝等級：<b style="color:${ICOL[0].tx}">白</b>・<b style="color:${ICOL[1].tx}">綠</b>・<b style="color:${ICOL[2].tx}">藍</b>・<b style="color:${ICOL[3].tx}">紫</b>・<b style="color:${ICOL[4].tx}">金</b>。武器每強化一級攻擊 +6%，其他主能力 +10%，最多 +10。</div></div>`;
  return box + smith;
}
function lootBuy(k){
  if (k.startsWith('ck_')) { openChest(+k.slice(3)); return true; }
  if (k === 'kfix') { fixKey(); return true; }
  if (k.startsWith('fg_')) { forgeItem(k.slice(3)); return true; }
  return false;
}

// v18.16（11/30 11:28 開發者「先送 20 個寶箱給我跟 20 個鑰匙」）：只送一次（S.gift1130），直接放進倉庫。
// 寶箱 木 8、銀 8、金 4，區域＝勇者現在打得動的最好區域（裝備強度跟著這區）。
function gift1130(){
  if (!S || S.gift1130) return; const h = H(); if (!h || !h.name || ['dead', 'retired', 'left'].includes(h.act) || document.querySelector('.epick')) { setTimeout(gift1130, 3000); return; }   // 選勇者畫面先不送
  S.gift1130 = 1; S.ware = S.ware || [];
  const z = clamp(typeof bestSafeZone === 'function' ? bestSafeZone() : 0, 0, 6), ts = [...Array(8).fill(0), ...Array(8).fill(1), ...Array(4).fill(2)];
  ts.forEach((t, i) => S.ware.push({ id:Date.now() % 1e9 + i * 7 + Math.floor(Math.random() * 1e4), t, z }));
  S.keys = (S.keys || 0) + 20;
  ev('good', '禮物', `收到 20 個寶箱（木箱 8、銀箱 8、金箱 4，${ZONES[z].n}）和 20 把鑰匙，放在花錢頁的倉庫`);
  if (typeof save === 'function') save(); renderAll();
  openPop(`<div style="text-align:center">${chestSvg(2, 6)}<div class="f16" style="margin-top:6px">收到 20 個寶箱和 20 把鑰匙！</div><div class="f14 mu" style="margin-top:4px">木箱 8、銀箱 8、金箱 4（${ZONES[z].n}）<br>到「花錢」頁的倉庫打開</div></div>`);
}
setTimeout(gift1130, 2500);
