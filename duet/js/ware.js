// §D3 §D3-1 §E2 §K4-4　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · ware.js：v19.7 倉庫的藥水、寶箱、商店（E2、D3、K4-4b 甲、K4-4c 甲、K4-4f 甲）
'use strict';
// ---------- 藥水小中大（D3）：血量、體力、魔力 × 小中大；小級商店買，小、中、大級都能用草藥＋工錢請診所做（幾個看 POT_HB）（v21.43 起小級也行；體力只有小級，方絢 12/26）；事務所的藥水櫃，給阿雷帶 ----------
const PT = [['h', '血量', 'pots', 'potM', 'potL'], ['s', '體力', 'staPots', 'staM', 'staL'], ['m', '魔力', 'mpPots', 'mpM', 'mpL']], PSZ = ['小', '中', '大'];
const PV = { h:[50, 150, 800], s:[30, 50, 80], m:[15, 40, 60] },   // 大瓶血量 800、魔力 60（方絢 12/26，原本 400、100）；v21.96（開發者 12/15 選乙「血量與魔力補的數量不要用幾成，改成數字」）：血、魔力改成固定數字（原本回 4／7／10 成、5／7.5／10 成）
  PSHOP = { h:30, s:30, m:30 }, PFEE = [5, 50, 150];   // v21.99（開發者 12/15 選甲「藥水照回多少訂」）：小瓶 30；診所做中瓶工錢 20 → 50、大瓶 60 → 150   // v21.43（開發者 12/11 選甲）：小藥水也能用草藥做（工錢 5，暫定），離線種田的收成一開始就有用
const potKey = (k, i) => 'pot_' + k + i, potName = (k, i) => `${PT.find(p => p[0] === k)[1]}藥水（${PSZ[i]}）`;
const potOpen = i => i === 0 || (S && S.hero && S.hero.zonesSeen && (i === 1 ? S.hero.zonesSeen[2] : S.hero.zonesSeen[4]));   // 中＝荒地去過、大＝海岸去過
const potMk = (k, i) => !!potOpen(i) && (i === 0 || k !== 's');   // 診所做不做：體力藥水只有小瓶（方絢 12/26）；以前做的中瓶、大瓶留著，用完就沒有了
const carry = (h, k, i) => h[PT.find(p => p[0] === k)[2 + i]] || 0;
const potBox = () => (S.potBox = S.potBox || {});
const potTot = h => (h.pots || 0) + (h.potM || 0) + (h.potL || 0);
// 身上最多 POT_MAX 瓶是大小瓶一起算；f＝'pots'／'staPots'／'mpPots'
const potCnt = (h, f) => potAll(h, PT.find(p => p[2] === f)[0]), potRoom = (h, f) => Math.max(0, POT_MAX - potCnt(h, f));
// 別人送的小瓶：身上放得下就放身上，放不下的進事務所櫃子
function potGot(h, f, n){ const g = Math.min(n, potRoom(h, f)), k = potKey(PT.find(p => p[2] === f)[0], 0); h[f] = (h[f] || 0) + g; if (n > g) potBox()[k] = (potBox()[k] || 0) + n - g; }
// 喝血量藥水：先喝最小夠用的。b＝[小, 中, 大] 各幾瓶、need＝少多少血；真的打和一次算好的（fightSim、rdSim）都用這一套挑
const potBag = h => [h.pots || 0, h.potM || 0, h.potL || 0], potPick = (b, need) => need >= PV.h[2] * .8 && b[2] ? 2 : need >= PV.h[1] * .8 && b[1] ? 1 : b[0] ? 0 : b[1] ? 1 : 2;
// 一次算好的打完，照喝掉的 [小, 中, 大] 扣
function potSpend(h, ub){ if (!ub) return; const n = ub[0] + ub[1] + ub[2]; if (n && typeof statPot === 'function') statPot('puH', Math.min(n, potTot(h))); ['pots', 'potM', 'potL'].forEach((f, i) => { if (ub[i]) h[f] = Math.max(0, (h[f] || 0) - ub[i]); }); }
function drinkHp(h){ if (!potTot(h)) return false; if (typeof statPot === 'function') statPot('puH'); const M = maxHp(h), i = potPick(potBag(h), (1 - h.hp) * M); const f = PT[0][2 + i]; h[f]--; const b0 = h.hp; h.hp = Math.min(1, h.hp + PV.h[i] / Math.max(1, M)); if (typeof potNum === 'function' && h === H()) potNum('hp', Math.round((h.hp - b0) * M)); return true; }   /* v22.83：喝了跳紅字（野外、委託、偷襲都走這裡） */   // v21.96：少的血夠多才喝大瓶，不浪費
// §D3-草（方絢 1/1「高區草藥用的個數比較少」，逐題定）：做一瓶要幾個草藥，[小, 中, 大] 各照草原～魔王城；0＝不能做。一瓶只用同一區的，不混放
const POT_HB = [[3, 2, 1, 1, 1, 1, 1], [6, 5, 3, 2, 1, 1, 1], [0, 0, 0, 0, 6, 4, 3]];
const herbKey = z => 'g' + z + '_1', herbHas = z => (S.mat || {})[herbKey(z)] || 0;
const herbZs = i => [0, 1, 2, 3, 4, 5, 6].filter(z => POT_HB[i][z] > 0 && (zoneOpen(z) || herbHas(z) > 0));   // 做這個大小看得到哪幾區：開放了，或手上有
const herbOk = (i, z) => POT_HB[i][z] > 0 && herbHas(z) >= POT_HB[i][z], herbNear = i => { const z = herbZs(i).find(x => herbOk(i, x)); return z === undefined ? -1 : z; };   // 夠做一瓶、最近的那一區；都不夠＝-1
// z＝用哪一區的草藥；回傳用掉哪些草藥（演出用）；沒做成回傳 null
function potBrew(k, i, z){ const fee = Math.round(PFEE[i] * potDisc()), need = POT_HB[i][z], hk = herbKey(z); if (!herbOk(i, z) || S.gold < fee || !potMk(k, i)) return null;
  S.mat[hk] -= need; if (!(S.mat[hk] > 0)) delete S.mat[hk]; S.gold -= fee; finAdd('svc', -fee, '診所做藥水'); /* 12/20（開發者「依建議」）：不是在商店買的工錢、跑腿費記「工錢、跑腿」 */ potBox()[potKey(k, i)] = (potBox()[potKey(k, i)] || 0) + 1; save(); return Array(need).fill(hk); }
