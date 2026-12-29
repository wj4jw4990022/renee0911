// §E3 §製-1 §K4-4　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · smith.js：v19.6 加工、鐵匠打造、強化（E3 製-1～製-5、卷-1；介面 K4-4d 甲、K4-4e 甲）
'use strict';
// ---------- 加工（製-1）：礦石、硬木 → 金屬錠、木材（鐵匠老葛，3 換 1）；皮布 → 皮革、布料（裁縫店，3 換 1）；半天好，放工坊材料架、不佔倉庫 ----------
const LEA_SRC = ['0_2', '1_1', '2_3', '3_1', '4_2', '5_1'];   // 每區都用前三層怪的（方絢 12/26）：草原野豬皮、森林樹皮、荒地禿鷹羽毛、礦坑蝙蝠翅膀、海岸魚鱗、雪山冰狼毛皮（魔王城不做皮革，防具全金屬）
const procSrc = k => k[0] === 'p' ? 'g' + k.slice(1) + '_0' : LEA_SRC[+k.slice(1)];
const procFee = k => Math.round(ZBASE[+k.slice(1)] * .1);   // 方絢 12/28「加工改馬上製作好 不用等，但加工要錢」「依建議」：馬上好，工錢是原本的 2 倍（草原 16、魔王城 340）
const shelf = () => (S.shelf = S.shelf || {});
const nowH = () => dk() * 24 + hourOf() - 6;   // v22.33（檢查員）：原本用月份加鐘點，傍晚以後送去的要等到換月才好、進度條每週倒退；改成照週算的絕對小時
function procSend(k, n){ const src = procSrc(k), need = n * 3, fee = procFee(k) * n; S.mat = S.mat || {};
  if ((S.mat[src] || 0) < need || S.gold < fee || n < 1) return false;
  matTake(src, need); /* 先用不能賣的（§K4-券） */ S.gold -= fee; finAdd('smith', -fee, `加工${matName(k)}`);
  shelf()[k] = (shelf()[k] || 0) + n; ev('good', '加工', `${matName(k)} ×${n} 做好了，放在工坊材料架`); { const m = S.msgs[S.msgs.length - 1]; if (m) { m.see = 1; m.loc = locName(H()); } } toast(`做好 ${n} 份${matName(k)}，放在工坊材料架`); return true; }
// 舊存檔還在做的那幾批：直接完成（以前要等半天）
function procTick(){ if (!S.procQ || !S.procQ.length) return; S.procQ.forEach(q => { shelf()[q.k] = (shelf()[q.k] || 0) + q.n; ev('good', '加工', `${matName(q.k)} ×${q.n} 加工好了，放在工坊材料架`); { const m = S.msgs[S.msgs.length - 1]; if (m) { m.see = 1; m.loc = locName(H()); } } }); S.procQ = []; if (!offline) renderFeed(true); }
// ---------- 打造（製-2、製-3、製-4）：本體（加工好的）＋零件（那區怪的常見素材）＋加成（少見部位／精英／魔王，可不放）＋工錢 ----------
// 零件只用前三層怪的（0 弱、1 普通、2 偏強）；第 4 層強敵（3）的素材只拿來強化跳階（loot.js FG_JMAT），不要放進配方（方絢 12/26「每個地區都一樣」）
const RCP = { w:{ b:[['p', 2]], p:[[2, 2], [1, 2]], g:1.5 }, sub:{ b:[['p', 1], ['l', 1]], p:[[2, 1], [1, 1]], g:.8 }, body:{ b:[['l', 2], ['p', 1]], p:[[1, 3]], g:1 }, head:{ b:[['p', 1], ['l', 1]], p:[[0, 3]], g:1 },
  hand:{ b:[['l', 1]], p:[[0, 2], [2, 1]], g:1 }, foot:{ b:[['l', 1]], p:[[0, 2], [1, 2]], g:1 }, acc:{ b:[['p', 1]], p:[[1, 2], [2, 1]], g:.8 } };
const CRAFT_SLOTS = ['w', 'sub', 'body', 'head', 'hand', 'foot', 'acc'];
const RAR = { none:[.55, .3, .12, .027, .003, 0], rare:[.25, .45, .23, .06, .01, 0], elite:[0, .45, .4, .12, .02, .01], boss:[0, 0, .5, .35, .1, .05] };   // v21.11（製-3b）：神話只有放精英（1%）、魔王（5%）素材才有
const bodyKey = (t, z) => t === 'p' || z === 6 ? 'p' + z : 'l' + z;   // 魔王城的皮革改成暗鐵錠
const SM_FR = .1;   // §F3-發 跟鐵匠是朋友（交情 50）：打造工錢便宜一成（方絢 12/26）；加工、強化照原價
const smOff = () => isFr('chen') ? SM_FR : 0;
function rcpOf(sl, z, full /* 大武具店算價：不打折 */){ const R = RCP[sl], list = []; const add = (k, n) => { const e = list.find(x => x.k === k); if (e) e.n += n; else list.push({ k, n }); };
  R.b.forEach(([t, n]) => add(bodyKey(t, z), n)); R.p.forEach(([t, n]) => add(matKey(z, t), n)); return { list, gold:Math.round(ZBASE[z] * R.g * (full ? 1 : 1 - smOff())) }; }
const BODY_P = k => Math.round(ZBASE[+k.slice(1)] * .2);
const isBody = k => k[0] === 'p' || k[0] === 'l';
// §E3-買（方絢 12/28「改做裝備時，不能直接花錢買沒湊齊的素材，要自己打」「四個照你建議」）：缺的本體不能買了。
//   倉庫的原料夠（每缺 1 個本體要 3 個原料）＝打造時順手加工，價錢多加工費；原料不夠＝叫他去打、去採。
//   同一種原料可能同時是零件（草原野豬皮）：零件要的先留著，剩下的才拿去加工。bodyBuy、BODY_P 只剩王都大武具店算店價在用（capnew.js）
const bodyPlan = R => R.list.filter(x => isBody(x.k) && haveOf(x.k) < x.n).map(x => { const raw = procSrc(x.k), n = x.n - haveOf(x.k), part = (R.list.find(y => y.k === raw) || { n:0 }).n, free = Math.max(0, haveOf(raw) - part);
  return { k:x.k, n, raw, need:part + n * 3 /* 倉庫總共要有幾個原料 */, short:Math.max(0, n * 3 - free), fee:procFee(x.k) * n }; });
const bodyFee = R => bodyPlan(R).reduce((a, x) => a + x.fee, 0), bodyShort = R => bodyPlan(R).reduce((a, x) => a + x.short, 0);
// 順手加工：扣原料和加工費，本體放上材料架（打造那一刻才叫；原料不夠回傳 false，什麼都不動）
function bodyMake(R, who){ const P = bodyPlan(R); if (P.some(x => x.short > 0)) return false; P.forEach(x => { matTake(x.raw, x.n * 3); shelf()[x.k] = (shelf()[x.k] || 0) + x.n; if (who !== 'his') { S.gold -= x.fee; finAdd('smith', -x.fee, `加工${matName(x.k)}`); } ev('', '加工', `${matName(x.raw)} ${x.n * 3} 個做成${matName(x.k)} ${x.n} 個，打造時順手加工`); { const m = S.msgs[S.msgs.length - 1]; if (m) { m.see = 1; m.loc = locName(H()); } } }); return true; }
const bodyBuy = R => R.list.filter(x => isBody(x.k) && haveOf(x.k) < x.n).map(x => ({ k:x.k, n:x.n - haveOf(x.k), g:BODY_P(x.k) * (x.n - haveOf(x.k)) }));
const smName = () => { const n = typeof npc === 'function' ? npc('chen') : null; return n && n.alive ? n.name : '外地商人'; };
const haveOf = k => k[0] === 'p' || k[0] === 'l' ? (shelf()[k] || 0) : ((S.mat || {})[k] || 0);
const addOk = (sl, k) => { if (!k) return false; if (k[0] !== 'r') return true; const c = MATR_C[mZI(k)[0]][mZI(k)[1]]; return c === 'B' ? ['w', 'sub'].includes(sl) : c === 'C' ? sl === 'acc' || (sl === 'w' && H().cls === 'mage') : ['body', 'head', 'hand', 'foot'].includes(sl); };
function rarOf(sl, z, add){ if (!add) return RAR.none; const kind = add[0] === 'b' ? 'boss' : add[0] === 'e' ? 'elite' : 'rare'; if (kind === 'rare' && !addOk(sl, add)) return RAR.none;
  const az = add[0] === 'r' ? mZI(add)[0] : add[0] === 'e' ? +add.slice(1) : 6, row = RAR[kind];
  return az < z ? row.map((v, i) => (v + RAR.none[i]) / 2) : row; }   // 好料來自前面的區：效果只有一半
function mkItem(h, slot, z, c){ const it = rollItem(h, z, c); it.slot = slot; it.x = []; const own = slot === 'w' ? 'atk' : slot === 'sub' ? SUB_BASE[subOf(h)].k : SLOT_BASE[slot].k;
  for (let i = 0; i < COL_EXTRA[c]; i++) { const k = pick(XPOOL.filter(k => k !== own && !(k === 'hpp' && slot === 'body' && COL_HP[c]) && !it.x.some(e => e[0] === k))), [a, b] = COL_RANGE[c]; it.x.push([k, ri(a, b) * (k === 'hpp' || k === 'mp' ? 2 : 1)]); } return it; }
