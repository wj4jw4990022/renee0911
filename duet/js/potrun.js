// §D3 §K2-8　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · potrun.js：藥水剩幾瓶一眼看得到＋緊急送藥
//   開發者 12/15「這樣不順暢，我要看藥水剩多少，才知道勇者還能撐多久，要不要緊急送藥給他」→ 草圖 `藥水剩量/草圖_藥水剩幾瓶和緊急送藥.png` 選甲（放在右下他的狀態列）
//   ①右下狀態列最前面：藥水瓶＋血量藥水大中小加起來幾瓶；剩 2 瓶以下紅底、瓶子一閃一閃；跑腿的在路上時旁邊多一個小黃點
//   ②點狀態列：「藥水・他身上」小卡＝血量、三種藥水各幾瓶（大中小分開寫）、照這區的怪大概還能打幾隻、金色「緊急送藥」
//   ③緊急送藥：選幾瓶（櫃子有的先拿，沒有才照商店價買）＋跑腿費；近的地方跑腿的從村口跑過去（照距離算時間），
//     礦坑以後的遠地驛站送到據點、晚上拿到（最後一段從那區入口走過去）；一天一次；他在村子裡就自己去櫃子拿
//   ④野外演出來：跑腿的背紅色藥箱跑過去 → 站在他旁邊遞藥、頭上「藥送來了！」、他頭上「＋3」 → 他說謝謝，跑腿的往回走淡出
'use strict';
const PR_FEE = { near:15, far:20 }, PR_LOW = 2;
const PR_P = { seed:'potrun-boy', name:'', sex:'m', age:14, _cloth:'#4a7fc1' };   // 跑腿的（驛站的小弟）
let PRSEL = null, PRV = null, PR_EST = null, PR_SIDE = 0;   // PR_SIDE：跑腿的最後站在他哪一邊（站在他背後、不跟怪物疊）
const prBad = h => !h || ['bed', 'gone', 'private', 'visit', 'dying', 'dead', 'left', 'retired'].includes(h.act);
const prAway = h => !!h && heroMap(h) !== 'vil';   // 他人在外面（野外、據點、營地）
const prMode = h => typeof supFar === 'function' && supFar(h) ? 'far' : 'near';
const prZ = h => h.act === 'hunt' && h.zone >= 0 ? h.zone : h.act === 'camp' && h.campZ >= 0 ? h.campZ : h.act === 'mission' && h.mission && !h.mission.ug ? h.mission.z : -1;
const prMpOn = h => !!h && !isRage(h);   // §D3 v22.84（開發者 12/19「每個職業都要」）：每個職業的藥水格都顯示魔力藥水；§D2-本（方絢 12/31）：劍士不用魔力，藍瓶換成怒氣
// ---------- ① 狀態列的藥水格 ----------
function prChip(){ const h = H(), w = $('actw'); if (!h || !w || typeof matImgTag !== 'function') return; let c = $('potChip');
  if (!c) { c = document.createElement('span'); c.id = 'potChip'; w.insertBefore(c, w.firstChild); w.style.cursor = 'pointer'; w.onclick = e => { e.stopPropagation(); if (S.needPick) return; if (typeof t1On === 'function' && t1On()) { { const h = H(); toast(`身上的藥水：紅 ${potTot(h)} 瓶、藍 ${typeof potAll === 'function' ? potAll(h, 'm') : (h.mpPots || 0)} 瓶`); }   /* §K0 v23.09（試跑 12/22：他說「這格是我身上的藥水」，點了卻跳送藥的字；方絢「可以」）：第一個月點這格看身上還有幾瓶 */ return; }   /* v23.06（第一階段檢查 D，方絢選「收起來，第 2 個月再開」）：新手第一個月點藥水格不打開緊急送藥 */ prCard(); }; }
  c.style.display = S.needPick ? 'none' : '';   // v23.04（方絢 12/21，Duet v23.03 第 2、3 局：還沒簽勇者就寫「小霓身上的藥水」）：簽下他之前不放藥水格
  if (S.needPick) return;
  const n = potTot(h), mo = prMpOn(h), mn = mo ? potAll(h, 'm') : 0, low = n <= PR_LOW, k = `${n}|${low}|${!!S.potRun}|${h.name}|${mo ? mn : 'r' + Math.round((h.sb && h.sb.rage || 0) / 10)}`;   /* §D3 v22.84（Duet 五局第 2 局：法師的魔力藥水看不到）：格子裡多一個藍瓶和數字（每個職業） */   /* v22.52（法師試跑：選完勇者還寫「阿席身上的血量藥水」）：換人也要重寫 */
  if (c.dataset.k !== k) { c.dataset.k = k; c.className = 'pchip' + (low ? ' low' : ''); c.innerHTML = `${matImgTag('pot_h0', 14)}<b>${n}</b>${mo ? `${matImgTag('pot_m0', 14)}<b class="${mn <= 0 ? 'mlow' : 'mp'}">${mn}</b>` : `<img class="skrg" src="${skIconUrl('怒氣')}" alt="怒氣"><b class="rg">${Math.round((h.sb && h.sb.rage || 0) / 10) * 10}</b>`}${S.potRun ? '<i class="prrun"></i>' : ''}`; c.title = `${h.name}身上的藥水`; }
  const d = w.querySelector('.hdot'); if (d) d.style.display = 'none'; }