// v21.81（開發者 12/13「可以，改」，草圖_藥水頁簡化）：一種藥水一行；做藥水點了才出來；沒開放的大小不顯示；價錢跟商店一樣
let PBREW = 0;
const shopPotP = k => Math.round(PSHOP[k] * potDisc()), potAll = (h, k) => [0, 1, 2].reduce((a, i) => a + carry(h, k, i), 0);
function potRow(h, k, n){ const c = potAll(h, k), bx = [0, 1, 2].map(i => potBox()[potKey(k, i)] || 0), tot = bx[0] + bx[1] + bx[2], big = !!potMk(k, 1) || bx[1] + bx[2] > 0, p = shopPotP(k);
  const box = tot ? `・櫃子 ${big ? bx.map((x, i) => x ? PSZ[i] + x : '').filter(Boolean).join(' ') : tot + ' 瓶'}` : '';
  const bt = k === 'm' && typeof skMinCost === 'function' && !skMinCost(h) ? '<button class="pb ns ptg" disabled>他用不到</button>' : `<button class="pb ns ptg${S.gold < p ? ' dim' : ''}" data-b="sh_pot_${k}0">買 ${gIC(p)}</button>`;   // 買了放進櫃子，他自己來拿（方絢 12/27「藥水不能由玩家給勇者」）
  return `<div class="ptr"><button class="ptd" data-b="po_c_${k}_0"><span class="pti">${matImgTag(potKey(k, 0), 32)}</span><span class="ptm">${n}藥水<small>身上 ${c}/${POT_MAX}${box}</small></span></button>${bt}</div>`; }