let SM = { tab:'make', sl:'w', z:null, fs:'w', scr:0, on:0, ab:0, abq:0 };   // on＝加好料、ab＝改放別的（1 深淵結晶、2 做套裝件的精英素材）、abq＝老葛正在問要不要用掉（gear8.js smPick、smReset）
function smithMake(h){ const z = SM.z, R = rcpOf(SM.sl, z), add = smPick(h), bg = bodyFee(R);
  if (R.list.some(x => !isBody(x.k) && haveOf(x.k) < x.n) || bodyShort(R) || S.gold < R.gold + bg) return;
  if (!bodyMake(R)) return;   /* 缺的本體：原料夠，順手加工（先確認過零件、原料、錢都夠才動） */
  R.list.forEach(x => { if (x.k[0] === 'p' || x.k[0] === 'l') shelf()[x.k] -= x.n; else matTake(x.k, x.n); }); if (add) matTake(add, 1);
  S.gold -= R.gold; finAdd('smith', -R.gold, `打造${SLOT_N[SM.sl] || '裝備'}`);   /* §錢-2 12/20：你叫他做＝事務所全出（原本他出三成） */ const c = wpick(craftRow(SM.sl, z, add)), it = mkItem(h, SM.sl, z, c), sz = c < 6 ? setMakeZ(SM.sl, z, add) : null; if (sz != null) it.set = sz;   /* §套-2：套裝件最高到神話，做出遠古就是一般的遠古裝備；不換的話 showLoot 會收進套裝櫃 */ ancCount(z, add, c); smReset(); fgKeep(it);   /* §E3-9：還沒選換上或不換之前先記在存檔 */
  (h.made = h.made || {})[SM.sl + '_' + z] = 1;   /* 檢查員 7：記在這位勇者身上，換代不算 */   /* v23.07（Duet v23.06 第 1 局：剛做好換上，清單還寫「還差 3 個零件」）：記下這區這格做過 */
  forgeAnim(h, it, c, z); renderAll(); save(); }
// ---------- v21.11 打造敲三下（製-3b，開發者 12/9，草圖 L「可以」）：先骰好等級 c，再排三下：成功 +1、沒成功 0、大成功 +2；普通起跳，傳說要 1 下大成功、神話 2 下、遠古 3 下；深淵也是 3 下大成功，再多第四下（§E3-9 方絢 12/22） ----------
function forgeHits(c){ if (c >= 6) return [2, 2, 2]; const big = Math.max(0, c - 3), one = c - big * 2, L = [...Array(big).fill(2), ...Array(one).fill(1), ...Array(3 - big - one).fill(0)];
  for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; }
// 像素圖（Claude 畫的新圖：外框兩格粗）：先畫填色，再把外面兩格描深色邊
function pxArt(w, ht, fill, sc = 2){ const cv = document.createElement('canvas'); cv.width = w * sc; cv.height = ht * sc; const g = cv.getContext('2d'), col = [];
  for (let y = 0; y < ht; y++) { col[y] = []; for (let x = 0; x < w; x++) col[y][x] = fill(x, y); }
  for (let y = 0; y < ht; y++) for (let x = 0; x < w; x++) { let c = col[y][x];
    if (!c) { for (let dy = -2; dy <= 2 && !c; dy++) for (let dx = -2; dx <= 2 && !c; dx++) if (Math.abs(dx) + Math.abs(dy) <= 3 && col[y + dy] && col[y + dy][x + dx]) c = '#3f2631'; }
    if (c) { g.fillStyle = c; g.fillRect(x * sc, y * sc, sc, sc); } }
  return cv.toDataURL(); }
let FG_IMG = null;
const fgImg = () => FG_IMG || (FG_IMG = {
  ham:pxArt(24, 24, (x, y) => x >= 4 && x <= 19 && y >= 4 && y <= 9 ? (y === 4 ? '#ebf3f6' : y === 9 ? '#8c9cb5' : x <= 5 || x >= 18 ? '#8c9cb5' : '#c0cbdc') : x >= 10 && x <= 13 && y >= 10 && y <= 20 ? (x === 13 ? '#763b36' : '#bd6c4a') : null),
  anv:pxArt(34, 18, (x, y) => (y >= 2 && y <= 5 && x >= 8 && x <= 31) || (y >= 2 && y <= 3 && x >= 2 && x < 8) || (y === 4 && x >= 5 && x < 8) ? (y === 2 ? '#a0a8bc' : '#5a6078') : (y >= 6 && y <= 9 && x >= 14 && x <= 25) ? '#4a5068' : (y >= 10 && y <= 15 && x >= 10 && x <= 29) ? (y === 10 ? '#5a6078' : '#3a3e52') : null) });
// v21.12（開發者 12/9「打造裝備是由玩家點擊按鈕進行敲擊」「x o 跟星星要照粗兩格原則」）：你按一下「敲！」老葛敲一下；三個記號是新畫的像素圖
const inStar = (x, y) => { const cx = 11, cy = 11.6, P = []; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 3.8 : 8.6; P.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
  let o = false; for (let a = 0, b = 9; a < 10; b = a++) { const [xi, yi] = P[a], [xj, yj] = P[b]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) o = !o; } return o; };
const fgMk = () => fgImg().mk || (fgImg().mk = [
  pxArt(22, 22, (x, y) => x >= 5 && x <= 16 && y >= 5 && y <= 16 && (x - y === 0 || x - y === 1 || x + y === 21 || x + y === 20) ? '#b0a48e' : null),
  pxArt(22, 22, (x, y) => { const d = Math.hypot(x - 10.5, y - 10.5); return d >= 4.6 && d <= 7.6 ? (y < 9 ? '#7ad878' : '#3fae4a') : null; }),
  pxArt(22, 22, (x, y) => inStar(x + .5, y + .5) ? (y < 9 ? '#fff3a0' : '#ffd23a') : null)]);