// §D2-本（方絢 12/31 草圖⑤「可以」）：狀態列上面一排招式小圖示，暗的部分轉完才能再放；一直都有的能力（怒氣、鷹眼…）不會變暗。在外面打怪、做委託時才出現
const SKU = {}, skIconUrl = n => SKU[n] || (SKU[n] = SKF.icon(n).toDataURL());
let SKCV = null;
function skChip(){ const h = S && H(), w = $('actw'); if (!w) return; const L = h && h.job && h.br && SKILL[h.br] && !S.needPick && ['hunt', 'mission'].includes(h.act) && heroMap(h) !== 'vil' ? SKILL[h.br].slice(0, h.job).map(x => x[0]) : [];
  if (!SKCV) { SKCV = document.createElement('canvas'); SKCV.id = 'skChip'; SKCV.title = '招式：暗的轉完才能再放'; w.appendChild(SKCV); SKCV.onclick = e => { e.stopPropagation(); if (!SKCV._L || S.needPick || typeof jcChip !== 'function') return; const r = SKCV.getBoundingClientRect(), n = SKCV._L.length, i = clamp(Math.floor((e.clientX - r.left) / r.width * n), 0, n - 1); jcChip(SKCV._L[i]); };   /* §D2-看-點（方絢 1/1）：整排都可以點，點到哪格跳哪一招的說明；不往上傳（狀態列自己點了是開藥水卡） */ } SKCV._L = L; w.classList.toggle('sk', L.length > 0);   /* §K2-8-1-疊：這排有顯示時，加成那排往上讓一排（css） */ if (!L.length) { SKCV.style.display = 'none'; return; }
  const Z = 2, C = 22, W = L.length * (C + 3) - 3; if (SKCV.width !== W * Z) { SKCV.width = W * Z; SKCV.height = C * Z; SKCV.style.width = W + 'px'; SKCV.style.height = C + 'px'; } SKCV.style.display = '';
  const g = SKCV.getContext('2d'), K = sbOf(h); g.setTransform(Z, 0, 0, Z, 0, 0); g.imageSmoothingEnabled = false; g.clearRect(0, 0, W, C);
  L.forEach((n, i) => { const x = i * (C + 3), q = SB[n], mo = n === '神聖守護' ? h.grdMo === S.day : n === '復活' ? h.revMo === S.day : false, k = mo ? 1 : q.cd ? clamp((K.cd[n] || 0) / q.cd, 0, 1) : q.rg ? clamp(1 - (K.rage || 0) / q.rg, 0, 1) : 0, ic = SKF.icon(n);
    g.fillStyle = '#3f2631'; g.fillRect(x, 0, C, C); g.fillStyle = SKF.D[n] ? SKF.D[n].col : '#8a7a86'; g.fillRect(x + 2, 2, C - 4, C - 4); g.drawImage(ic, x + Math.round((C - ic.width) / 2), Math.round((C - ic.height) / 2));
    if (k > 0) { g.save(); g.beginPath(); g.rect(x + 2, 2, C - 4, C - 4); g.clip(); g.fillStyle = 'rgba(30,16,28,.72)'; g.beginPath(); g.moveTo(x + C / 2, C / 2); g.arc(x + C / 2, C / 2, C, -Math.PI / 2 + (1 - k) * Math.PI * 2, Math.PI * 1.5); g.closePath(); g.fill(); g.restore(); } }); }