const herbAll = () => [0, 1, 2, 3, 4, 5, 6].reduce((a, z) => a + herbHas(z), 0);   // 倉庫全部的草藥（只拿來寫字，夠不夠做看 herbOk）
function potView(h){ return PT.map(([k, n]) => potRow(h, k, n)).join('') + (typeof gpPayRow === 'function' ? gpPayRow() : '') + `<button class="ptr ptb" data-b="po_mk"><span class="pti">${matImgTag('g0_1', 32)}</span><span class="ptm">做藥水<small>草藥 ${herbAll()} 個${herbAll() && herbNear(0) < 0 ? '，還不夠做一瓶' : ''}</small></span><b><i class="arr"></i></b></button>`; }
const potSizes = (sel, at, L = [0, 1, 2].filter(i => potOpen(i))) => L.length > 1 ? `<div class="pts">${L.map(i => `<button class="${sel === i ? 'on' : ''}" ${at}="${i}">${PSZ[i]}瓶</button>`).join('')}</div>` : '';
// 方絢 12/28「按鈕只要做一個 要可以選擇數量」：先點一種藥水，再用 －／＋ 選瓶數，最下面只有一顆「做 N 瓶」；草藥或錢不夠就加不上去
// §D3-草 再選用哪一區的草藥（PHZ）。keep＝同一頁裡重畫、做完回來：留著剛才選的，不夠了才換；沒有 keep＝從外面打開：重新幫他選最近夠用的
let PSEL = 'h', PNUM = 1, PHZ = -1;
function potMake(keep){ if (!potOpen(PBREW)) { PBREW = 0; keep = 0; } if (!keep) { PHZ = -1; PNUM = 1; } const i = PBREW, fee = Math.round(PFEE[i] * potDisc()), L = PT.filter(([k]) => potMk(k, i)), Z = herbZs(i); if (!L.some(([k]) => k === PSEL)) PSEL = L.length ? L[0][0] : 'h';
  if (!(PHZ >= 0 && herbOk(i, PHZ))) { PHZ = herbNear(i); PNUM = 1; } const ok = PHZ >= 0, z = ok ? PHZ : Z.length ? Z[0] : i === 2 ? 4 : 0, need = POT_HB[i][z], n = herbHas(z);
  const mx = ok ? Math.min(Math.floor(n / need), fee > 0 ? Math.floor(S.gold / fee) : 99, 20) : 0, no = !ok ? '草藥不夠，還做不了一瓶' : S.gold < fee ? '事務所的錢不夠付工錢' : ''; PNUM = clamp(PNUM, 1, Math.max(1, mx));
  openPop(potSizes(i, 'data-pz') + `<div class="phk" style="--n:${L.length}">${L.map(([k, nm]) => `<button class="${k === PSEL ? 'on' : ''}" data-ps="${k}">${matImgTag(potKey(k, i), 32)}<span>${nm}<b>+${PV[k][i]}</b></span></button>`).join('')}</div>`
    + `<div class="phh">用哪一區的草藥 <span data-tipup="1"${TIPA('問號', '用哪一區的草藥', '越遠的草藥越有效，做一瓶用得越少。一瓶只用同一區的草藥，不能混著放。' + (potOpen(2) ? '大瓶要用海岸以後的草藥。' : '') + (i ? '體力藥水只有小瓶。' : ''))}>${IC('問號', 2)}</span></div>
    <div class="phg">${Z.map(x => `<button class="${ok && x === z ? 'on' : ''}" data-ph="${x}" ${herbOk(i, x) ? '' : 'disabled'}><span>${matImgTag(herbKey(x), 24)}${ZONES[x].n}</span><b>要 ${POT_HB[i][x]} 個</b><small>有 ${herbHas(x)} 個</small></button>`).join('')}</div>
    <div class="ptq"><button class="pb ns" data-pq="-1" ${PNUM <= 1 ? 'disabled' : ''}>－</button><b>${PNUM} 瓶</b><button class="pb ns" data-pq="1" ${PNUM >= mx ? 'disabled' : ''}>＋</button></div>
    <div class="ptf">${no || `要${GATH_N[z][1]} ${PNUM * need} 個・工錢 ${gIC(fee * PNUM)}`}</div>
    <button class="smb ptgo" data-pgo="1" ${no ? 'disabled' : ''}>做 ${PNUM} 瓶</button>`, '做藥水', '醫務室', true);
  $('popOk').style.display = 'none'; const B = $('mBox');
  B.querySelectorAll('[data-pz]').forEach(b => b.onclick = () => { PBREW = +b.dataset.pz; potMake(); });
  B.querySelectorAll('[data-ps]').forEach(b => b.onclick = () => { PSEL = b.dataset.ps; potMake(1); });
  B.querySelectorAll('[data-ph]').forEach(b => b.onclick = () => { PHZ = +b.dataset.ph; PNUM = 1; potMake(1); });
  B.querySelectorAll('[data-pq]').forEach(b => b.onclick = () => { PNUM += +b.dataset.pq; potMake(1); });
  B.querySelectorAll('[data-pgo]').forEach(b => b.onclick = () => potBrewGo(PSEL, PBREW, PNUM, PHZ)); }
// 按「做 N 瓶」：扣好草藥和工錢，再演做藥水（craftfx.js），藥水飛進櫃子
function potBrewGo(k, i, cnt, z){ let u = null, made = 0; for (let j = 0; j < cnt; j++) { const x = potBrew(k, i, z); if (!x) break; made++; if (!u) u = x; } if (!made) return; PNUM = 1; if (offline || typeof potAnim !== 'function') { potMake(1); renderAll(); return; } potAnim(k, i, u, made); setTimeout(renderAll, 2950); /* 藥水飛進櫃子那一刻，後面那頁才跟著變 */ }
function potCard(k, i){ const h = H(), L = [0, 1, 2].filter(j => potOpen(j) && k !== 's' || potMk(k, j) && k === 's' || potBox()[potKey(k, j)] > 0 || carry(h, k, j) > 0); if (!L.includes(i)) i = 0; const n = potBox()[potKey(k, i)] || 0;   /* 體力的中瓶、大瓶：手上還有才看得到；血量、魔力還做不出來的大小，櫃子或身上有（銀箱、金箱開到，§E2-5）也看得到 */
  itShow(() => openPop(itHead(matImgTag(potKey(k, i), 40), potName(k, i), `櫃子 ${n} 瓶・${esc(h.name)}身上 ${potAll(h, k)}/${POT_MAX}`) + potSizes(i, 'data-pz', L)
    + itUse(`${{ h:'血量', s:'體力', m:'魔力' }[k]} +${PV[k][i]}`), potName(k, i), '照顧', true, 1));
  $('mBox').querySelectorAll('[data-pz]').forEach(b => b.onclick = () => potCard(k, +b.dataset.pz)); }