function forgeAnim(h, it, c, z){ FG_LIVE = 1; const sl = it.slot, hits = forgeHits(c), C = ICOL.map(q => q.c), N = ICOL.map(q => q.n), I = fgImg(), M = fgMk(), T = [];
  const sp = Array.from({ length:8 }, (_, i) => { const a = -Math.PI * (.05 + .9 * i / 7), r = 56 + (i % 2) * 14; return `<i style="--dx:${Math.round(Math.cos(a) * r)}px;--dy:${Math.round(Math.sin(a) * r)}px"></i>`; }).join('');
  openPop(`<div class="fgs"><div class="fgl"></div><div class="fgsp">${sp}</div><span class="fgi">${gearImg(h, sl, Object.assign({}, it, { c:0 }), 48)}</span><img class="fga" src="${I.anv}" alt=""><img class="fgh" src="${I.ham}" alt=""><b class="fgk">鏘！</b></div>
    <div class="fgt"><span class="fgb">${N[0]}</span><b class="fgr"></b></div><div class="fgm">${hits.map(() => '<span></span>').join('')}</div>
    <button class="pb au fgbtn" id="fgHit">敲！<small>第 1 下</small></button>`, '打造中', IC('鐵匠', 2), true, 1);
  const st = $('mBox').querySelector('.fgs'), bd = $('mBox').querySelector('.fgb'), rs = $('mBox').querySelector('.fgr'), bt = $('fgHit');
  let tier = 0, over = false, n = 0, busy = false, shown = c < 6;   // shown＝遠古、深淵最後那段演過了
  const setTier = t => { bd.textContent = N[t]; bd.style.background = icBg(t); bd.style.color = t === 7 ? '#d8b4ff' : ''; st.style.setProperty('--fg', C[t]); };
  const later = () => { if ($('mission').classList.contains('on')) { setTimeout(later, 800); return; } finish(1); };   // 半路被別的小窗蓋掉：等那個關了再給你看打出來的東西（不能蓋掉別人的、也不能弄丟）
  const finish = f => { if (over && !f) return; over = true; T.forEach(clearTimeout); clearInterval(wt); $('mBox').removeEventListener('click', toEnd, true);
    if (!f && !st.isConnected) { setTimeout(later, 800); return; }
    if (c >= 3) say(['', '', '', '紫色！這把很不錯', '金色的！老葛手都在抖', '紅色的……老葛說他這輩子第一次敲出來', '七種顏色一直在跑……這真的是要給我的嗎', '黑色的，會發紫光……拿著它，手都在抖'][c]);
    const show = () => fgShow(h, it); if (it.set == null) { show(); return; }
    setTier(c); rs.textContent = ''; $('mBox').querySelectorAll('.fgm span').forEach((mi, i) => { mi.className = ['f0', 'f1', 'f2'][hits[i]]; mi.innerHTML = `<img src="${M[hits[i]]}" alt="">`; }); bt.disabled = true; bt.innerHTML = '完成！';   // 半路按 ✕ 的，先補成最後的樣子再蓋章
    setStamp(h, it, st, show); };   // v22.04：套裝件多蓋一個章、套裝條滑出來
  // §E3-9 遠古：彩色火花 → 裝備浮起來、外框繞著變色、老葛說一句 → 打造好了；深淵：爐火變紫黑、畫面暗 → 老葛「等等，還沒完」 → 第四下紫光炸開 → 慢慢浮起來
  const at = (f, ms) => T.push(setTimeout(() => { if (!over && st.isConnected) f(); }, ms));
  const rise = () => { g8Rise(st, h, sl, it); shown = true; bt.disabled = false; bt.className = 'pb au fgbtn'; bt.innerHTML = '看看這件'; busy = false; };
  const boom = () => { st.classList.remove('g8more', 'g8shake'); st.classList.add('g8dk'); void st.offsetWidth; st.classList.add('g8shake'); g8Say(st, ''); g8Burst(st, ['#c890ff', '#7a3cc8', '#f0dcff', '#a35cf0'], 64, 88); setTier(7); at(rise, 900); };
  const last = () => { g8Burst(st, G8_RB, 42, 70); if (c === 6) { bt.innerHTML = '完成！'; at(rise, 700); return; }
    bt.innerHTML = '……'; at(() => { st.classList.remove('fgon', 'fgbig'); st.classList.add('g8dk'); rs.textContent = ''; }, 1100); at(() => g8Say(st, G8_SAY.w), 1700);
    at(() => { $('mBox').querySelector('.fgm').insertAdjacentHTML('beforeend', '<span class="g8n4"></span>'); busy = false; bt.disabled = false; bt.classList.add('g8pu'); bt.innerHTML = '敲！<small>第 4 下</small>'; }, 2700); };
  const skip = () => { T.forEach(clearTimeout); busy = true; bt.disabled = true; st.classList.remove('fgup'); if (c === 7) boom(); else { setTier(6); g8Burst(st, G8_RB, 42, 70); at(rise, 500); } };   // 按 ✕ 也要先看到最後那一下
  const endNow = () => { if (over) return; if (!shown) { if (!st.dataset.sk) { st.dataset.sk = 1; skip(); } return; } finish(); };
  const toEnd = e => { if (!e.target.closest('#popX')) return; e.stopPropagation(); e.preventDefault(); endNow(); };
  $('mission').onclick = e => { if (e.target.id === 'mission') endNow(); };   // 點到小窗外面跟按 ✕ 一樣，不能就這樣關掉   // 按 x＝直接看結果（東西要選換上或不換，不能半路關掉）
  $('mBox').addEventListener('click', toEnd, true);
  const wt = setInterval(() => { if (!over && (!st.isConnected || !$('mission').classList.contains('on'))) finish(); }, 500);   // 等你按的時候被別的小窗蓋掉
  setTier(0);
  bt.onclick = () => { if (busy || over) return; if (shown && c >= 6) { finish(); return; } if (n >= hits.length + (c === 7 ? 1 : 0)) return; busy = true; bt.disabled = true; const i = n++, v = i < 3 ? hits[i] : 2; if (i === 2 && c === 7) st.classList.add('g8more');   // 聲音那邊看這個記號：還有第四下
    if (i === 3) st.classList.remove('g8more');
    st.classList.remove('fgbig', 'fgon'); st.classList.add('fgup');
    T.push(setTimeout(() => { st.classList.remove('fgup'); void st.offsetWidth; st.classList.add('fgon'); if (v === 2) st.classList.add('fgbig');
      tier = i === 3 ? 7 : Math.min(6, tier + v); setTier(tier);
      rs.className = 'fgr ' + ['f0', 'f1', 'f2'][v]; rs.textContent = ['……沒變', '成功！', '大成功！'][v];
      const mi = $('mBox').querySelectorAll('.fgm span')[i]; mi.className = ['f0', 'f1', 'f2'][v] + (i === 3 ? ' g8n4' : ''); mi.innerHTML = `<img src="${i === 3 ? g8Star() : M[v]}" alt="${['沒成功', '成功', '大成功'][v]}">`;
      if (i === 3) { bt.innerHTML = '完成！'; rs.textContent = ''; boom(); return; }
      if (c >= 6 && n >= hits.length) { last(); return; }
      if (n >= hits.length) { bt.innerHTML = '完成！'; T.push(setTimeout(finish, c >= 3 ? 900 : 600)); }
      else T.push(setTimeout(() => { busy = false; bt.disabled = false; bt.innerHTML = `敲！<small>第 ${n + 1} 下</small>`; }, v === 2 ? 500 : 300)); }, 180)); }; }
// v22.53（開發者 12/17 語音、決定卡丙）：強化只花金幣、一定成功；到 +5、+10 跳階要放素材（forgeNeed）；卷軸另外貼，隨機一行詞條加上去（loot.js scrAff）
const smMv1 = (h, sl, f) => smMv(h, sl, f).replace(/^攻擊、血量 /, '');   // 「攻擊、血量 +2% → +2.5%」：箭頭後面不重複寫一次，免得擠出框（方絢 12/29 改字）
const smMv = (h, sl, f) => { if (sl !== 'w') return fgEff(sl, f);   /* v22.66：防具、飾品強化加在他全身 */
  const m = fgTry(h, sl, gearOf(h)[sl], () => itemMain(h, gearOf(h)[sl])[0], f); return m ? (m[0] === 'atkx' ? `威力 ×${m[1].toFixed(2)}` : statTxt(m[0], m[1])) : ''; };
const smPw = (h, sl, it, lv) => fgTry(h, sl, it, () => powerN(h), lv);   // v22.66：換成這件（lv＝那一格強化到幾）戰力會是多少
function smithForge(h, back){ const it = gearOf(h)[SM.fs]; S.mat = S.mat || {}; if (!it || fgLv(h, SM.fs) >= FORGE_MAX) return back && back();
  const sl = SM.fs, f0 = fgLv(h, sl), need = forgeNeed(h, sl), p = forgeP(h, sl); if (forgeLack(need) || S.gold < p) { toast('材料或錢不夠'); return back && back(); }
  const jump = fgJump(f0); need.forEach(x => matTake(x.k, x.n)); S.gold -= p; finAdd('smith', -p, `強化${SLOT_N[SM.fs] || '裝備'}`);   /* §錢-2 12/20：你叫他強化＝事務所全出 */
  S.smUp = (S.smUp || 0) + 1; const pw0 = powerN(h); fgSet(h, sl, f0 + 1); adj('mood', jump ? 4 : 2);   // v21.20：強化次數（故事線開頭）
  renderAll(); save();
  if (!offline && typeof g5Shine === 'function' && g5Shine(h, SM.fs, it, pw0)) return;   // §中-3：第一次打亮武器，跟他去鐵匠鋪看老葛敲（grass5.js）
  if (!offline && typeof upAnim === 'function') upAnim(h, SM.fs, it, { mode:jump ? 'jump' : 'up', f:f0 + 1, m0:smMv(h, sl, f0), m1:smMv1(h, sl, f0 + 1), need }, back);   // 強化動畫（craftfx.js）
  else { toast(`${jump ? '跳階成功' : '成功'}！${fgSlN(h, sl)} +${f0 + 1}`); back && back(); } }
// §E1-5a：貼一張。手上沒有的：初階、中階可以直接買（中階跟商店合起來一天 5 張）；貼的那一刻就算好、存檔
function smithScr(h, back){ const sl = SM.fs, it = gearOf(h)[sl], t = SM.scr, k = 's' + t; S.mat = S.mat || {}; if (!it || it.wp || scrLeft(it) <= 0 || !scrOpen(h, sl, it).length) return back && back();
  if (!it.sn) { SM.ask = 'sn'; return back && back(); }   // 這件第一次貼：先提醒換掉不會跟過去
  if (!(S.mat[k] > 0)) { const o = SH5[k], rec = shRec(); if (!o || o.p == null || S.gold < o.p || shLeft(k, rec) < 1) { toast('倉庫沒有這種卷軸'); return back && back(); } S.gold -= o.p; finAdd('shop', -o.p, '卷軸');   /* 87-4（開發者 12/20）：卷軸算「商店」 */ rec.b[k] = (rec.b[k] || 0) + 1; S.mat[k] = 1; scn().b = 1; }
  const p0 = powerN(h); matTake(k, 1); const r = scrAff(h, sl, it, t); if (!r) return back && back(); if (r.ok) adj('mood', t >= 2 ? 3 : 1);
  renderAll(); save();
  if (!offline && typeof upAnim === 'function') upAnim(h, sl, it, { mode:'scr', t, r, p0, p1:powerN(h) }, back);
  else { toast(r.ok ? `成功！${statTxt(r.k, r.v0)} → ${statTxt(r.k, r.v1)}` : '沒成功，裝備沒事，次數也沒少'); back && back(); } }