setInterval(() => { try { if (typeof S !== 'undefined' && S && !document.hidden) skChip(); } catch (e) {} }, 150);
{ const r0 = renderTop; renderTop = function(){ r0(); try { prChip(); } catch (e) { console.error(e); } }; }
// ---------- ② 他身上 ----------
function prEst(h){ const z = prZ(h); if (z == null || z < 0 || !MON2[z] || typeof fightSim !== 'function') return null;   // 照這區的怪試打幾次（不會真的用掉一個月一次的技能）
  const k = [z, Math.round((h.hp || 0) * 20), potBag(h).join('/'), h.mpPots || 0, h.lv, S.day].join(); if (PR_EST && PR_EST.k === k) return PR_EST.v;
  let t = 0; const N = 5; FS_DRY = {};
  try { for (let i = 0; i < N; i++) { const F = Array.from({ length:40 }, () => zRand(z)); const r = fightSim(h, hStats(h), F, 40, h.hp || 1, potTot(h), rtLine(h, {}), { mpots:h.mpPots || 0 }); t += r.kills || 0; } }
  catch (e) { console.error(e); return null; } finally { FS_DRY = 0; }
  PR_EST = { k, v:Math.round(t / N) }; return PR_EST.v; }
function prState(h){ const r = S.potRun;
  if (r) return { off:1, t:`跑腿的在路上，預計 ${clock24(6 + (r.at - dk()) * 24)} 到` };
  if (prBad(h)) return { off:1, t:'他現在收不到藥' };
  if (!prAway(h)) return { off:1, t:'他在村子裡，會自己去櫃子拿' };   // 玩家不能直接給他（方絢 12/27）
  if (S.potRunDay === dk()) return { off:1, t:'今天送過了，明天才能再送' };
  const m = prMode(h); return { mode:m, t:m === 'far' ? `驛站送到據點，${hourOf() >= 15 ? '明天' : '今天'}晚上拿到` : `約 ${prHrTxt(prHr(h))} 送到` }; }
const prHr = h => Math.max(0, Math.abs((h.x || GX) - GX) - wideCut(GX, h.x || GX) /* §A2-寬 */) / (UPH.walk * WILD_K * 1.6) + .15;   // 跑腿的用跑的，比勇者走路快六成（12/21 勇者走路 50，跟著乘 WILD_K）
const prHrTxt = hr => hr < .75 ? '半小時' : `${Math.max(1, Math.round(hr * 2) / 2)} 小時`;
// 正在打魔王、守門：不能用小怪算「還能打幾隻」，改說血剩多少會撤退（跟 combat.js 真的用的撤退線同一條）
function prBig(h){ const o = h.act === 'mission' && h.mission; if (o && (o.boss || o.boss2 || o.rv)) return [o.boss2 ? BOSS2.n : BOSS.n, typeof withPerson === 'function' && withPerson(o) ? 0 : rtLine(h, { boss:1, mine:1, big:1 })];
  return h.act === 'hunt' && h.target && h.target.gate ? [`${ZONES[h.target.z].n}的守門`, Math.min(.95, rtLine(h) + (h.carefulNext ? .1 : 0))] : null; }