function potBtn(c){ const [a, k, i] = c.split('_'); if (a === 'c') { potCard(k, +i); return; } if (a === 'mk') { potMake(); return; } if (a === 'gp') { if (typeof gpPaySet === 'function') gpPaySet(); return; } renderAll(); }
// ---------- 寶箱（E2）：木箱不用鑰匙；銀箱、金箱開一次用掉 1 把鑰匙，銀箱三成、金箱五成會斷，斷了＝沒打開、沒有獎勵，箱子留著（方絢 12/26、12/27）；開出什麼見 openChest2（銀箱、金箱 §E2-5） ----------
const KEY_BREAK = [0, .3, .5], KEY_HILT = .15;
const keyHilt = () => typeof stT === 'function' && stT('vil', 2);   // §故 閉眼劍柄「留一手」：鑰匙比較不容易斷，銀箱 15%、金箱 35%（方絢 12/26）
const keyBreakP = t => t > 0 ? KEY_BREAK[t] - (keyHilt() ? KEY_HILT : 0) : 0;
const ckOdds = t => ['', keyHilt() ? '八成半' : '七成', keyHilt() ? '六成半' : '五成'][t];   // 打得開的機會，跟 keyBreakP 同一套
const ckNext = ch => ch.t > 0 && (S.keys || 0) < 1 ? null : S.ware.find(c => c.t === ch.t && c.z === ch.z) || S.ware.find(c => c.t === ch.t) || null;   // v21.80：「再開一個」開同一種、先同一區的
const ckHead = ch => `<div class="ckhd ckhdm"><button class="pb ns ckbk" id="ckBack"><b><i class="arl"></i> 寶箱</b></button><span class="pb ns ckt"><b>${ZONES[clamp(ch.z, 0, 6)].n}的${CHEST[ch.t].n}</b></span></div>`;
const ckKeyRow = (ok, tx) => `<div class="ckkey${ok ? ' ok' : ''}">${pxImg(MAT_IMG.key, 24, 24)}<span>${tx}</span><b>還有 ${S.keys || 0} 把</b></div>`;
// §E2-3-廣（方絢 12/28）：鑰匙斷了，看廣告拿回那 1 把，一天 1 次；只在斷掉的那張小卡上有
const ckAdBtn = () => typeof adCan === 'function' && adCan() && adN('key') < 1 ? `<button class="sml ckad" id="ckAd"><b>${DUN_AD.free() ? '拿回這把鑰匙' : adTest() ? '拿回這把鑰匙' : '看廣告，拿回這把鑰匙'}<small>${adWord('今天 1 次', '直接拿回來・今天 1 次')}</small></b><span><i class="arr"></i></span></button>` : '';
// 鑰匙斷了：沒打開、沒有獎勵，箱子還在（方絢 12/27）。鑰匙按下去就扣好、存好，演出只是給人看
function ckFail(ch, cont){ const z = clamp(ch.z, 0, 6), can = (S.keys || 0) > 0, nm = `${ZONES[z].n}的${CHEST[ch.t].n}`; save();
  if (typeof CX_NEXT !== 'undefined') CX_NEXT = { lv:0, key:1, broke:1, cont, stay:cont === 2 };
  if (typeof CX_LOG !== 'undefined') CX_LOG = `鑰匙斷了，${nm}沒打開，箱子還在`;
  const body = `<div class="sml bzac ckrw"><i class="ckcf">${chestSvg(ch.t, 3, false, z)}</i><b>箱子還在<small>${can ? '鑰匙斷了，可以再試一次' : '等拿到鑰匙再來開'}</small></b><span></span></div>${ckKeyRow(0, '斷掉 1 把鑰匙')}${ckAdBtn()}<div class="ckbt"><button class="sml" id="ckMore" ${can ? '' : 'disabled'}><b>再試一次<small>${can ? `用 1 把鑰匙・${ckOdds(ch.t)}打得開` : '沒有鑰匙了'}</small></b><span><i class="arr"></i></span></button><button class="smb" id="ckOk">好</button></div>`;
  openPop(`${ckHead(ch)}${chestStage(ch.t, z, [], '')}<div class="cxr ckres3">${body}</div>`, '開箱', IC('寶物', 2), true, 1); chestPlay();
  $('ckOk').onclick = $('ckBack').onclick = () => { closeMission(); renderAll(); }; $('ckMore').onclick = () => openChest2(ch.id, 2);
  const ad = $('ckAd'); if (ad) ad.onclick = async () => { if (adN('key') >= 1) return; ad.disabled = true; const ok = await adRun(); if (!ok) { if (ad.isConnected) ad.disabled = false; return; } if (adN('key') >= 1) return;
    S.keys = (S.keys || 0) + 1; adRec().key = 1; ev('good', '寶箱', '拿回 1 把斷掉的鑰匙'); save();
    if (!ad.isConnected) { toast('拿回 1 把鑰匙'); return; }   // 小卡已經關了：東西照給，不重畫
    if (typeof shFly === 'function') shFly('key', 1, 2); if (typeof SFX === 'function') try { SFX('coin'); } catch (e) {} ad.remove();
    const kr = document.querySelector('#mission .ckkey'); if (kr) kr.outerHTML = ckKeyRow(1, '拿回 1 把鑰匙'); const m = $('ckMore'); if (m) { m.disabled = false; const sm = m.querySelector('small'); if (sm) sm.textContent = `用 1 把鑰匙・${ckOdds(ch.t)}打得開`; } const tx = document.querySelector('#mission .ckrw small'); if (tx) tx.textContent = '鑰匙拿回來了，可以再試一次'; }; }   // 2＝再試同一個箱子：箱子留在原地