// §E1-5b 加格石：貼滿的那件多貼 1 次，一件最多 2 顆
function smithAdd(h, back){ const sl = SM.fs, it = gearOf(h)[sl]; if (!it || !((S.mat || {}).xadd > 0) || (it.sx || 0) >= SX_MAX || scrLeft(it) > 0) return back && back(); matTake('xadd', 1); it.su = Math.min(it.su || 0, scrSlots(it)); /* 次數減半以前貼的可能超過上限：當成剛好貼滿，不然加了格還是貼不了 */ it.sx = (it.sx || 0) + 1; renderAll(); save();
  if (!offline && typeof upAnim === 'function') upAnim(h, sl, it, { mode:'add' }, back); else back && back(); }
// ---------- 鐵匠頁（K4-4d 甲）、加工頁（K4-4e 甲） ----------
const gk = (h, sl) => icKey(h, sl);
// v21.84（開發者 12/13「可以」，草圖_鐵匠頁簡化）：第一頁只選部位，點了才跳出小卡；加成、機率各收成一行，點了才展開；第二區開了才有地區可以選
const smSlN = (h, sl) => sl === 'sub' ? (SUB2[subOf(h)] || {}).n || '副手' : SLOT_N[sl];
const smLackP = (sl, z) => rcpOf(sl, z).list.filter(x => !isBody(x.k) && haveOf(x.k) < x.n).reduce((a, x) => a + x.n - haveOf(x.k), 0);   // 只算零件
const smLack = (sl, z) => smLackP(sl, z) + bodyShort(rcpOf(sl, z));   // 零件＋做本體還差的原料（12/28：本體不能買了，原料不夠也算還差）
const smAdds = sl => Object.keys(S.mat || {}).filter(k => S.mat[k] > 0 && (k[0] === 'r' ? addOk(sl, k) : k[0] === 'e' || k === 'b0'));   // 好料：少見部位、精英素材、骸骨魔王的素材；深淵結晶不在這裡，要自己點（§E3-10）
// v22.70（開發者 12/19 選「教學期間只留要做的那件」）：翻頁卡「素材還能怎麼用」（FEAT id 20）還沒看之前，打造頁沒有捐錢、加工，小卡裡沒有「加好料」和機會（smNb）；第一件還沒做好時另外只列要做的那一件、不列地區（smOne）
const smUpOn = () => typeof featOn !== 'function' || featOn('up');   // §E3-2（方絢 12/22）：強化第 7 個月才開，還沒開沒有這個頁籤
const smNb = () => typeof featOn === 'function' && !featOn('smx');
// §K0-1-2（方絢 12/26「開打造頁只有武器，沒看見護額」）：只有教學帶著做的第一件還沒做好時才只列那一件（最晚到第 2 個月底）；做好了、或關掉教學，部位和開了的地區全列，跟裝備頁空格點得進來的一樣。「叫他去打」跟著部位一起開；加工、加好料、捐錢照舊等卡（smNb）
const smOne = () => firstGear() && !featOn('equip') /* 裝備頁已經開了（關過教學再打開、舊存檔）：空格都點得進打造，兩邊要一樣 */ && !Object.keys(H().made || {}).length /* 舊存檔做過的 */;
const t1CraftSl = h => [t1Slot(), ...CRAFT_SLOTS].find(x => (x !== 'sub' || subOf(h)) && smLack(x, SM.z || 0) === 0) || t1Slot();
function smithView(h){ const top = Math.min(6, topZ()); if (SM.z == null || SM.z > top) SM.z = Math.max(0, Math.min(top, bestSafeZone()));
  if (typeof t1Gift === 'function' && (smOne() && firstGear() || t1Gift() && !SM.g0)) { SM.z = 0; SM.g0 = 1; }   // 第一件做草原的：只列一件時不能換地區；第 3 個月起老葛還沒送的，第一次打開先停在草原
  const nb = smNb(), up = smUpOn(), sc = !up && typeof scrTabOn === 'function' && scrTabOn();   /* §E1-5：貼卷軸不用等強化開 */ if (up ? SM.tab === 'scr' : SM.tab === 'up' || SM.tab === 'scr' && !sc) SM.tab = up ? 'up' : 'make';
  let o = !up && !sc ? '' : !up ? `<div class="tb2"><button class="${SM.tab === 'make' ? 'g' : ''}" data-b="sm_t_make">打造</button><button class="${SM.tab === 'scr' ? 'g' : ''}" data-b="sm_t_scr">貼卷軸</button></div>` : `<div class="tb2"><button class="${SM.tab === 'make' ? 'g' : ''}" data-b="sm_t_make">打造</button><button class="${SM.tab === 'up' ? 'g' : ''}" data-b="sm_t_up">強化</button>${typeof cnTab === 'function' ? cnTab() : ''}</div>`;
  if (SM.tab === 'shop') { if (typeof cnOn === 'function' && cnOn('smith')) return o + cnShopView(h); SM.tab = 'make'; }
  const tile = (code, img, nm, tx, ok) => `<button class="smk" data-b="${code}"><span>${img}</span><span class="smkt">${nm}<small class="${ok ? 'ok' : ''}">${tx}</small></span></button>`;
  if (SM.tab === 'make') {
    if (typeof smithyBtn === 'function' && !nb) o += smithyBtn();
    if (top > 0 && !smOne()) o += `<div class="smz">${[...Array(top + 1).keys()].map(z => `<button class="pb ns${SM.z === z ? ' g' : ''}" data-b="sm_z_${z}">${ZONES[z].n}</button>`).join('')}</div>`;
        // v22.33：「零件要打怪撿、本體可以跟鐵匠買」搬進右上「？」
    o += `<div class="smkg">${CRAFT_SLOTS.filter(s => (s !== 'sub' || subOf(h)) && (!smOne() || typeof t1Slot !== 'function' || s === t1CraftSl(h))).map(s => { const l = smLack(s, SM.z), gf = typeof t1GiftAt === 'function' && t1GiftAt(s, SM.z) && t1GiftL(s).some(x => x.h < x.n), nb = rcpOf(s, SM.z).list.filter(x => isBody(x.k) && haveOf(x.k) < x.n).length; return tile('sm_s_' + s, `<img src="${gearURL(gk(h, s), null, SM.z)}" width="40" height="40" alt="">`, smSlN(h, s), gf ? '缺的材料老葛送' : l ? ((h.made || {})[s + '_' + SM.z] ? '已做好' : `還差 ${l} 個材料`) : '可以打造', gf || !l); }).join('')}</div>`;
  } else if (SM.tab === 'scr') { const g = gearOf(h), sls = SLOTS7.filter(s => g[s] && (s !== 'sub' || subOf(h)));
    o += sls.length ? `<div class="smkg">${sls.map(s => { const it = g[s], X = (it.x || []).length, l = X ? scrLeft(it) : 0; return tile('sm_f_' + s, gearImg(h, s, it, 40), smSlN(h, s), !X ? '不能貼' : l ? `還能貼 ${l} 次` : '貼滿了', l > 0); }).join('')}</div>` : '<div class="pb ofc f14 mu" style="text-align:center">身上還沒有裝備</div>';
  } else {
    const g = gearOf(h), sls = SLOTS7.filter(s => g[s]), emp = SLOTS7.filter(s => !g[s] && fgLv(h, s) && (s !== 'sub' || subOf(h)));   // emp：空著但強化過的格子（§E3-1 ＋幾留著）
    o += sls.length ? `<div class="smkg">${sls.map(s => { const it = g[s], f = fgLv(h, s); return tile('sm_f_' + s, gearImg(h, s, it, 40), `${fgSlN(h, s)} +${f}`, f >= FORGE_MAX ? '強化到頂了' : fgJump(f) ? `下一級跳階 +${f + 1}` : `可以強化到 +${f + 1}`, f < FORGE_MAX); }).join('')}${emp.map(s => tile('sm_f_' + s, `<img src="${gearURL(gk(h, s), null)}" width="40" height="40" style="opacity:.35" alt="">`, `${fgSlN(h, s)} +${fgLv(h, s)}`, '先穿上裝備', false)).join('')}</div>` : '<div class="pb ofc f14 mu" style="text-align:center">身上還沒有裝備</div>'; }
  return o; }