function prCard(){ const h = H(); if (!h) return; const hp = Math.round(clamp(h.hp || 0, 0, 1) * 100), st = prState(h);
  const rows = PT.map(([k, n, ...F]) => { const a = F.map(f => h[f] || 0), t = a[0] + a[1] + a[2]; if (k === 'm' && (!h.mpMax || isRage(h)) && !t) return '';
    const sz = a.map((x, i) => x ? `${PSZ[i]} ${x}` : '').filter(Boolean).join('・');
    return `<div class="ptr"><span class="pti">${matImgTag(potKey(k, 0), 32)}</span><span class="ptm">${n}藥水<small>${sz || '沒有了'}</small></span><b class="prn${k === 'h' && t <= PR_LOW || k === 'm' && t <= 0 ? ' low' : ''}">${t} 瓶</b></div>`; }).join('');
  const bt = prAway(h) ? prBig(h) : null, est = prAway(h) && !bt ? prEst(h) : null;
  const mp0 = !isRage(h) && potAll(h, 'm') <= 0;   // §D3 v22.84（Duet 第 2 局：魔力藥水 0 瓶還寫「藥水還夠」）
  const et = bt ? `<div class="prest">${mp0 && h.mpMax ? '魔力藥水沒了，魔力用完就放不出技能。' : ''}這次打的是${bt[0]}，${bt[1] ? `血量剩到<b>約 ${Math.round(bt[1] * 100)}%</b>，他就會先撤退` : '有人跟著，他不會自己撤退'}</div>` : est == null ? '' : `<div class="prest">${mp0 && est > 0 ? `魔力藥水沒了，魔力用完就放不出技能。` : ''}${est >= 30 ? (mp0 ? '血量藥水還夠，照這區的怪能打很久' : '藥水還夠，照這區的怪能打很久') : est <= 0 ? '再打下去很危險，<b>現在就該撤退</b>' : `照這區的怪，大概還能打<b> 約 ${est} 隻</b>；藥水用完會提早撤退回村`}</div>`;
  openPop(`<div class="prhp"><span>血量 ${hp}%</span><i><b style="width:${hp}%;background:${hp > 50 ? '#6fcf97' : hp > 25 ? '#ffb347' : '#ff7b7b'}"></b></i></div>${rows}${et}
    <button class="pb au mgo" id="prGo" ${st.off ? 'disabled' : ''}><span class="prgt"><b>緊急送藥 ›</b><small>${esc(st.t)}</small></span></button>`, `藥水・${h.name}身上`, '時間', false, true);
  $('prGo').onclick = () => prSendPop(); }