const CK_WOOD_KEY = .5;   // §E2-3-鑰（方絢 12/29「開出金錢時，有50%機率額外掉出鑰匙」）：木箱開到金幣時多 1 把鑰匙的機會；素材包、卷軸那兩種不出
// §E2-5（方絢 12/29「銀箱跟金箱會開出的東西太少了，一直重複開到」→ 四項都選甲）：銀箱開到其中一樣；金箱原本的照給，再多抽一格驚喜。數字是百分比，加起來 100
//   銀箱：e 精英素材 1、r 少見素材 2、g 金幣（跟木箱一樣多）、p 中瓶血量藥水 1、s0 初階卷軸 2、s1 中階卷軸 1
//   金箱驚喜：'' 沒有多、r 少見素材 3、p 大瓶血量藥水 1、bxh 半小時經驗券、tk 特殊票券、bx 經驗券、bd 掉寶券；票券和加成券還沒開（gemshop.js bstShop）時，那四格改給少見素材 3 個
const CK_SILVER = [['e', 50], ['r', 20], ['g', 10], ['p', 5], ['s0', 5], ['s1', 10]], CK_GOLD_X = [['', 55], ['r', 20], ['p', 10], ['bxh', 7], ['tk', 5], ['bx', 2], ['bd', 1]];
const ckRoll = T => { let x = Math.random() * T.reduce((a, t) => a + t[1], 0); for (const [k, w] of T) { if ((x -= w) < 0) return k; } return T[0][0]; };
const ckTktOk = k => typeof bstShop === 'function' && bstShop() && typeof dun === 'function' && (k !== 'tk' || (S.dun && S.dun.m1 != null));   // 特殊票券另外要下過坑洞（跟商隊開始賣的條件一樣，dayshop.js），不然玩家還不知道副本在哪
const CK_TKT = { tk:() => ['特殊票券', '副本的券用完，還能多打'], bx:() => [GS_NUM.bst.bx.n, BST_D.bx], bd:() => [GS_NUM.bst.bd.n, BST_D.bd], bxh:() => [BXH.n, `經驗多五成，用 ${BXH.min} 分鐘`] };
function openChest2(id, cont){ const h = H(); S.ware = S.ware || []; const i = S.ware.findIndex(c => c.id === id); if (i < 0) return; const ch = S.ware[i];
  if (ch.t > 0 && (S.keys || 0) < 1) { toast('沒有鑰匙'); return; }
  if (ch.t > 0) { S.keys--; if (chance(keyBreakP(ch.t))) return ckFail(ch, cont); }   // 開一次就用掉 1 把；斷了就沒打開
  S.ware.splice(i, 1); const z = clamp(ch.z, 0, 6), got = [], M = new Map(), flies = []; let fly = '', trNew = null, trBefore = 0, goldGot = 0, keyGot = 0; const X = [];   /* §E2-5：藥水、票券不是素材，另外記：[圖示鍵, 名字, 一句話] */ const tkHad = () => new Set(Object.keys(vault()));   // v21.38（開發者 12/11 晚，清單 138、139）：開到幾樣就飛出幾樣（同一種合成一個、寫數量）；視窗高度固定   // v21.11（開發者 12/9「寶箱動畫沒看到」）：真正的開箱在這裡，飛出來的是開到的第一樣東西
  const addM = (k, n) => { S.mat = S.mat || {}; S.mat[k] = (S.mat[k] || 0) + n; M.set(k, (M.get(k) || 0) + n); };
  const coin = () => { const g = Math.round(ZONES[z].gold * 25 * rand(.8, 1.2)); S.gold += g; finAdd('mat', g); goldGot = g; got.push(`${fmt(g)} 金`); fly = IC('金幣', 3); };
  const rare = n => addM('r' + matKey(z, ri(0, 3)), n);   /* 同一種給 n 個，結果小卡才不會多出好幾行 */
  const pot = i => { const k = potKey('h', i); potBox()[k] = (potBox()[k] || 0) + 1; X.push([k, potName('h', i), '放進藥水櫃，他自己會來拿']); };
  const tkt = k => { if (k === 'tk') { const D = dun(); D.sp = (D.sp || 0) + 1; } else { S.gt = S.gt || {}; S.gt[k] = (S.gt[k] || 0) + 1; } if (k === 'bxh' && !MAT_IMG.bxh) MAT_IMG.bxh = MAT_IMG.bx; const [n, d] = CK_TKT[k](); X.push([k, n, d + '・在倉庫的票券頁']); };
  if (ch.t === 0) { const x = Math.random(); if (x < .4) { coin(); if (chance(CK_WOOD_KEY)) { S.keys = (S.keys || 0) + 1; keyGot = 1; } }   /* §E2-3-鑰（方絢 12/29）：開到金幣時 50% 多 1 把鑰匙，金幣照給 */
    else if (x < .8) { for (let t = 0, n = ri(3, 5); t < n; t++) addM(matKey(z, ri(0, 3)), 1); addM('g' + z + '_' + ri(0, 1), ri(1, 2)); if (chance(.2)) addM('r' + matKey(z, ri(0, 3)), 1); got.unshift('素材包：'); }
    else addM('s0', 1); }
  else if (ch.t === 1) { const k = ckRoll(CK_SILVER); if (k === 'e') addM('e' + z, 1); else if (k === 'r') rare(2); else if (k === 'g') coin(); else if (k === 'p') pot(1); else if (k === 's0') addM('s0', 2); else addM('s1', 1); }   // §E2-5（方絢 12/29）：銀箱六樣開到其中一樣；中階卷軸 10% 照 §E1-5c（方絢 12/25）
  else { const had = tkHad(), lv0 = k => vault()[k] ? vault()[k].lv : 0, L0 = {}; Object.keys(vault()).forEach(k => { L0[k] = lv0(k); }); if (typeof CX_SAY !== 'undefined') CX_SAY = []; const tk = findTreasure(z, 1) /* §E2-5-寶：這一區和前面所有區都抽得到 */; trNew = tk ? { k:tk, isNew:!had.has(tk), max:L0[tk] >= 5, up:had.has(tk) && lv0(tk) > (L0[tk] || 0) } : null; fly = tk && TREASURES[tk] ? treIc(tk, 3) : IC('金幣', 3); if (tk && TREASURES[tk]) got.push(`寶物「${TREASURES[tk].n}」`); else got.push('一個寶物（放進寶物庫）'); addM('e' + z, 1); if (chance(.3)) addM('s1', 1); { const k = ckRoll(CK_GOLD_X); if (k === 'r' || (k && k !== 'p' && !ckTktOk(k))) rare(3); else if (k === 'p') pot(2); else if (k) tkt(k); } }   // §E2-5：多抽一格驚喜　§E1-5c：金箱的寶物照給，原本方塊、高階卷軸那份改成精英素材，另外三成多 1 張中階
  if (keyGot) flies.push(matImgTag('key', 32));   /* 鑰匙排第一樣：演出的星星繞著多出來的那一把（chestfx.js 星星畫在第一樣旁邊） */ if (fly) flies.push(fly); M.forEach((n, k) => { flies.push(matImgTag(k, 32) + (n > 1 ? `<b class="cxn">×${n}</b>` : '')); }); X.forEach(x => flies.push(matImgTag(x[0], 32)));
  // v22.31（開發者 12/16「開寶箱的介面可以換嗎」→ 草圖_開寶箱改成小卡「可以」）：結果改成業務頁那種一行小卡；動畫照舊，落地後小卡一張一張滑進來
  const row = (ic, n, sm, r, on) => `<div class="sml bzac ckrw${on ? ' on' : ''}"><i class="ckcf">${ic}</i><b>${esc(n)}<small>${esc(sm)}</small></b><span>${r}</span></div>`;
  const mDesc = k => /^s\d/.test(k) ? '鐵匠「貼卷軸」用，讓一行詞條變強' : /^e\d/.test(k) ? '精英素材・打造時的好料' : /^r/.test(k) ? '少見素材・打造時的好料' : '放進倉庫了';
  let body = '';
  if (ch.t === 2) { const tk = trNew && trNew.k; body += tk && TREASURES[tk] ? row(treIc(tk, 2), TREASURES[tk].n, trNew.max ? `已經滿級，換成 ${fmt(600 * (Math.max(0, TREASURES[tk].z) + 1))} 金` : `${treTxt(tk, vault()[tk] ? vault()[tk].lv : 1)}・${trNew.isNew ? '放進寶物庫' : trNew.up ? `升到 ${vault()[tk].lv} 級` : '重複了，存著升級'}`, trNew.isNew ? '<em class="cknew">新！</em>' : trNew.max ? '滿級' : `${vault()[tk] ? vault()[tk].lv : 1} 級`, 1) : ''; }
  if (goldGot) body += row(IC('金幣', 2), `${fmt(goldGot)} 金`, '放進事務所的錢', '');
  if (keyGot) body += row(matImgTag('key', 32), '寶箱鑰匙', '箱子裡多了 1 把・開銀箱、金箱用', '×1', 1);
  const pack = ch.t === 0 && M.size > 1;
  if (pack) body += `<div class="ckhh">素材包：放進倉庫了</div><div class="ckmat">${[...M].map(([k, n]) => `<div>${matImgTag(k, 28)}<span>${esc(matName(k))}</span><b>×${n}</b></div>`).join('')}</div>`;
  else M.forEach((n, k) => { body += row(matImgTag(k, 32), matName(k), mDesc(k), `×${n}`); });
  X.forEach(x => { body += row(matImgTag(x[0], 32), x[1], x[2], '×1', x[0] in CK_TKT); });   /* §E2-5：藥水一行；票券那一行亮起來 */
  const nx = ckNext(ch), more = nx ? S.ware.filter(c => c.t === ch.t).length : 0;
  body += ckKeyRow(1, ch.t ? '用掉 1 把鑰匙' : '木箱不用鑰匙');
  body += `<div class="ckbt"><button class="sml" id="ckMore" ${nx ? '' : 'disabled'}><b>再開一個<small>${nx ? `${CHEST[ch.t].n}還有 ${more} 個` : S.ware.some(c => c.t === ch.t) ? '沒有鑰匙了' : `${CHEST[ch.t].n}開完了`}</small></b><span><i class="arr"></i></span></button><button class="smb" id="ckOk">好</button></div>`;
  if (typeof CX_NEXT !== 'undefined') CX_NEXT = { lv:ch.t === 2 ? (trNew && trNew.isNew ? 3 : 2) : keyGot || [...M.keys()].some(k => /^(s\d|e\d|r)/.test(k)) ? 1 : 0, key:ch.t > 0, broke:0, cont, stay:cont === 2, isNew:!!(trNew && trNew.isNew), coin:goldGot > 0 || !!(trNew && trNew.max) };   // §E2-3-1：光的顏色照開到的東西
  if (typeof CX_LOG !== 'undefined') CX_LOG = `打開${ZONES[z].n}的${CHEST[ch.t].n}：` + [trNew && TREASURES[trNew.k] ? TREASURES[trNew.k].n + (trNew.max ? `（已經滿級，換成 ${fmt(600 * (Math.max(0, TREASURES[trNew.k].z) + 1))} 金）` : '') : '', goldGot ? `${fmt(goldGot)} 金` : '', keyGot ? '寶箱鑰匙 ×1' : '', ...[...M].map(([k, n]) => `${matName(k)} ×${n}`), ...X.map(x => `${x[1]} ×1`)].filter(Boolean).join('、');
  openPop(`${ckHead(ch)}${chestStage(ch.t, z, flies.length ? flies.slice(0, 8) : IC('寶物', 3), ch.t === 2 ? 'gold' : '')}<div class="cxr ckres3">${body}</div>`, '開箱', IC('寶物', 2), true, 1);
  $('mBox').querySelectorAll('.ckres3 > *, .ckres3 .ckmat > *').forEach((e, i) => { e.style.animationDelay = (i * 70) + 'ms'; });
  save(); chestPlay(); $('ckOk').onclick = () => { closeMission(); renderAll(); }; $('ckBack').onclick = () => { closeMission(); renderAll(); }; $('ckMore').onclick = () => { const n2 = ckNext(ch); if (n2) openChest2(n2.id, 1); }; }   // 後面那頁等演完才重畫（chestfx.js），不會先看到箱子少一個