let smT = 0;   // 半秒內連點只算一次，不會手滑強化兩次
const smPop = (html, t) => { openPop(html, t, IC('鐵匠', 2), true, 1); const B = $('mBox');
  B.querySelectorAll('[data-sm]').forEach(b => b.onclick = () => { const [a, v] = b.dataset.sm.split(':');
    if (a === 'on') { SM.on = SM.on ? 0 : 1; SM.ab = SM.abq = 0; } else if (a === 'ab') { SM.ab = SM.ab === +v ? 0 : +v; SM.abq = 0; } else if (a === 'abno') SM.abq = 0; else if (a === 'hunt') { smHunt(v); return; } else if (a === 'scr') { SM.scr = +v; SM.ask = ''; } else if (a === 'um') { SM.um = v; SM.ask = ''; }
    else if (a === 'scno') { SM.ask = ''; smithUpPop(); return; } else if (a === 'scok') { SM.ask = ''; const it = gearOf(H())[SM.fs]; if (it) it.sn = 1; smithScr(H(), smithUpPop); return; } else if (a === 'xa') { SM.ask = 'xa'; smithUpPop(); return; } else if (a === 'xaok') { SM.ask = ''; smithAdd(H(), smithUpPop); return; } else if (a === 'shop') { closeMission(); if (typeof CK !== 'undefined') { CK.last = 'gear/shop'; CK.step['gear/shop'] = '強化卷軸'; } openSheet('gear', 'shop'); return; }
    else if (a === 'go') { if (smPick() === 'b1') { SM.abq = 1; smithMakePop(); return; }   /* 深淵結晶：老葛再問一次（只問這一件，不再問夠不夠強） */ if (typeof fgAsk === 'function' && fgAsk(H())) return; smithMake(H()); return; } else if (a === 'fgyes') { smithMake(H()); return; }   /* v22.48：第一次打造、做出來跟身上那件差不多 → 老葛先提醒一次 */ else if (a === 'up') { const now = Date.now(); if (now - smT < 500) return; smT = now; smithForge(H(), smithUpPop); return; } else if (a === 'sc') { const now = Date.now(); if (now - smT < 500) return; smT = now; smithScr(H(), smithUpPop); return; }   /* v22.53：強化動畫演完按「好」才回小卡 */
    if (a === 'fgno' && smNb()) { closeMission(); if (smOne() && typeof closeSheet === 'function') closeSheet(); /* §K0-1-2：部位全列以後留在打造頁，可以改選別件 */ return; }   // v22.73（AI 試跑 v22.72，開發者 12/19「修」）：教學期間沒有「加好料」，「先不要」直接關掉回地圖（原本停在打造頁，要再按兩次 ✕）
    if (a === 'fgno') SM.fgFl = Date.now();   // 先不要：回小卡，「加好料」閃兩下
    if (a === 'scr' || a === 'um') smithUpPop(); else smithMakePop(); }); };
let SM_RL = null;   // 現在這張打造小卡的配方（smMat 要知道零件佔掉多少原料）
const smMat = (k, n) => { const hv = isBody(k) ? haveOf(k) : matHave(k), ok = hv >= n, buy = !ok && isBody(k) && !bodyShort({ list:[{ k, n }, ...(SM_RL || []).filter(x => !isBody(x.k))] }); return `<div class="${ok ? 'ye' : buy ? 'by' : 'no'}">${matImgTag(k, 32)}<span>${matName(k)}</span><b>${hv}／${n}</b>${buy ? '<small>順手加工</small>' : ''}</div>`; };
// v22.48（開發者 12/17 試跑第四題「第一次打造時提醒就好」，草圖 docs/草圖/草圖_第一次打造提醒.png 全照推薦甲）：
//   整個遊戲第一次按「打造」，而且最可能做出來的那件跟他身上那件差不多（主要數值沒有高過 5%）→ 老葛探頭說一句，排出對照；「先不要」回小卡、「加好料」閃兩下；不管選哪個都不再問（S.fgAsk；v22.53 起每次都問）
const fgMain = (h, it) => (itemMain(h, it) || [])[0] || null, fgTxt = m => m[0] === 'atkx' ? `威力 ×${m[1].toFixed(2)}` : statTxt(m[0], m[1]);
// v22.53（戰士試跑、開發者 12/17 第 5 件）：不只第一次——每次「最可能做出來的」不比身上強，小卡上寫紅字、按打造老葛也先問（S.fgAsk 不再用）
function fgCmp(h){ const sl = SM.sl, z = SM.z, cur = h && gearOf(h)[sl]; if (!cur) return null;
  const rr = craftRow(sl, z, smPick(h)), L = rr.map((v, i) => [v, i]).filter(([v]) => v > 0).sort((a, b) => b[0] - a[0]); if (!L.length) return null;
  const mk = c => ({ slot:sl, z, c, x:[] }), m0 = fgMain(h, cur), m1 = fgMain(h, mk(L[0][1]));   /* §E3-1：那一格的＋幾兩件都算進去 */ if (!m0 || !m1 || m0[0] !== m1[0] || m1[1] > m0[1] * 1.05) return null;
  return { cur, L, mk, m0, m1, weak:m1[1] < m0[1] * .95 }; }
function fgAsk(h){ const F = fgCmp(h); if (!F) return false; const { cur, L, mk, m0 } = F;
  const sm = typeof npc === 'function' ? npc('chen') : null, who = sm && sm.alive ? sm.name : '鐵匠';
  smPop(`<div class="fgak"><span class="prf">${sm && sm.alive ? pimg(sm) : IC('鐵匠', 3)}</span><div class="fgbub"><b>${esc(who)}</b>等一下！這件做出來，${F.weak ? `比${esc(h.name)}身上那件還弱` : `跟${esc(h.name)}身上那件差不多`}喔。還要打嗎？</div></div>
    <div class="fgcmp"><div><b>身上的</b><span>${esc(itemName(h, cur))}</span><span>${ICOL[cur.c].n}・${fgTxt(m0)}</span></div>
      <div class="ye"><b>這次大概</b>${L.slice(0, 2).map(([v, i]) => `<span>${ICOL[i].n} ${Math.round(v * 100)}%：${fgTxt(fgMain(h, mk(i)))}</span>`).join('')}</div></div>
    <div class="smno">${smNb() || SM.on || !smBest(SM.sl, SM.z) ? '等下一區的素材，會好很多。' : '打開「加好料」、或等下一區的素材，會好很多。'}</div>
    <div class="fgbt"><button class="smb" data-sm="fgno">先不要</button><button class="smb fgg" data-sm="fgyes">還是要打</button></div>`, '打造之前');
  return true; }