// ---------- ③ 選幾瓶、送出去 ----------
function prCost(h, sel){ let buy = 0, n = 0; for (const [k] of PT) { const want = sel[k] || 0, bx = [0, 1, 2].reduce((a, i) => a + (potBox()[potKey(k, i)] || 0), 0); n += want; buy += Math.max(0, want - bx) * shopPotP(k); } return { n, buy, fee:PR_FEE[prMode(h)], tot:buy + PR_FEE[prMode(h)] }; }
function prSendPop(pre){ const h = H(), st = prState(h); if (st.off) { toast(st.t); return; }
  if (!PRSEL || PRSEL.gen !== S.gen || PRSEL.day !== dk() || pre) { PRSEL = { gen:S.gen, day:dk(), h:Math.max(0, Math.min(3, POT_MAX - potAll(h, 'h'))), s:0, m:isRage(h) ? 0 : Math.max(0, Math.min(2, POT_MAX - potAll(h, 'm'))) };   /* §D3 v22.84（Duet 第 2 局：送藥預設魔力 0 瓶；開發者 12/19「預設每個職業都一樣」）：預設也送 2 瓶魔力藥水 */ if (pre) PRSEL[pre] = Math.max(1, Math.min(POT_MAX - potAll(h, pre), PRSEL[pre])); }
  const C = prCost(h, PRSEL), far = st.mode === 'far', Z = ZONES[prZ(h)];
  const rows = PT.map(([k, n]) => { const bx = [0, 1, 2].reduce((a, i) => a + (potBox()[potKey(k, i)] || 0), 0), mx = POT_MAX - potAll(h, k); if (k === 'm' && (isRage(h) || !h.mpMax && !bx)) return '';
    return `<div class="ptr"><span class="pti">${matImgTag(potKey(k, 0), 32)}</span><span class="ptm">${n}藥水<small>櫃子 ${bx}${(PRSEL[k] || 0) > bx ? `・不夠的買 ${shopPotP(k)} 金` : ''}${mx <= 0 ? '・他帶滿了' : ''}</small></span><span class="mkp prk"><button class="pb" data-pk="${k}" data-d="-1" ${(PRSEL[k] || 0) <= 0 ? 'disabled' : ''}>－</button><b>${PRSEL[k] || 0}</b><button class="pb" data-pk="${k}" data-d="1" ${(PRSEL[k] || 0) >= mx ? 'disabled' : ''}>＋</button></span></div>`; }).join('');
  const where = far ? `驛站送到${typeof OUTPOST_N !== 'undefined' && OUTPOST_N[prZ(h)] ? OUTPOST_N[prZ(h)] : '據點'}，${hourOf() >= 15 ? '明天' : '今天'}晚上拿到` : `約 ${prHrTxt(prHr(h))} 到${Z ? Z.n : ''}`;
  const no = !C.n ? '選要送幾瓶' : S.gold < C.tot ? '事務所的錢不夠' : '';
  openPop(`${rows}<div class="prsum">藥水 ${fmt(C.buy)} 金＋${far ? '驛站' : '跑腿'} ${C.fee} 金＝<b>${fmt(C.tot)} 金</b>・${where}</div>
    <button class="pb au mgo" id="prSend" ${no ? 'disabled' : ''}><b>${no || '送出去'}</b></button>`, `送藥・送給${h.name}`, '時間', false, true);
  $('mBox').querySelectorAll('[data-pk]').forEach(b => b.onclick = () => { const k = b.dataset.pk; PRSEL[k] = clamp((PRSEL[k] || 0) + +b.dataset.d, 0, POT_MAX - potAll(H(), k)); prSendPop(); });
  $('prSend').onclick = () => prGo(); }
function prGo(){ const h = H(), st = prState(h); if (st.off) { toast(st.t); return; } const C = prCost(h, PRSEL); if (!C.n || S.gold < C.tot) return;
  const p = {}; for (const [k, , ...F] of PT) { let want = PRSEL[k] || 0; for (const i of [2, 1, 0]) { const bk = potKey(k, i), u = Math.min(want, potBox()[bk] || 0); if (u) { potBox()[bk] -= u; p[F[i]] = (p[F[i]] || 0) + u; want -= u; } } if (want) p[F[0]] = (p[F[0]] || 0) + want; }
  S.gold -= C.tot; finAdd('shop', -(C.tot - C.fee)); finAdd('svc', -C.fee, '送藥跑腿'); const far = st.mode === 'far', now = bzNow(), z = prZ(h);
  const at = far ? dk() + (hourOf() >= 15 ? 1 : 0) + 12 / 24 : now + prHr(h) / 24;   // 遠地：晚上 6 點送到據點（跟送補給一樣）
  S.potRun = { st:now, at, far:far ? 1 : 0, z, p, fee:C.fee }; S.potRunDay = dk(); PRSEL = null;
  addMsg('me', far ? '我請驛站把藥水送去據點了，晚上記得拿' : potTot(h) <= PR_LOW ? '藥水快沒了吧？我叫跑腿的送過去了，等一下就到' : '我叫跑腿的送藥水過去，等一下就到');   /* v22.84（Duet 五局第 2 局：身上還有 6 瓶也說「快沒了吧」） */
  ev('good', '緊急送藥', `${far ? '驛站' : '跑腿的'}帶著 ${prDesc(p)} 出發了（${fmt(C.tot)} 金）`); toast(far ? '驛站馬車出發了，晚上送到' : '跑腿的出發了'); closeMission(); renderAll(); }