// v21.79（開發者 12/13「寶箱的畫面太複雜了」→ 草圖_寶箱頁簡化 選甲）：木、銀、金三格圖，按「打開」就開；同一種箱子有好幾區的，先問開哪一區
const ckZs = t => [...new Set((S.ware || []).filter(c => c.t === t).map(c => c.z))].sort((a, b) => b - a);   // 這種箱子有哪幾區（遠的在前）
function chestView(h){ S.ware = S.ware || []; const bag = (h.bag || []).length, key = S.keys || 0;   // v22.31：三格改成業務頁那種一行小卡（草圖_開寶箱改成小卡，開發者 12/16「可以」）
  const card = t => { const L = S.ware.filter(c => c.t === t), zs = ckZs(t), no = t > 0 && key < 1, need = t ? `1 把鑰匙，${ckOdds(t)}打得開` : '直接開，不用鑰匙';
    const zt = zs.map(z => `${ZONES[z].n}${zs.length > 1 ? ` ${L.filter(c => c.z === z).length}` : ''}`).join('・');
    const ic = `<span class="ckci">${chestSvg(t, 4, false, zs.length ? zs[0] : 0)}</span>`;
    const r = ckRow(ic, `${CHEST[t].n}${L.length ? ` ×${L.length}` : ''}`, L.length ? `${zt}・${no ? '沒有鑰匙了' : need}` : `還沒有・${need}`, !L.length ? '—' : no ? '缺鑰匙' : '打開', !L.length || no ? 0 : t === 2 ? 3 : 2, L.length && !no ? `data-b="ck3_${t}"` : '');
    return L.length && !no ? r : r.replace('class="pb ns bzp ckr"', 'class="pb ns bzp ckr off"'); };
  return `<div class="pb ns ofc ckt ck3t">${pxImg(MAT_IMG.key, 32, 32)}<b>鑰匙 ${key} 把</b><span>寶箱 ${S.ware.length}／${WARE_MAX}</span></div>
    ${[0, 1, 2].map(card).join('')}
    ${bag ? `<div class="f14 mu bzmr">${esc(h.name)}身上還背 ${bag} 個，${S.ware.length + bag > WARE_MAX ? chestOpenN() ? '倉庫放不下，先開幾個' : '倉庫放不下，要有鑰匙才開得了' : '回到村子就會放進來'}</div>` : ''}`; }   // v22.33：「打怪會撿寶箱」「鑰匙偶爾會斷」搬進右上「？」