// §E3-10（方絢 12/22「打造簡化成三步」，草圖3_打造三步）：①選好的部位 ②材料自動從倉庫拿，不夠就叫他去打 ③「加好料」一個開關，自動放手上最好的；完整機率收進問號
//   教學期間只有 ①②；材料不夠時不出現 ③，一次只處理一件事；「加好料」每次打開小卡都是關著的
const smPc = v => v > 0 && v < .1 ? `${Math.round(v * 1000) / 10}%` : `${Math.round(v * 100)}%`;
const smStep = (n, t, r = '', cls = '') => `<div class="s3h"><i>${n}</i><b>${t}</b><small class="${cls}">${r}</small></div>`;
function smithMakePop(){ if (typeof t1Gift === 'function' && smOne() && t1Gift()) { SM.z = 0; SM.sl = t1CraftSl(H()); }   /* 第一件還沒做好時，從倉庫「拿去打造」進來也是做那一件 */
  if (typeof t1GiftAt === 'function' && t1GiftAt(SM.sl, SM.z) && t1GiftPop(smithMakePop)) return;   /* 第一件：缺的材料老葛先送（tut1.js） */
  const h = H(), z = SM.z, sl = SM.sl, R = rcpOf(sl, z), nb = smNb(), BP = bodyPlan(R), bs = BP.find(x => x.short > 0), lack = smLack(sl, z), miss = (m0 => m0 && BP.find(x => x.raw === m0.k) ? { k:m0.k, n:BP.find(x => x.raw === m0.k).need } /* 這樣零件同時也是做本體的原料：一次講總共要幾個 */ : m0)(R.list.find(x => !isBody(x.k) && haveOf(x.k) < x.n)) || (bs ? { k:bs.raw, n:bs.need, body:bs.k } : null) /* 零件先講；零件夠了才講做本體的原料 */, BB = bs ? [] : BP, tot = R.gold + BB.reduce((a, x) => a + x.fee, 0), poor = S.gold < tot; SM_RL = R.list;
  if (nb || lack) smReset(); if ((SM.ab === 1 && !abyOk(sl, z, h)) || (SM.ab === 2 && !smSetK(sl, z))) SM.ab = 0; if (SM.ab !== 1) SM.abq = 0;
  const best = nb || lack ? null : smBest(sl, z); if (!best && !abyOk(sl, z, h)) SM.on = 0;
  const add = smPick(h), r0 = craftRow(sl, z, null), rr = craftRow(sl, z, add), ab = add === 'b1', sk = smSetK(sl, z), mkS = setMakeZ(sl, z, add) != null, canS = setMakeZ(sl, z, 'e' + z) != null;
  const tip = L => L.map((v, i) => v > 0 ? `${ICOL[i].n} ${Math.round(v * 1000) / 10}%` : '').filter(Boolean).join('、');
  const mats = `<div class="smm">${R.list.map(x => smMat(x.k, x.n)).join('')}</div>`;
  const lv = h.lv < ZLV[z] ? `<div class="smno">要 ${ZLV[z]} 級才能穿，他現在 ${h.lv} 級</div>` : '';
  const buy = BB.length ? `<div class="smno smby"><span>含加工費 ${gIC(fmt(BB.reduce((a, x) => a + x.fee, 0)))}</span><span>${BB.map(x => `<b>${matName(x.raw)} ${x.n * 3} 個做成${matName(x.k)} ${x.n} 個</b>`).join('')}</span></div>` : '';
  let o = smStep(1, `${ZONES[z].n}的${smSlN(h, sl)}`, '選好的部位') + smStep(2, '材料', lack ? `還差 ${miss.n - haveOf(miss.k)} 個${matName(miss.k)}` : BB.length ? '夠了，少的順手加工' : '夠了，自動從倉庫拿', lack ? 'no' : 'ok') + mats;
  if (lack) { const F = smFoe(miss.k), one = smOne(), P = one ? '' : smPinned(F), more = new Set([...R.list.filter(x => !isBody(x.k) && haveOf(x.k) < x.n).map(x => x.k), ...BP.filter(x => x.short > 0).map(x => x.raw)]).size > 1, G = F.g;
    o += one ? `<button class="smb" disabled>材料還差 ${lack} 個</button><div class="smno">要他打怪帶回來</div>`
      : `<button class="smb" data-sm="hunt:${miss.k}" ${P ? 'disabled' : ''}>${P === 'now' ? (F.lock ? `他正在${CELL_N[z][F.c]}` : G ? `他正在採${F.n}` : `他正在打${F.n}`) : P ? '他下次出門就去' : F.lock ? `叫他去${CELL_N[z][F.c]}開路` : G ? `叫他去${CELL_N[F.z][F.c]}採${F.n}` : `叫他去打${F.n}`}</button><div class="smno">${miss.body ? `3 個${matName(miss.k)}才做得出 1 個${matName(miss.body)}。` : ''}${G ? `${F.n}是他打怪途中順手採的${more ? '，其他材料之後再去打' : ''}` : F.lock ? `${F.n}在${CELL_N[z][F.deep]}，${cellLeft(z, F.c) > 0 ? `再打倒 ${cellLeft(z, F.c)} 隻才會開${F.deep - F.c > 1 ? '下一層' : ''}` : '快開了'}` : `${F.n}在${CELL_N[z][F.c]}${more ? '，其他零件之後再去打' : ''}`}</div>`; }
  else { if (!nb) { const use = best && SM.on ? `<div class="s3u${SM.ab ? ' off' : ''}">${matImgTag(best, 32)}<span>${matName(best)} 1 個<small>自動挑最好的，用完剩 ${haveOf(best) - 1} 個</small></span></div>` : '';
      const cry = SM.on && abyOk(sl, z, h) ? `<button class="s3u aby${ab ? ' on' : ''}" data-sm="ab:1">${matImgTag('b1', 32)}<span>深淵結晶 1 個<small>${ab ? '一定做出深淵裝備' : '很稀有，不會自動放'}</small></span><u>${ab ? '拿掉' : '改放這個'}</u></button>` : '';
      const own = SM.on && sk && best !== sk ? `<button class="s3u set${SM.ab === 2 ? ' on' : ''}" data-sm="ab:2">${matImgTag(sk, 32)}<span>${matName(sk)} 1 個<small>${SM.ab === 2 ? `用完剩 ${haveOf(sk) - 1} 個` : `會做成${SET_D[z].n}的套裝件`}</small></span><u>${SM.ab === 2 ? '拿掉' : '改放這個'}</u></button>` : '';   // 自動挑到的不是做套裝的料：讓你自己換
      const mark = mkS ? `<div class="tsmk">${setMark(z, 28).replace(/<b class="tsown".*<\/b>/, '')}<span>會做成<b>${SET_D[z].n}</b>的套裝件，事務所的，借他穿${rr[6] > 0 ? '。做出遠古就不算套裝件' : ''}</span></div>` : '';
      const can = best || abyOk(sl, z, h), hi0 = rowHi(r0), hi1 = rowHi(rr), F = ab ? null : fgCmp(h);
      o += smStep(3, '要不要加好料') + `<div class="s3b${SM.fgFl && Date.now() - SM.fgFl < 1500 ? ' fgfl' : ''}"><button class="s3t${SM.on ? ' on' : ''}" data-sm="on" role="switch" aria-checked="${!!SM.on}" ${can ? '' : 'disabled'}><b>加好料</b><em></em></button>${can ? '' : '<small>倉庫沒有好料。精英怪、魔王會掉，其他怪也偶爾會掉</small>'}${use}${own}${cry}${mark}</div>`;
      o += (ab ? `<div class="s3o"><span>一定做出</span><b style="color:${ICOL[7].tx}">深淵</b></div>` : `<div class="s3o"><span>英雄以上</span>${add ? `<s>${smPc(hi0)} →</s><b class="cg">${smPc(hi1)}</b>` : `<b>${smPc(hi0)}</b>`}<span class="s3q" data-tipup="1"${TIPA('問號', '會做出什麼', `現在：${tip(rr)}。${add ? `沒加好料：${tip(r0)}。` : ''}${smithLv() ? `鐵匠鋪 Lv ${smithLv()} 已經算進去了。` : ''}${rr[6] > 0 ? `遠古每次沒做出來，下次多 ${ANC.up * 100}%，做出來再從頭算。` : ''}${canS && !mkS ? `加好料放${matName('e' + z)}，會做成${SET_D[z].n}的套裝件。` : ''}`)}>${IC('問號', 2)}</span></div>`)
        + `<div class="s3bar">${rr.map((v, i) => `<i style="width:${v * 100}%;background:${icBg(i)}"></i>`).join('')}</div>${!ab && rr[6] > 0 ? `<div class="smno">遠古 ${Math.round(rr[6] * 1000) / 10}%</div>` : ''}${F ? `<div class="smno" style="color:#c8372b">大概做出${ICOL[F.L[0][1]].n}・${fgTxt(F.m1)}，${F.weak ? '比身上那件還弱' : '跟身上那件差不多'}</div>` : ''}`; }
    const sm = g8Smith();
    o += lv + (SM.abq ? `<div class="fgak"><span class="prf">${sm ? pimg(sm) : IC('鐵匠', 3)}</span><div class="fgbub"><b>${esc(sm ? sm.name : '鐵匠')}</b>${G8_SAY.q}</div></div><div class="fgbt"><button class="smb fgg" data-sm="abno">先不要</button><button class="smb g8pu" data-sm="fgyes" ${poor ? 'disabled' : ''}>用掉它</button></div>`
      : `<button class="smb${ab ? ' g8pu' : ''}" data-sm="go" ${poor ? 'disabled' : ''}>${poor ? `錢不夠，要 ${gIC(fmt(tot))}` : `打造 ${gIC(fmt(tot))}`}</button>`) + (smOff() ? `<div class="smno">跟${esc(smName())}是朋友，工錢已經便宜 ${gIC(fmt(rcpOf(sl, z, 1).gold - R.gold))}</div>` : '') + buy; }
  smPop(o, '打造'); const mb = $('mBox'); if (SM.abq && mb) { const q = mb.querySelector('.fgbt'); if (q && q.scrollIntoView) q.scrollIntoView({ block:'nearest' }); } }