// 早上他問「可以先買一瓶嗎」，你答應時他已經出門了（life.js）：跑腿的送這一瓶過去，不另外收跑腿費、不算今天的緊急送藥
function prOne(h){ const r = S.potRun; if (r) { r.p.pots = (r.p.pots || 0) + 1; return; } const now = bzNow(); S.potRun = { st:now, at:now + prHr(h) / 24, far:0, z:prZ(h), p:{ pots:1 }, fee:0 }; }
const prDesc = p => PT.map(([k, n, ...F]) => { const t = F.reduce((a, f) => a + (p[f] || 0), 0); return t ? `${t} 瓶${n}藥水` : ''; }).filter(Boolean).join('、') || '藥水';
// ---------- 送到 ----------
function prTick(){ const r = S && S.potRun; if (!r) return; const h = H(); if (!h || bzNow() < r.at) return; S.potRun = null;
  if (prBad(h)) { for (const [k, , ...F] of PT) F.forEach((f, i) => { if (r.p[f]) potBox()[potKey(k, i)] = (potBox()[potKey(k, i)] || 0) + r.p[f]; }); S.gold += r.fee; finAdd('svc', r.fee);   // 去不成：藥水放回櫃子、跑腿費退回來
    ev('', '緊急送藥', `藥送到時${h.name}不在，藥水放回事務所的櫃子，${r.far ? '驛站' : '跑腿'}費退回來了`); return; }
  let n = 0; for (const [k, , ...F] of PT) F.forEach((f, i) => { const u = r.p[f] || 0; if (!u) return; const room = Math.max(0, POT_MAX - potAll(h, k)), g = Math.min(u, room); h[f] = (h[f] || 0) + g; n += g; if (u > g) potBox()[potKey(k, i)] = (potBox()[potKey(k, i)] || 0) + u - g; });
  if (h.mission && ['pots', 'potM', 'potL'].some(f => r.p[f])) h.mission.potIn = 1;   // §C2-輸：這件委託期間真的送到過血量藥水
  adj('trust', 1); ev('good', '緊急送藥', `${r.far ? '驛站' : '跑腿的'}把${prDesc(r.p)}交給${h.name}了`);
  if (offline) return;
  if (prAway(h)) PRV = { t:performance.now(), n, from:r.far ? 1 : 0 };   // 野外演遞藥
  setTimeout(() => { if (offline || H() !== h) return; TALKN++; try { say(pickS((h.hp || 0) >= .8 ? ['謝啦，備著總是安心', '收到了，我會留著用'] : ['謝啦，剛好快沒了', '是你叫人送來的吧？救了我一命', '藥水來得正好……再撐一下']));   /* v22.84（Duet 五局第 2 局：滿血也說「救了我一命」） */ } finally { TALKN--; } }, prAway(h) ? 2900 : 0);   // 等跑腿的遞完、頭上「藥水＋N」飄完才道謝，泡泡不疊在一起
  renderAll(); }
{ const o0 = officeTick; officeTick = function(){ o0(); try { prTick(); } catch (e) { console.error(e); } }; }
// ---------- ④ 野外畫跑腿的 ----------
function prBox(x, y, left){ const d = left ? 1 : -1, X = x + d * 3 - 4; ctx.fillStyle = '#3f2631'; ctx.fillRect(X, y - 14, 8, 8); ctx.fillStyle = '#d8473a'; ctx.fillRect(X + 1, y - 13, 6, 6); ctx.fillStyle = '#fff'; ctx.fillRect(X + 3, y - 12, 2, 4); ctx.fillRect(X + 2, y - 11, 4, 2); }   // 紅色藥箱（白十字）
function prBub(t, x, y){ ctx.font = fz(8) + 'px Cubic11, sans-serif'; const w = ctx.measureText(t).width + 6, hh = 10; ctx.fillStyle = '#3f2631'; ctx.fillRect(x - w / 2 - 1, y - hh - 1, w + 2, hh + 2); ctx.fillStyle = '#fff'; ctx.fillRect(x - w / 2, y - hh, w, hh); ctx.fillRect(x - 1, y, 3, 2); ctx.fillStyle = '#3f2631'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t, x, y - hh / 2 + .5); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; }
// 站哪一邊：他背後、離同一層最近的怪遠的那一邊（不跟怪物疊在一起）
function prSideOf(h, fb){ if (typeof mons === 'undefined' || !mons) return fb; let L = 999, R = 999; for (const m of mons) { if (m.z !== h.zone || Math.abs(m.y - h.y) > 12) continue; const d = m.x - h.x; if (d < 0) L = Math.min(L, -d); else R = Math.min(R, d); } return L === R ? fb : L > R ? -1 : 1; }
function prDraw(now, view){ if (offline || view === 'vil') return; const h = H(); if (!h || !prAway(h) || h.x == null) return; const r = S.potRun;
  let x, y, left = false, mv = true, a = 1, carry = true, give = 0, side = 1;
  if (r) { const span = r.far ? 1 / 24 : Math.max(.01, r.at - r.st), p = (bzNow() - (r.at - span)) / span; if (p < 0) return;
    const sx = r.far && ZONES[r.z] && ZONES[r.z].rect0 ? ZONES[r.z].rect0[0] + 10 : GX + 20; side = prSideOf(h, sx > h.x ? 1 : -1); if (p > .85 && PR_SIDE) side = PR_SIDE; else PR_SIDE = side;   /* 快到了就不再換邊 */ const tx = h.x + side * 17, q = clamp(p, 0, 1);
    x = sx + (tx - sx) * q; y = h.y; /* 跟他走同一層，不斜著走（bug 檢查表） */ a = clamp(p * 8, 0, 1); left = tx < sx; }
  else if (PRV) { const e = now - PRV.t; if (e > 7400) { PRV = null; return; } side = PRV.side || (PRV.side = PR_SIDE || (h.x - GX > 30 ? -1 : 1));   /* 接著跑過來那一邊站，不會跳位置 */   /* 站在他背後那一邊，不跟怪物疊在一起 */
    if (e < 3200) { x = h.x + side * 17; y = h.y; mv = false; left = side > 0; give = e; } else { const q = (e - 3200) / 4200; x = h.x + side * (17 + q * 110); y = h.y; left = side < 0; a = 1 - q; carry = false; } }
  else return;
  const hw = 180 / cam.z; if (x < cam.x - hw - 30 || x > cam.x + hw + 30) return; x = Math.round(x); y = Math.round(y);
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(x, y + 1, 6, 2.2, 0, 0, 7); ctx.fill();
  const hop = mv && G_MUL > 0 ? Math.abs(Math.sin(now / 90)) * 1.5 : 0;
  if (carry && !give) prBox(x, y - hop, !left);   // 背在背上
  drawSprite(ctx, PR_P, x, Math.round(y - hop), false, now, { moving:mv && G_MUL > 0, left, noEmo:true });
  if (give) { const d = left ? -1 : 1, k = clamp(give / 500, 0, 1); prBox(x + d * (4 + 3 * k), y - 2, left);   // 雙手遞過去
    if (give < 1700) prBub('藥送來了！', x + side * 30, y - 8); /* 泡泡往外偏，不壓在他頭上 */
    if (give > 1500) { const t = (give - 1500) / 1500, Y = h.y - 12 - t * 8; /* 從他身上往上飄，不跟頭上的泡泡疊 */ ctx.globalAlpha = a * clamp(1.6 - t * 1.6, 0, 1); ctx.font = 'bold ' + fz(9) + 'px Cubic11, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 2.5; ctx.strokeStyle = '#3f2631'; ctx.strokeText(`藥水＋${PRV.n}`, h.x, Y); ctx.fillStyle = '#7bea8a'; ctx.fillText(`藥水＋${PRV.n}`, h.x, Y); ctx.textAlign = 'left'; } }
  ctx.restore(); }
{ const t0 = drawThings; drawThings = function(now, view){ t0(now, view); try { prDraw(now, view); } catch (e) { if (!scnErr++) console.error(e); } }; }