function chestTap(t){ const zs = ckZs(t), f = z => S.ware.find(c => c.t === t && c.z === z); if (!zs.length) return; if (zs.length === 1) { openChest2(f(zs[0]).id); return; }
  openPop(`<div class="ckhd ckhdm"><button class="pb ns ckbk" id="ckBack"><b><i class="arl"></i> 寶箱</b></button><span class="pb ns ckt"><b>開哪一區的${CHEST[t].n}</b></span></div>${zs.map(z => `<button class="sml bzac ckzr" id="ck4_${z}"><i class="ckcf">${chestSvg(t, 3, false, z)}</i><b>${ZONES[z].n}的${CHEST[t].n}<small>開到${ZONES[z].n}的東西</small></b><span>×${S.ware.filter(c => c.t === t && c.z === z).length}</span></button>`).join('')}${t ? `<div class="f14 mu bznt">鑰匙 ${S.keys || 0} 把・開一次用 1 把，${ckOdds(t)}打得開</div>` : ''}`, '開箱', IC('寶物', 2), true, 1);
  $('ckBack').onclick = () => { closeMission(); renderAll(); };
    zs.forEach(z => { $('ck4_' + z).onclick = () => { const c = f(z); if (c) openChest2(c.id); }; }); }
// ---------- 商店（K4-4f 甲）：小級藥水、四種強化卷軸（scroll5.js）；事務所付錢，買的東西放倉庫 ----------
const SHOP = [['藥水', [['pot_h0', 20], ['pot_s0', 20], ['pot_m0', 25]]], ['強化卷軸', [['s0', 200], ['s1', 1000], ['s2', 0], ['s3', 0]]]];   // v21.18（開發者 12/10「全部拿掉」）：商店不賣禮物、便當
const GIFT_N = { gift_cake:'甜點禮盒', gift_wine:'好酒', gift_flower:'花束', gift_bento:'便當' };
const shopImg = k => k === 'gift_wine' ? (typeof ART !== 'undefined' && ART.room && ART.room.mug ? `<canvas class="shw" data-room="mug" width="32" height="32"></canvas>` : '') : matImgTag(k, 32);
const shP = (k, p) => k.startsWith('pot_') ? shopPotP(k[4]) : p;   // v21.81：採藥草的七折，商店和藥水頁一起算
function storeView(h){ const tao = typeof npc === 'function' ? S.npcs.find(n => n.alive && n.shop) : null, tk = shTalk();
  return `<div class="pb ns ofc ckt shtop shtop2"><span class="prf">${tao ? pimg(tao) : (typeof faceOf === 'function' ? faceOf(null, '瑪莎') : IC('金幣', 2))}</span><b class="f14">${tao ? esc(tao.name) : '瑪莎'}：「${tk}」</b>${shGoBtn() || (GEM.open() && (shIn5() || shInB()) ? `<small class="s5h">${gemIC(GEM.have())}<br>測試用</small>` : '<small>事務所付錢<br>放倉庫</small>')}</div>
    ${SHOP.filter(x => x[0] !== '強化卷軸' || shFull() /* 做好第一件裝備才擺出來（featq.js） */).map(([n, L]) => `<div class="shh2">${n}</div><div class="shg">${L.map(([k, p0]) => [k, shP(k, p0)]).map(([k, p]) => /^s\d$/.test(k) ? scrRow(+k[1]) : `<button class="pb ns shc2${S.gold < p ? ' dim' : ''}" data-b="sh_${k}">${shopImg(k)}<small>${k.startsWith('pot_') ? potName(k[4], 0) : k.startsWith('gift_') ? GIFT_N[k] : SCR_N[+k.slice(1)]}</small><b>${gIC(p)}</b></button>`).join('')}</div>`).join('')}${bstShopV()}`; }