// v22.53：強化小卡分兩頁——「強化」只花金幣（跳階多放素材）、「貼卷軸」隨機一行詞條加上去
// §E1-5a：這件的哪幾行已經到上限（全身加起來）；給 add＝再貼一張會超過上限的那幾行
const capList = (h, sl, it, add) => { const raw = capRaw(h, sl, it); return [...new Set((it.x || []).filter(e => { const k = e[0] === 'spd' ? 'aspd' : e[0], hit = capHit(raw, k); return add ? !hit && CAP2[k] != null && raw[k] + add * scrMul(k) > CAP2[k] : hit; }).map(e => `${STAT_N[e[0]] || e[0]} ${CAP2[e[0] === 'spd' ? 'aspd' : e[0]]}%`))]; };
function smithUpPop(){ const h = H(), it = gearOf(h)[SM.fs]; if (!it) { toast('先穿上裝備，才能強化'); return; } const f = fgLv(h, SM.fs), um = SM.um === 'scr' || !smUpOn() ? 'scr' : 'up', X = it.x || []; if (it.wp && typeof washPick === 'function') { washPick(SM.fs); return; }   /* §E1-5b：洗鍊抽完還沒選 */
  const tabs = !smUpOn() ? '' : `<div class="tb1"><button class="${um === 'up' ? 'on' : ''}" data-sm="um:up">強化</button><button class="${um === 'scr' ? 'on' : ''}" data-sm="um:scr">貼卷軸</button></div>`;
  const head = `<div class="smh"><span>${gearImg(h, SM.fs, it, 44)}</span><div><b>${esc(itemName(h, it))}</b><small>${X.length ? X.map(([k, v]) => statTxt(k, v)).join('・') : '沒有詞條'}</small></div></div>`;
  if (um === 'up') { const need = forgeNeed(h, SM.fs), p = forgeP(h, SM.fs), jump = fgJump(f), head = `<div class="smh"><span>${gearImg(h, SM.fs, it, 44)}</span><div><b>${fgSlN(h, SM.fs)} +${f}</b><small>強化的是這一格，換裝備也留著</small></div></div>`;
    const no = f >= FORGE_MAX ? '強化到頂了' : forgeLack(need) ? '素材不夠' : S.gold < p ? '錢不夠' : '';
    smPop(`${tabs}${head}${f < FORGE_MAX ? `<div class="smup${jump ? ' jp' : ''}"><b>+${f} → +${f + 1}${jump ? '　跳階！' : ''}</b><span>${smMv(h, SM.fs, f)} → <i>${smMv1(h, SM.fs, f + 1)}</i></span><span>戰力 ${pwN(powerN(h), 1)} → <i>${pwN(smPw(h, SM.fs, it, f + 1), 1)}</i></span>${jump ? `<small>這一級要放素材，放了一定成功，多一顆星（第 ${(f + 1) / 5} 顆）${it.slot === 'w' ? '，再 ×1.02' : ''}</small>` : '<small>只花金幣，一定成功</small>'}</div>` : ''}
      ${need.length ? `<div class="smm">${need.map(x => smMat(x.k, x.n)).join('')}</div>` : ''}
      <button class="smb" data-sm="up" ${no ? 'disabled' : ''}>${no || `${jump ? '跳階' : '強化'} ${gIC(fmt(p))}`}</button><div class="smno">${f < FORGE_MAX && !jump ? `下一次跳階在 +${(Math.floor(f / 5) + 1) * 5}` : '&nbsp;'}</div>`, `強化・${fgSlN(h, SM.fs)}`); return; }
  // §E1-5a：五種卷軸。初階、中階沒有的可以直接買；高階、特階去商店用鑽石買；傳說只有魔王會掉
  const t = SM.scr, sl = SM.fs, k = 's' + t, M = S.mat || {}, left = scrLeft(it), top = X.length > 0 && !scrOpen(h, sl, it).length, has = (M[k] || 0) > 0, o5 = SH5[k], tot = has ? 0 : o5 && o5.p || 0, full = !has && !!tot && shLeft(k) < 1;
  const no = !X.length ? '普通裝備沒有詞條' : top ? '這件已經加到頂了' : left <= 0 ? '貼滿了' : has ? '' : t === 4 ? '打魔王才會掉' : t >= 2 ? (GEM.on() ? '' : '打魔王才會掉') : full ? s5T : S.gold < tot ? `還差 ${fmt(tot - S.gold)} 金` : '', go = !no && !has && t >= 2;
  const nx = M.xadd || 0, xk = X.length && !top && left <= 0 && (nx > 0 || sdHas('xadd')), xf = (it.sx || 0) >= SX_MAX, askT = SM.ask === 'sn' && !no && !go ? [`以後換掉這件，卷軸加的不會自己跟過去${sdHas('xmove') || M.xmove > 0 ? '，要用轉移石搬' : '，之後會有辦法搬'}。${it.set != null ? '' : '他離開的時候也會帶走。'}`, 'scok', '貼上去'] : SM.ask === 'xa' && xk && nx && !xf ? ['用 1 顆加格石，這件可以再多貼 1 次。以後換掉這件，多的次數要用轉移石才會一起搬走。', 'xaok', '用 1 顆'] : null; if (!askT) SM.ask = '';
  smPop(`${tabs}${head}${X.length ? `<div class="smm smsc sm5">${SCR_N.map((nm, i) => { const n = M['s' + i] || 0, o = SH5['s' + i]; return `<button class="${i === t ? 'on' : ''}" data-sm="scr:${i}">${matImgTag('s' + i, 32)}<b>${nm.slice(0, 2)}</b><small>${scrOdds(i)}</small><small>${n ? `有 ${n} 張` : o && o.p ? `${fmt(o.p)} 金` : '沒有'}</small></button>`; }).join('')}</div>
    <div class="smno">成功加 ${Math.round(SCR_V[t] * 100)}%，用掉 1 次・還能貼 ${left}／${scrSlots(it)} 次${scrTip(t)}</div>${(L => L.length ? `<div class="smno cr">${esc(h.name)}的${L.join('、')}已經到上限，貼了也不會加到那一行</div>` : '')(capList(h, sl, it))}${(L => L.length ? `<div class="smno">${L.join('、')}是上限，快到了，超過的不算</div>` : '')(capList(h, sl, it, scrPt(t)))}` : '<div class="smno">優良以上的裝備才有詞條，才能貼卷軸</div>'}
    ${askT ? `${smBub(askT[0])}<div class="fgbt"><button class="smb fgg" data-sm="scno">先不要</button><button class="smb" data-sm="${askT[1]}">${askT[2]}</button></div>`
      : `<button class="smb" data-sm="${go ? 'shop' : 'sc'}" ${no ? 'disabled' : ''}>${no || (go ? '沒有這種，去商店看看' : `貼${SCR_N[t]}${tot ? ` ${gIC(fmt(tot))}` : ''}`)}</button>${xk ? `<button class="smb" data-sm="xa" style="margin-top:8px" ${xf || !nx ? 'disabled' : ''}>${xf ? '這件不能再加了' : nx ? `用加格石，多貼 1 次（有 ${nx} 顆）` : '沒有加格石'}</button>` : ''}`}`, `${smUpOn() ? '強化' : '貼卷軸'}・${fgSlN(h, SM.fs)}`); }
let PRZ = { p:null, l:null };
function procOpts(t, top){ const L = []; for (let z = 0; z <= top; z++) { const k = t + z; if (t === 'l' && z === 6) continue; if (((S.mat || {})[procSrc(k)] || 0) >= 3) L.push(k); } return L; }
// v22.33（開發者 12/16「加工頁看起來很複雜」→ 草圖「可以」「做進遊戲」）：跟業務頁一樣一行小卡——老葛、裁縫店、工坊材料架三行；點了跳小卡：選哪一種 → 做幾個 → 送去做。12/28 起馬上做好，沒有「做中」那一格了
const PR_WHO = { p:['老葛・熔礦', '硬木、礦石 → 木材、金屬錠', '鐵匠'], l:['裁縫店・做皮布', '獸皮、樹皮 → 皮革、布料', '布衣'] };
const procAll = (t, top) => { const L = []; for (let z = 0; z <= top; z++) { if (t === 'l' && z === 6) continue; const k = t + z; if (((S.mat || {})[procSrc(k)] || 0) > 0) L.push(k); } return L; };
function procView(h){ const top = Math.min(6, topZ()), ks = []; for (let z = 0; z <= top; z++) { ks.push('p' + z); if (z < 6) ks.push('l' + z); }
  const on = ks.filter(k => haveOf(k) > 0), tot = on.reduce((a, k) => a + haveOf(k), 0), ch = typeof npc === 'function' && npc('chen');
  const row = t => { const n = procOpts(t, top).length, img = t === 'p' && ch ? `<span class="prf">${pimg(ch)}</span>` : IC(PR_WHO[t][2], 3);
    return `<button class="pb ns bzp${n ? '' : ' off'}" data-prc="${t}">${img}<span class="bzpn"><b>${t === 'p' ? byeNm(PR_WHO.p[0]) : PR_WHO.l[0]}</b><small>${n ? PR_WHO[t][1] : `倉庫沒有湊滿 3 個的${t === 'p' ? '硬木、礦石' : '皮布材料'}`}</small></span>${n ? `<span class="pb ns etag bzt bzf1">可做 ${n} 種</span>` : ''}<i><i class="arr"></i></i></button>`; };
  let o = row('p') + row('l') + `<button class="pb ns bzp${on.length ? '' : ' off'}" data-prc="shelf">${on.length ? matImgTag(on[0], 40) : IC('事務所', 3, 1)}<span class="bzpn"><b>工坊材料架</b><small>${on.length ? on.slice(0, 2).map(k => `${matName(k)} ${haveOf(k)}`).join('・') + (on.length > 2 ? '…' : '') : '架上還沒有東西'}</small></span>${on.length ? `<span class="pb ns etag bzt">${tot} 個</span>` : ''}<i><i class="arr"></i></i></button>`;
  return o; }
// 第二張小卡：選哪一種 → 做幾個 → 馬上做
function procCard(t){ const top = Math.min(6, topZ());
  if (t === 'shelf') { const ks = []; for (let z = 0; z <= top; z++) { ks.push('p' + z); if (z < 6) ks.push('l' + z); } const on = ks.filter(k => haveOf(k) > 0);
    openPop(on.length ? `<div class="crsh">${on.map(k => `<div>${matImgTag(k, 26)}<span>${matName(k)}</span><b>${haveOf(k)}</b></div>`).join('')}</div>` : '<div class="crno">架上還沒有東西</div>', '工坊材料架・打造時用', '事務所', true, 1); return; }
  const all = procAll(t, top), ok = procOpts(t, top); let k = PRZ[t]; if (!ok.includes(k)) k = PRZ[t] = ok[0] || null;
  const have = k ? (S.mat[procSrc(k)] || 0) : 0, mx = Math.floor(have / 3), n = Math.max(1, Math.min(PRZ[t + 'n'] || 1, mx || 1)), fee = k ? procFee(k) * n : 0, poor = S.gold < fee; PRZ[t + 'n'] = n;
  openPop(`<div class="f14 mu bzsec">${t === 'p' ? '熔哪一種' : '做哪一種'}・3 個換 1 個</div>
    ${all.length ? all.map(x => { const hv = S.mat[procSrc(x)] || 0, can = hv >= 3; return `<button class="sml bzac${x === k ? ' on' : ''}" data-prk="${x}" ${can ? '' : 'disabled'}><b>${matImgTag(procSrc(x), 26)}${matName(procSrc(x))} → ${matName(x)}<small>倉庫有 ${hv}・${can ? `最多做 ${Math.floor(hv / 3)} 個` : '還不夠 3 個'}</small></b><span>${can ? `每個 ${fmt(procFee(x))} 金` : ''}</span></button>`; }).join('') : `<div class="crno">倉庫沒有${t === 'p' ? '硬木、礦石' : '皮布材料'}</div>`}
    ${k ? `<div class="f14 mu bzsec">做幾個</div><div class="crcnt"><button class="pb ns" data-prn="-1" ${n <= 1 ? 'disabled' : ''}>－</button><b>${n}</b><button class="pb ns" data-prn="1" ${n >= mx ? 'disabled' : ''}>＋</button></div>
      <button class="smb" data-prgo="1" ${poor ? 'disabled' : ''}>${poor ? '錢不夠' : `馬上做 ${gIC(fmt(fee))}`}</button>` : ''}`, t === 'p' ? byeNm(PR_WHO.p[0]) : PR_WHO.l[0], PR_WHO[t][2], true, 1);
  const B = $('mBox');
  B.querySelectorAll('[data-prk]').forEach(b => b.onclick = e => { e.stopPropagation(); PRZ[t] = b.dataset.prk; PRZ[t + 'n'] = 1; procCard(t); });
  B.querySelectorAll('[data-prn]').forEach(b => b.onclick = e => { e.stopPropagation(); PRZ[t + 'n'] = Math.max(1, Math.min(mx, n + +b.dataset.prn)); procCard(t); });
  B.querySelectorAll('[data-prgo]').forEach(b => b.onclick = e => { e.stopPropagation(); if (k && procSend(k, Math.min(n, mx))) { closeMission(); renderAll(); } else procCard(t); }); }