let shopT = 0;
const shopNm = k => k.startsWith('pot_') ? potName(k[4], 0) : k.startsWith('gift_') ? GIFT_N[k] : SCR_N[+k.slice(1)];
// v21.28（清單 77）：買之前先問一次（東西、價錢、買完剩多少），按「買」才扣錢
function shopBuy(k){ const L = SHOP.flatMap(x => x[1]), e0 = L.find(x => x[0] === k), e = e0 && [k, shP(k, e0[1])]; if (!e || S.gold < e[1]) return;
  openPop(`<div style="text-align:center"><b class="f22">買「${esc(shopNm(k))}」？</b><div class="f16" style="margin:10px 0 4px">${gIC(e[1])}　買完事務所剩 ${fmt(S.gold - e[1])} 金</div></div><div class="gtbt"><button class="pb au" id="shY">買</button><button class="pb" id="shN">不要</button></div>`, '商店・確認', '金幣', 0, 1);
  $('shN').onclick = closeMission; $('shY').onclick = () => { closeMission(); shopBuy2(k); }; }
function shopBuy2(k){ { const now = Date.now(); if (now - shopT < 500) return; shopT = now; }   /* v21.26（試玩報告）：半秒內連點只算一次，不會手滑買兩個 */ const L = SHOP.flatMap(x => x[1]), e0 = L.find(x => x[0] === k), e = e0 && [k, shP(k, e0[1])]; if (!e || S.gold < e[1]) return; S.gold -= e[1]; finAdd('shop', -e[1]);
  if (k.startsWith('pot_')) potBox()[k] = (potBox()[k] || 0) + 1; else { S.mat = S.mat || {}; S.mat[k] = (S.mat[k] || 0) + 1; }
  toast(`買了 ${k.startsWith('pot_') ? potName(k[4], 0) : k.startsWith('gift_') ? GIFT_N[k] : SCR_N[+k.slice(1)]}`); renderAll(); }
function shopDrawCanvas(){ document.querySelectorAll('canvas.shw').forEach(c => { if (c._d) return; c._d = 1; try { const src = rideCanvas(c.dataset.room, 'room'), g = c.getContext('2d'), s = Math.min(32 / src.width, 32 / src.height); g.imageSmoothingEnabled = false; g.drawImage(src, (32 - src.width * s) / 2, (32 - src.height * s) / 2, src.width * s, src.height * s); } catch (e) {} }); }