function smithBtn(c){ const h = H(), [a, b, x] = c.split('_');
  if (a === 't') { SM.tab = b; if (b === 'scr') SM.um = 'scr'; } else if (a === 'z') { SM.z = +b; smReset(); } else if (a === 's') { SM.sl = b; smReset(); smithMakePop(); return; } else if (a === 'f') { SM.fs = b; SM.ask = ''; smithUpPop(); return; }
  renderAll(); }
function procBtn(c){ const [a, t] = c.split('_'); if (['p', 'l', 'shelf'].includes(t)) procCard(t); }   // v22.33：舊按鈕代號都改成打開小卡
// ---------- 精英怪、魔王直接掉一件那區、顏色比較好的（鐵匠討論 4） ----------
function dropGear(h, z, boss, src, slot){ const c = wpick(boss === 2 ? [0, 0, 0, .65, .35] : boss ? [0, 0, .5, .4, .1] : [0, .5, .35, .13, .02]),   /* v20.60：boss＝2 保底紫色（流星之夜） */ sls = CRAFT_SLOTS.filter(s => s !== 'sub' || subOf(h)), it = mkItem(h, slot || pick(sls), clamp(z, 0, 6), c);   // v20.59：slot＝指定哪一格（隱藏事件的禮物用）
  if (!setDun(clamp(z, 0, 6)) /* §F3-洞：有副本的區，精英怪不再掉套裝 */ && !boss && !slot && !src && typeof isSetSl === 'function' && isSetSl(it.slot) && chance(.3)) { it.set = clamp(z, 0, 6); setBoxAdd(it); }   // v22.04（套-2）：精英怪（沒寫來源的那種）掉的防具三成是套裝件；先放進套裝櫃，關掉小窗、離線都不會不見
  if (it.set != null && offline) return;
  if (offline) { S.gearBox = (S.gearBox || []).concat([it]); return; }
  if (it.set == null) { it.okG = S.gen;   /* 等級還不夠也讓他穿：剛掉的那張卡本來就能直接換上，晚點打開也一樣（換了勇者不算） */ S.gearBox = (S.gearBox || []).concat([it]); if (gearPg()) S.gearBoxT = (S.gearBoxT || 0) + 1; }   // 第三版試玩：一掉下來就先收好，卡片按 ✕、按到旁邊、跳卡以前關掉遊戲，東西都還在
  elLate(() => ev('good', '掉寶', slot ? `${src}：拿到一件${ICOL[c].n}的${itemName(h, it)}` : `打倒${src || (boss ? '魔王' : '精英怪')}，掉了一件${ICOL[c].n}的${it.set != null ? SET_D[it.set].n + '・' : ''}${itemName(h, it)}`)); setTimeout(() => { const o = { title:`${ICOL[c].n}・${it.set != null ? SET_D[it.set].n + '・' : ''}${itemName(h, it)}`, head:'掉了一件裝備', fresh:1, [it.set != null ? 'box' : 'gbx']:1 }, has = () => H() === h && ((it.set != null ? S.setBox : S.gearBox) || []).includes(it); if (!has()) return; if (!(S.q || DR || LFE || gateFight() || document.querySelector('#mission.on, #evp.on, #thea') || BUB.cur)) return showLoot(h, it, o);
    popCalm(() => afterTalk(() => { if (has()) showLoot(h, it, o); })); }, 600); }   // 正在演隱藏事件、正在問你：先收著，看完再問要不要換上（中途關掉遊戲，待辦「你不在時掉的裝備」還找得到）
// §E3-6 v23.09：離線時掉的裝備先放 S.gearBox（12/11 以前離線會打怪，那時存進去就沒有地方拿）。放在「勇者 › 裝備」最下面，點一件看新舊比較，換上或回收；不自己跳卡
function gearBoxPanel(h){ const B = S.gearBox || []; if (!B.length) return '';
  return `<div class="pb ofc gbxp"><div class="ofr"><b class="f16">還沒換上的裝備</b><span class="rsp"></span><span class="f14 mu">${B.length} 件</span></div>
    <div class="tsbx">${B.map((it, i) => { const no = gearBoxNo(h, it); return `<button class="pb ns" data-b="gbx_${i}" ${gBox(it)}>${gearImg(h, it.slot, it, 40)}<span><b class="f14">${esc(itemName(h, it))}</b><small class="${no ? 'cr' : 'mu'}">${ICOL[it.c].n}${no ? '・' + no : ''}</small></span></button>`; }).join('')}</div></div>`; }
const gearBoxNo = (h, it) => it.slot === 'sub' && !subOf(h) ? '他用不到' : it.okG !== S.gen && h.lv < ZLV[it.z] ? `要 ${ZLV[it.z]} 級` : '';   // 現在不能穿的：只給回收，或關掉先放著
function gearBoxOpen(i){ const h = H(), it = (S.gearBox || [])[i]; if (!it) return;
  const no = gearBoxNo(h, it); showLoot(h, it, { title:`${ICOL[it.c].n}・${itemName(h, it)}${no ? '・' + no : ''}`, head:'還沒換上的', gbx:1 });
  if (no) ['lootEq', 'lootEqGo'].forEach(k => { const b = $(k); if (b) b.remove(); }), $('lootRc').innerHTML = `回收<div class="f14">+${gIC(fmt(recycleP(it)))}・先不賣就按叉叉</div>`; }
// 有東西沒拿時，訊息列說一次放在哪（不跳卡）；又多掉了再說一次
setInterval(() => { try { if (!S || offline || !H() || S.paused || !S.gearBox) return; const n = S.gearBox.length; if ((S.gearBoxT || 0) > n) S.gearBoxT = n; if (!n || S.gearBoxT >= n) return; const k = typeof mbFind === 'function' && mbFind('hero', 'gear'); if (k && typeof featOn === 'function' && !featOn(k)) return;
  S.gearBoxT = n; sysSee(`有 ${n} 件裝備還沒換上，放在「勇者 › 裝備」`); } catch (e) { console.error(e); } }, 3000);
// ---------- 勇者月底自己做（製-5）：自己的錢、倉庫和材料架的東西；不放加成；挑身上最差那格；動態寫一句 ----------
function heroCraft(h){ if (offline && !S) return; const sm = typeof npc === 'function' ? npc('chen') : null; if (sm && !sm.alive) return; const g = gearOf(h);
  let best = null; for (let z = Math.min(6, topZ()); z >= 0 && !best; z--) { if (h.lv < ZLV[z]) continue; CRAFT_SLOTS.filter(s => s !== 'sub' || subOf(h)).forEach(sl => { const cur = g[sl]; if (best || (cur && cur.z >= z) || (cur && cur.set != null) || gearKeep(h, sl, z)) return;   /* v22.04：套裝件是事務所借的，他自己不會換掉 */ const R = rcpOf(sl, z); if (R.list.every(x => haveOf(x.k) >= x.n) && h.wallet >= R.gold * 1.5) best = [sl, z, R]; }); }
  if (!best) return; const [sl, z, R] = best; R.list.forEach(x => { if (x.k[0] === 'p' || x.k[0] === 'l') shelf()[x.k] -= x.n; else matTake(x.k, x.n); }); h.wallet -= R.gold;
  const c = wpick(smLvRow(RAR.none)), it = mkItem(h, sl, z, c), es = sl === 'acc' ? slotFor(h, it) : sl; equipItem(h, it, es);   /* v22.53：鐵匠鋪等級也算 */
  ev('good', '打造', `${h.name}在鐵匠鋪做了一件（${ICOL[c].n}）的${itemName(h, it)}`); }
