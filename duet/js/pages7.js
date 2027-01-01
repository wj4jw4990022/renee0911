// §K4-1 §K4-2 §F3　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · pages7.js：v19.8 勇者 5 頁、案子的委託和排程（K4-1b 第三版、K4-1c、K4-1d 甲、K4-1e 甲、K4-2a 甲、K4-2b 甲）
'use strict';
const sq10 = (v, c) => `<span class="sq10">${Array.from({ length:10 }, (_, i) => `<i class="${i < Math.round(v / 10) ? 'on' : ''}" style="${i < Math.round(v / 10) ? `background:${c}` : ''}"></i>`).join('')}</span>`;
// ---------- 勇者 → 檔案：一個畫面放完，細節點了跳小卡；框裡的字置中 ----------
const hfNight = h => hasP(h, 'night') ? `<br>${esc(h.name)}是夜貓子：晚上 6 點後攻擊比較強，早上 6～8 點比較弱。這裡寫的是平常的` : '';
// v21.02（I2-互 ④）：檔案「他跟你說過的事」——聊心事第 2～5 層聊到的，一條一條記；還沒聊到寫「？」
const hlKnown = h => { const F = h.heartF || {}; return ['recent', 'worry', 'care', 'goal'].filter(k => F[k]).length + ((F.pastL || []).length ? 1 : 0); };
function statsPop(h){ const z = h.zone >= 0 ? h.zone : bestSafeZone();
  openPop(npW(npCd(npHd(pimg(h), `戰力 ${pwN(power(h), 1)}`, '', `${CELL_N[z][cellOf(z)]}建議 ${pwN(zD(z))}`) + pgN3(hStat9(h).map(([a, b]) => ['', a, b, 'p']))) + npNt(`裝備、寶物、等級、年紀都會影響${hfNight(h)}`)), '九種能力', '戰力', true, 1); }
// ---------- 勇者 → 裝備與寶物：8 格只放圖示（外框照稀有度、強化等級＝外側下角金色小牌）；帶著的寶物 3 格；下面能力（v22.13 開發者 12/15「重複的拿掉」：鐵匠、寶物庫在上面「相關」那排） ----------
// v22.29（開發者 12/16「空的裝備點下去，卻發現無法打造，材料不夠」）：空格只有零件夠做時才寫「打造 ›」，回傳做得出來的那一區（先看打造頁預設那區，再從高往低找）；做不出來寫「缺零件」，點了照樣打開打造頁看還差什麼
function hgZ(h, s){ try { const sl = s === 'acc2' ? 'acc' : s; if (typeof CRAFT_SLOTS === 'undefined' || !CRAFT_SLOTS.includes(sl) || (sl === 'sub' && !subOf(h))) return -1;
  const top = Math.min(6, topZ()), d = Math.max(0, Math.min(top, bestSafeZone())), L = [d, ...[...Array(top + 1).keys()].reverse().filter(z => z !== d)];
  for (const z of L) if (!smLack(sl, z)) return z; } catch (e) {} return -1; }
// §K總-17：八格、戰力和建議戰力、九種能力都在同一頁；寶物、套裝各一條，有了才放
const hStat9 = h => { const s = hStats(h), n = v => fmt(Math.round(v)), p = v => Math.round(v) + '%'; return [['攻擊', n(s.atk)], ['血量', n(s.hp)], ['防禦', p(s.df)], ['速度', p(s.aspd)], ['爆擊', p(s.cri)], ['閃避', p(s.eva)], ['連擊', p(s.cmb)], ['回復', p(s.reg)], ['格擋', p(s.blk)]]; };
function heroGearView(h){ const g = gearOf(h), z = h.zone >= 0 ? h.zone : bestSafeZone(), full = typeof gqFull === 'function' && gqFull();
  const slot = s => { const it = g[s], lv = fgLv(h, s); return `<button class="pgsl${it ? '' : ' e'}" data-b="hg_s_${s}" aria-label="${SLOT_N[s]}" ${it ? gBox(it) : ''}>${it ? gearImg(h, s, it, 40) : `<img src="${gearURL(icKey(h, s), null)}" width="30" height="30" alt="">`}${it ? (lv ? `<b>+${lv}</b>` : '') : `<small class="${full ? 'r' : hgZ(h, s) >= 0 ? 'g' : ''}">${full ? '倉庫滿' : hgZ(h, s) >= 0 ? '可打造' : '缺材料'}</small>${lv ? `<b>+${lv}</b>` : ''}`}</button>`; };
  const L = ['head', 'body', 'hand', 'foot'], R = ['w', 'sub', 'acc', 'acc2'].filter(s => s !== 'sub' || subOf(h)), up = typeof gqBetterN === 'function' && sheetOk('gear', 'gw') && gqBetterN(h) ? gqBox().filter(it => gqBetter(h, it)) : [], tre = typeof treOwn === 'function' ? treOwn().length : 0;
  return pgW((up.length ? pgRo('data-b="jp_gear_gw"', IC('驚嘆', 1), up.length > 1 ? `倉庫有 ${up.length} 件更好的裝備` : `倉庫有更好的${SLOT_N[up[0].slot]}`, '', '<u>去看 ›</u>', 'yel') : '')
    + npCd(`<div class="pgdl"><div>${L.map(slot).join('')}</div><div class="mid">${pimg(h)}<span class="pgpw"><small>戰力</small><b>${pwN(power(h), 1)}</b></span><small>${CELL_N[z][cellOf(z)]}建議 ${pwN(zD(z))}</small></div><div>${R.map(slot).join('')}</div></div>`)
    + npCd(pgN3(hStat9(h).map(([a, b]) => ['', a, b, 'p'])))
    + (setPanel(h) ? pgRo('data-b="hg_set"', IC('防具', 2), '套裝', ckSetSub(h), '<u>›</u>') : '') /* §E3-7 §E3-6 §F3-洞：湊了幾件、碎片；點進去看效果、拼一件（npop.js setPop） */
    + (tre ? pgRo('data-b="hg_vault"', IC('寶物', 2), `事務所的寶物・${tre} 種`, esc(treSumT(2) || '放在事務所就有效'), '<u>›</u>') : '') /* §E2-1：點了去寶物庫；一個都沒有就不出現 */
    + (hasP(h, 'night') ? `<div class="npnt">${esc(h.name)}是夜貓子：晚上 6 點後攻擊比較強，早上 6～8 點比較弱。這裡寫的是平常的</div>` : '')); }
// ---------- 勇者 → 人際：上面家人戀人、馬；下面認識的人 ----------
const affWord = n => n.role === 'rival' ? ['cr', '勁敵'] : n.aff >= 80 ? ['cp', '摯友'] : n.aff >= 65 ? ['cg', '好朋友'] : n.aff >= 50 ? ['cb', '朋友'] : ['mu', '認識'];
function heroPplView(h){ const mate = h.partner ? npc(h.partner) : null, hs = h.horse;
  const ppl = S.npcs.concat(opMet()).filter(n => n.alive && !n.gone && n.id !== h.partner && n.role !== 'fan2').sort((a, b) => b.aff - a.aff), top = ppl.slice(0, 7);
  return `<div class="hp2"><div class="pb ns ofc hpc"><small class="hph">家人・戀人</small>${mate ? `<div class="hpcr"><span class="hpa hpbig">${pimg(mate)}</span><div class="hpci"><b>${esc(mate.name)}</b><span class="pb ns etag ${h.married ? 'p' : 'r'}">${h.married ? '結婚了' : '交往中'}</span><small>${esc(mate.title || '')}</small><small>${kinLine(h)}</small></div></div>` : famNoLove(h) && famWid(h).n ? `<div class="hpcr">${npc(famWid(h).id) ? `<span class="hpa hpbig">${pimg(npc(famWid(h).id))}</span>` : ''}<div class="hpci"><b>${esc(famWid(h).n)}</b><span class="pb ns etag">已經過世</span><small>${kinLine(h)}</small></div></div>` : `<b class="hpno">還沒有</b>`}</div>
    <div class="pb ns ofc hpc"><small class="hph">${esc(h.name)}的馬</small>${hs ? `<div class="hpcr"><span class="hpa hpbig hph2">${IC('馬', 3)}</span><div class="hpci"><b>${esc(hs.name || '馬')}</b><span class="pb ns etag cb">${(hs.bond || 0) >= 100 ? '心意相通' : (hs.bond || 0) >= 50 ? '默契' : '還在熟悉'}</span><small>${hs.by === 'you' ? '你送的' : '自己買的'}</small></div></div>` : `<b class="hpno">還沒有馬</b>`}</div></div>
    <div class="pb ns ofc hpw"><div class="hph">認識的人</div><div class="hpg">${top.map(n => { const [c, t] = affWord(n); return `<button class="pb ns hpp" data-b="hp_n_${n.id}">${(n.sick || 0) > dk() ? '<i class="hpst">生病</i>' : ''}<span class="hpa">${pimg(n)}</span><small>${esc(n.name)}</small><span class="pb ns etag ${c}">${t}</span></button>`; }).join('')}${ppl.length > 7 ? `<button class="pb ns hpp more" data-b="hp_all"><small>還有</small><b>${ppl.length - 7} 人 ›</b></button>` : ''}</div></div>
    <div class="hf4 one"><button class="pb ns" data-b="hp_all"><b>全部 ${ppl.length} 人</b><small>照交情排 ›</small></button></div>`; }
// v19.93 定案草圖 03-03 中：點一個人跳小卡（交情四段、怎麼認識、最近、一起出任務、現在；約來交誼廳、看一起的照片）
const MET_TXT = { pupil:'事務所的徒弟', guild:'在公會接案時認識', gmaster:'在公會門口認識', post:'路過據點時認識', merboss:'在驛馬車站認識', nbearl:'在驛馬車站認識', ugrat:'晚上在酒館旁邊認識', mayor:'村長，一進村就認識了', merc:'在野外碰到的傭兵', merchant:'來村子做生意時認識', priest:'在神殿認識', reporter:'來採訪時認識', rival:'對手事務所的勇者', rival2:'對手事務所的勇者', smith:'常去鐵匠鋪認識的', tavern:'在酒館認識', villager:'村子裡的鄰居', fan:'崇拜勇者的小孩' };
function pplPop(h, id){ const n = npc(id); if (!n || !n.alive) return; const [c] = affWord(n), lv = [['mu', '認識'], ['cb', '朋友'], ['cg', '好朋友'], ['cp', '摯友']], sick = (n.sick || 0) > dk();
  const fc = typeof compFights === 'function' && compFights(n), team = n.dark || n.role === 'rival' || n.role === 'post' || vsRole(n) ? '不會一起去' : fc ? `會幫打（+${Math.round((n.pw || 0) * 100)}%）` : '會幫忙（照職業加一項能力）';
  const rec = sick ? '生病了' : n.gvD != null && n.gvG === (h.gen || S.gen) ? `${S.day - n.gvD < 1 ? '這個月' : `${S.day - n.gvD} 個月前`}${h.name}幫他完成委託` : '最近沒什麼往來';
  const gv = gvCard(n);   // §K總-16 排法在 js/npop.js
  openPop(npW(npCd(npHd(pimg(n), esc(n.name), `<span class="ppl4">${c === 'cr' ? '<span class="pb ns etag cr on">勁敵</span>' : lv.map(([k, t]) => `<span class="pb ns etag ${k}${k === c ? ' on' : ''}">${t}</span>`).join('')}</span>`, esc(n.title || '')))
    + npCd(npRw([['怎麼認識', esc(MET_TXT[n.role] || '在村子裡認識')], ['最近', esc(rec)], ['出任務', esc(team)], ['現在', esc(sick ? `生病中，再 ${n.sick - dk()} 週` : n.role === 'post' ? `在${OUTPOST_N[n.z]}` : n.role === 'nbearl' ? '在王都' : n.role === 'ugrat' ? '晚上在酒館旁邊' : '在村子裡')]]))
    + (gv ? npCd(gv, 'npgv') : '') + (albList(h).length ? '<div class="npbt one"><button id="ppAlb">看一起的照片</button></div>' : '' /* §K1（方絢 1/1）：還沒有照片就不放 */)), n.name, '人際');
  { const ok = $('popOk'); if (ok) ok.remove(); } gvBind($('mBox'), closeMission); const ab = $('ppAlb'); if (ab) ab.onclick = () => { closeMission(); openSheet('hero', 'us'); }; }
// ---------- 勇者 → 相簿：像翻真的相簿，一頁 6 張 ----------
let ALBP = null;
const albWhen = d => `第 ${Math.floor(d / 12) + 1} 年 ${['冬', '冬', '春', '春', '春', '夏', '夏', '夏', '秋', '秋', '秋', '冬'][d % 12]}`;
const albList = h => (typeof albLoad === 'function' ? albLoad() : []).filter(p => (p.g === (h.gen || S.gen) || p.g2 === (h.gen || S.gen)) && (p.sc == null ? !(typeof DAILY_SHOT !== 'undefined' && DAILY_SHOT.includes(p.t)) : p.sc >= 3));   // v19.96：只顯示大事；舊照片沒記分數的，把日常照（DAILY_SHOT）藏起來
function albumView(h){ const L = albList(h), pages = Math.max(1, Math.ceil(L.length / 6)); if (ALBP == null || ALBP >= pages) ALBP = pages - 1;
  const pg = L.slice(ALBP * 6, ALBP * 6 + 6);
  return `<div class="pb ns ofc albg">${pg.map((p, i) => `<button class="pb ns alc" data-b="al_v_${ALBP * 6 + i}">${p.img ? `<img src="${p.img}" alt="">` : `<span class="alph">${pimg(h)}</span>`}<b>${esc(p.t || '')}</b><small>${albWhen(p.d || 0)}</small></button>`).join('') || `<div class="alnone">還沒有照片。重要的時刻會自己記下來</div>`}</div>
    <div class="alnav"><button class="pb ns" data-b="al_p" ${ALBP > 0 ? '' : 'disabled'}><i class="arl"></i></button><div><b>第 ${ALBP + 1} 頁 / 共 ${pages} 頁</b><small>共 ${L.length} 張・最新的在最後一頁</small></div><button class="pb ns" data-b="al_n" ${ALBP < pages - 1 ? '' : 'disabled'}><i class="arr"></i></button></div>`; }
// v19.94 定案草圖 03-04 中：點一張放大（什麼時候、在哪、那時幾歲；跟勇者聊這件事、下一張）
function albPop(h, i){ const L = albList(h), p = L[i]; if (!p) return; const d = p.d || 0;
  openPop(npW(npCd(`<div class="npph">${p.img ? `<img src="${p.img}" alt="">` : pimg(h)}</div>` + npRw([['什麼時候', `${albWhen(d)} ${d % 12 + 1} 月`], p.z ? ['在哪', esc(p.z)] : null, p.talk ? ['後來', `${esc(h.name)}跟你聊過這件事`] : null]))   /* §K總-16 */
    + `<div class="npbt"><button class="go" id="alTalk" ${p.talk ? 'disabled' : ''}>跟${esc(h.name)}聊這件事</button><button id="alNext">${i < L.length - 1 ? '下一張 ›' : '回第一張 ›'}</button></div>`), p.t || '照片', '相簿');
  { const ok = $('popOk'); if (ok) ok.remove(); }
  $('alNext').onclick = () => albPop(h, i < L.length - 1 ? i + 1 : 0);
  const tk = $('alTalk'); if (tk) tk.onclick = () => { p.talk = S.day; if (typeof albSave === 'function') albSave(); if (typeof adj === 'function') adj('mood', 2); if (typeof say === 'function') say(pickS([`「${p.t || '那時候'}」啊……好懷念`, '那時候真的好拚', '你還記得喔？我也記得', '下次也要一起拍'])); albPop(h, i); }; }
// ---------- 案子 → 委託：難度簡單綠、普通金、困難紅；強敵委託金框 ----------
// v20.07（定案草圖 04-01 甲）：委託小卡左上的圖：名字裡有那區的怪就畫那隻怪，沒有就用任務圖示
function qIcon(o, ag){ try { if (!ag && o.z >= 0 && typeof monPic === 'function' && MON_NAMES[o.z]) { const j = MON_NAMES[o.z].findIndex(m => (o.n || '').includes(m)); if (j >= 0) return monPic(o.z, j, /精英/.test(o.n || ''), 32); } } catch (e) {} return IC(ag ? '事務所' : '任務', 2); }
const bdDue = ([o, ag]) => ag && o.until - S.day <= 2 ? 1 : 0;   // 快到期還沒接的（選單「委託」的數字）：排最前面、掛紅牌「快到期」
// §K總-17（方絢 1/1 23:19）：一件一張窄卡：圖、名字、誰拜託的和要多久、報酬、難不難；一頁 5 件。「接好的」拿掉（方絢 1/1 23:18「接好的 可以不用顯示」），接了什麼看排程頁
function questListView(h){ if (typeof tmSweep === 'function') tmSweep(); cellTagAll(); if (QPZ && !S.offers.some(o => o.post === QPZ)) QPZ = 0;
  const all = QPZ ? S.offers.filter(o => o.post === QPZ).map(o => [o, false]) : [...S.offers.filter(o => !o.post).map(o => [o, false]), ...S.agTasks.map(o => [o, true])].sort((a, b) => bdDue(b) - bdDue(a)), want = (S.wantQ || []).map(x => x.o.id);
  const gr = o => (o.bizK && o.gr != null) || o.sp || o.boss || o.boss2 ? grChip(o) : '';   /* §業-級：聊出來的、特殊的案子蓋等級牌 */
  const dif = (o, D) => { const i = o.D ? Math.min(2, danger(ratio(h, D)).i) : -1; return i < 0 ? pgTg('不用打') : pgTg(['簡單', '普通', '困難'][i], 'gyr'[i]); }, nm = o => esc((o.n || '').replace(/^[^：]*：/, '')), by = o => { const n = gvWho(o); return n ? `${esc(n.name)}拜託・` : ''; }, mny = (o, v) => o.itOnly ? esc(rmItemTxt(o)) : gIC(rmRw(o, fmt(v)));   /* v22.83：照加成後的寫 */
  const card = ([o, ag]) => { const tk = typeof tmKind === 'function' ? tmKind(o) : null, hard = o.boss || o.boss2 || o.hard || (o.cell === 3 && /精英|強敵/.test(o.n)), due = bdDue([o, ag]), w = want.includes(o.id);
    return pgLn(ag ? `data-ag="${o.id}"` : `data-o="${o.id}"`, { c:hard ? 'hard' : '', pic:qIcon(o, ag), n:(hard && !/^強敵/.test(o.n || '') && /^[^：]*：/.test(o.n || '') ? '強敵：' : '') + nm(o), w:gvWho(o), s:(by(o) || (ag ? '事務所的案子・' : '')) + (due ? `剩 ${Math.max(0, o.until - S.day)} 個月・` : '') + misLen(h, o),
      r:mny(o, ag || o.reward ? misPay(o) : o.gold || 0), tg:(w ? pgTg('想接', 'y') : gmNew(o)) + (due ? pgTg('快到期', 'r') : tk === 'timed' ? pgTg('限時', 'r') : '') + gr(o) + dif(o, misShow(o)) }); };
  // v21.24（節-6）：跑業務帶回來還沒決定的放最上面：誰給的、剩幾個月
  const bb = QPZ ? [] : S.bizBack || [], bzCard = (e, i) => { const c = e.c; return pgLn(`data-bz="case_${i}"`, { c:'yel', pic:qIcon(c, !!c.ag), n:nm(c), w:gvWho(c), s:`${BIZ[e.k].n}・剩 ${Math.max(0, e.until - S.day)} 個月決定`, r:mny(c, c.ag || c.reward ? misPay(c) : c.gold || 0), tg:gr(c) + dif(c, misD(c)) }); };
  // v21.99（任務重排 編-4b）：退休村民託付的事也當成一件委託列出來（不用打、不給錢、沒做不扣分；怎麼做照 bye.js 那套，點了告訴你去哪）
  const bt = !QPZ ? (S.byeT || []).filter(T => typeof byeTaskOn === 'function' ? byeTaskOn(T) : !T.ok) : [], byeCard = T => pgLn(`data-bye="${esc(T.id + '|' + (T.rid || ''))}"`, { c:'yel', pic:IC('心願', 2), n:esc(byeTaskN(T)), s:`${esc(T.n || '')}託付的・${esc(byeTaskAt(T))}`, tg:pgTg('不用打') });
  const mine = !QPZ && (S.queue.some(x => x.kind === 'offer' || x.kind === 'ag') || h.offMis || h.mission && !h.mission.rescue && !h.mission.favor), ban = typeof CKB !== 'undefined' && CKB.ban(H());
  const [pg, bar] = pager('qlist', all, 5);   /* v22.15（12/15 選乙）：一頁 5 張 */
  const posts = zgOn('case') ? [...Array(Math.min(6, topZ()) + 1).keys()].slice(1) : [];   // 還沒開據點：不放這一排
  return pgW((posts.length ? `<div class="pgsg${posts.length > 4 ? ' two' : ''}"><button class="${QPZ ? '' : 'on'}" data-pz="0">公會</button>${posts.map(z => `<button class="${QPZ === z ? 'on' : ''}" data-pz="${z}"${S.offers.some(o => o.post === z) ? '' : ' disabled'}>${OUTPOST_S[z]}</button>`).join('')}</div>` : '')
    + (!QPZ && typeof mwCard === 'function' ? mwCard(h) : '') /* §B4-3-戰：下戰帖那一張 */
    + (bb.length ? pgHd(`跑業務帶回來的 ${bb.length} 件`) + bb.map(bzCard).join('') : '') + (bt.length ? pgHd(`答應別人的事 ${bt.length} 件`) + bt.map(byeCard).join('') : '')
    + (QPZ ? pgHd(`${OUTPOST_N[QPZ]} ${all.length} 件`) : gmHead(all.length)) /* §F3-發-長 標題和「請公會長換一批」 */
    + (!QPZ && typeof DKB !== 'undefined' ? DKB.noHim(h) : '') + (pg.map(card).join('') || `<div class="npcd pgem">${ban ? `${CKB.banTxt(H())}，公會先不派委託` : mine ? '接完了，有新的會再貼出來' : '目前沒有委託'}</div>`) + bar
    + (typeof matReqView === 'function' && (typeof featOn !== 'function' || featOn('mreq')) /* v22.70：交出素材教學期間不列，開了才列（翻頁卡） */ ? matReqView(h) : '')); }
let QPZ = 0;   // v19.16：委託頁看哪塊板（0＝公會）
const OUTPOST_N = ['', '獵人小屋', '綠洲營地', '礦工營地', '小漁港', '山屋', '前線堡壘'], OUTPOST_S = ['', '獵人', '綠洲', '礦工', '漁港', '山屋', '前線'];   // OUTPOST_S：委託頁上面那排按鈕用的短名
const cbPostN = z => z === 2 && typeof cbOpen === 'function' && S && cbOpen() ? '王都分部' : OUTPOST_N[z];   // §A2-5-1：他住的地方叫什麼（跑業務、布告欄的荒地據點還是綠洲營地）
// ---------- 案子 → 排程：上面三種模式；一格＝一個月，條＝那段在做什麼（藍＝工作、綠＝休假、紫＝約定） ----------
// v21.10（開發者 12/9「本月排程跟方針有功能重複…要往下滑才看見」→ 甲 合成一頁；「只顯示那個任務的圖示就好，詳細內容展開才看的到」；草圖 G）
const SCH_IC = { slay:'戰力', escort:'商隊', rescue:'心願', probe:'問號', search:'素材', guard:'防具', boss:'危險' };
// v22.35（排程放到 10 件）：12 週放不下就左右翻頁，p＝第幾頁（0＝接下來 12 週、1＝第 13～24 週…），格子 c 是這頁的第幾格
function schedPages(h){ const eta = etaList(); let n = h.act === 'mission' ? Math.max(0, actWk(h)) : (h.bedDays || 0); S.queue.forEach((it, i) => { n = Math.max(n, eta[i] - dk() + Math.max(1, estDays(h, it))); }); return clamp(Math.ceil(n / 12), 1, 10); }
let SCHP = 0;
function schedCells(h, p = 0){ const eta = etaList(), mo0 = S.day % 12, w0 = wkOf(), o = p * 12,   /* v21.28：一格＝一週，一次看 12 週（三個月） */ cells = Array.from({ length:12 }, () => ({ t:'', c:'', i:null, ic:'', e:'', eic:'' }));
  const busy = h.act === 'mission' ? Math.max(0, actWk(h)) : (h.bedDays || 0);
  for (let c = o; c < Math.min(o + 12, busy); c++) Object.assign(cells[c - o], h.act === 'mission' && h.mission ? { t:h.mission.n.replace(/^[^：]*：/, ''), c:'w', ic:SCH_IC[typeof scnType === 'function' ? scnType(h.mission) : 'slay'] || '任務', now:1 } : { t:bedN(h), c:'g', ic:'生病', now:1 });
  { const pl = parkLen(h), pa = parkAt(h); for (let c = Math.max(o, pa); c < Math.min(o + 12, pa + pl); c++) Object.assign(cells[c - o], { t:h.offMis.o.n.replace(/^[^：]*：/, ''), c:'w', ic:SCH_IC[scnType(h.offMis.o)] || '任務', now:1, park:1 }); }   // 先放著的那件
  S.queue.forEach((it, i) => { const st = eta[i] - dk(), en = st + Math.max(1, estDays(h, it)) - 1; for (let c = Math.max(o, st); c <= Math.min(o + 11, en); c++) Object.assign(cells[c - o], { t:it.kind === 'rest' ? '休假' : it.n.replace(/^[^：]*：/, ''), c:it.kind === 'rest' ? 'g' : 'w', i, ic:it.kind === 'rest' ? '休息' : it.kind === 'gate' || it.kind === 'dun' ? '危險' /* v22.44 守門、§F3-洞 */ : it.kind === 'ag' && !it.z && it.z !== 0 ? '事務所' : SCH_IC[typeof scnType === 'function' ? scnType(it) : 'slay'] || '任務' }); });
  const ev = (m, t, ic, y1) => { let c = ((m - mo0 + 12) % 12) * WK - w0; if (c < 0) { if (y1) return; c += 12 * WK; }   /* y1：只有今年有的（武鬥大會） */ c -= o; if (c < 0 || c > 11) return; if (!cells[c].e) Object.assign(cells[c], { e:t, eic:ic }); };
  ev(h.born % 12, `${h.name}的生日`, '心願'); ev(4, '賽馬大會', '馬'); ev(10, '拍賣會', '金幣'); if (S.tour && S.tour.y === curY()) { ev(6, '武鬥大會報名', '對手', 1); ev(8, '武鬥大會', '對手', 1); }
  (S.prom || []).filter(q => !q.st && (q.until - S.day) * WK - w0 < o + 12 && (o === 0 || (q.until - S.day) * WK - w0 >= o)).forEach(q => { const c = clamp((q.until - S.day) * WK - w0 - o, 0, 11); if (!cells[c].e) Object.assign(cells[c], { e:'約定：' + q.t, eic:'心願' }); if (!cells[c].c) cells[c].c = 'p'; });
  return cells; }
// §D2-本-方（方絢 12/31 22:01 選甲）：用招的交代。20 級學到第二招才有這一列；點了跳小窗四選一，沒有那種招的那句寫灰字
const SKW_N = ['自己看著辦', '一群就先掃', '大招留給最強的', '省著用'], SKW_IC = ['放手', '戰力', '危險', '魔力'];
const skwHas = (h, w) => { const L = Object.keys(SB).filter(n => SB[n].at && sbHas(h, n)); return w === 1 ? L.some(n => SB[n].g && !SB[n].big && !SB[n].no) : w === 2 ? L.some(n => SB[n].big) : w === 3 ? !isRage(h) || L.some(n => SB[n].self) : true; };
const skwWait = h => !!(h && h.skNew && (h.skNew.p || 0) < 2);
function skwPop(){ const h = H(); openPop(`<div class="f14 mu" style="text-align:center;margin-bottom:8px">打怪的時候，${esc(h.name)}的招式怎麼用</div><div class="skwl">${SK_WAY.map((t, i) => { const ok = skwHas(h, i); return `<button class="pb qbtn${(h.skWay || 0) === i ? ' g' : ''}${ok ? '' : ' off'}" data-sw="${i}">${IC(SKW_IC[i], 2)}<span>${t}${ok ? '' : '<small class="mu">他還沒學會這種招，選了先沒作用</small>'}</span></button>`; }).join('')}</div>`, '招式・用招', '招式', 0, 1);
  document.querySelectorAll('#mBox [data-sw]').forEach(b => b.onclick = () => { closeMission(); if (S.featNew && !featOn('skw')) (S.featOpen = S.featOpen || []).push(fid(featRow('skw')));   /* 方絢 1/1：自己選過了：那張新功能卡不用再跳 */ const h = H(), i = +b.dataset.sw; if ((h.skWay || 0) !== i) { h.skWay = i; if (h.sb) h.sb.pf = null; toast(`交代好了：${SKW_N[i]}`); save(); } renderAll(); }); }
// 地區多了（4 個以上），「沒排程時去哪」改成點了跳小窗選，排程頁才不會變長
function planPop(){ const h = H(), tz = topZ(), zIc = i => i === 0 ? '休息' : ['草原', '森林', '荒地'][i - 1] || '危險';
  openPop(`<div class="f14 mu" style="text-align:center;margin-bottom:8px">沒排程時，${esc(h.name)}每天去哪（${pron(h)}不一定會照做）</div><div class="qzs">${[-1, ...ZONES.slice(0, tz + 1).map((_, i) => i)].map(z => { const i = z + 1, d = z >= 0 ? danger(ratio(h, zD(z))) : null;
    return `<button class="pb qz${(S.plan || 0) === i ? ' g' : ''}" data-pp="${i}">${IC(zIc(i), 2)}<b>${z >= 0 ? ZONES[z].n : '休息'}</b><span>${d ? Array.from({ length:d.i + 1 }, () => IC('危險', 1)).join('') : IC('體力', 1)}</span></button>`; }).join('')}</div>`, '排程・沒排程時去哪', '排程', 0, 1);
  document.querySelectorAll('#mBox [data-pp]').forEach(b => b.onclick = () => { closeMission(); setPlan(+b.dataset.pp); }); }
function schedPop(c){ WHY_ARW = null; const h = H(), x = schedCells(h, Math.floor(c / 12))[c % 12], m = (S.day + Math.floor((wkOf() + c) / WK)) % 12 + 1, wn = (wkOf() + c) % WK + 1, it = x.i != null ? S.queue[x.i] : null, eta = etaList();
  let o = `<div style="text-align:center"><b class="f22">${m} 月第 ${wn} 週${c === 0 ? '（這週）' : ''}</b>`;
  if (it) { const late = !!(it.until && dkMo(eta[x.i]) > it.until), wait = it.by === 'hero' && !it.agreed;
    o += `<div class="f16" style="margin:6px 0 2px">${IC(x.ic, 2)} ${esc(it.n)}</div><div class="f14 mu">${it.kind === 'rest' ? '休假' : (it.z >= 0 && ZONES[it.z] ? ZONES[it.z].n + '・' : '') + '大約 ' + Math.max(1, estDays(h, it)) + ' 週'}${it.kind === 'rest' && it.wk != null ? '' : `・排在第 ${x.i + 1} 個`}${it.by === 'hero' ? `・${pron(h)}自己排的` : ''}</div>`
      + (it.kind === 'rest' && it.wk != null ? (() => { const c1 = Math.max(0, it.wk - dk()), m1 = (S.day + Math.floor((wkOf() + c1) / WK)) % 12 + 1, w1 = (wkOf() + c1) % WK + 1; return `<div class="f14 mu">你排在 ${m1} 月第 ${w1} 週${eta[x.i] > it.wk ? '，前面的還沒做完，會晚一點' : ''}</div>`; })()   /* §K5 v22.90（五局試玩：小窗寫「排在第 1 個／打算下一個做這件」，跟格子對不上） */
      : `<div class="f14 ${it.pin ? 'co' : 'mu'}">${it.pin ? (qHoldK(it) && qWhyTxt(it) ? '你排到最前面的，現在還去不了' : '你排到最前面的，' + esc(h.name) + '會先做') : x.i === 0 ? esc(h.name) + '打算下一個做這件' : esc(h.name) + '照期限和接案先後自己排的順序'}</div>`)
      + (it.kind === 'gate' && typeof gateD === 'function' ? (P => `<div class="f14 ${P >= gateD(it.z) ? 'mu' : 'cr'}">建議戰力 ${pwN(gateD(it.z))}・${esc(h.name)}現在 ${pwN(P)}</div>`)(power(h)) + (w => w ? `<div class="f14 co">${w}</div>` : '')(qWhyTxt(it)) : '')   /* v22.44、§F3-序-洞 */
      + (it.kind === 'dun' ? (P => `<div class="f14 mu">建議戰力 ${pwN(dunNeed(it.dn || 0))}・${esc(h.name)}現在 ${pwN(P)}・藥水 ${potTot(h)} 瓶</div>`)(power(h)) + (w => w ? `<div class="f14 co">${w}</div>` : '')(dunWhyTxt(it)) : '')   /* §F3-洞、§F3-序-洞：現在為什麼還去不了，只寫一條 */
      + (late ? '<div class="f14 cr">會趕不上期限</div>' : it.until ? `<div class="f14 mu">${dueTxt(it.until)}</div>` : '') + (wait ? `<div class="f14 co">${esc(h.name)}在等你點頭</div>` : '')
      + `<div class="scpb">${it.kind === 'rest' && it.wk != null ? '' /* v22.88：指定週的休假不能插隊 */ : it.pin ? `<button class="pb qbtn" data-sq="unpin">${IC('放手', 2)}不用先做</button>` : `<button class="pb qbtn" data-sq="pin">${IC('往上', 2)}排到最前面</button>`}<button class="pb qbtn" data-sq="del">${IC('刪除', 2)}拿掉</button></div>`; }
  else if (x.t) o += `<div class="f16" style="margin:6px 0 2px">${IC(x.ic, 2)} ${esc(x.t)}</div><div class="f14 mu">${x.park ? '先放著，' + (h.visit > 0 ? pron(h) + '回來接著做' : h.bedDays > 0 ? pron(h) + '好了接著做' : '下週接著做') : x.c === 'w' ? `${esc(h.name)}正在做` : `${esc(h.name)}在休養`}</div>`;
  else o += `<div class="f16" style="margin:6px 0 2px">還空著</div><div class="scpb"><button class="pb qbtn" data-sq="rest" ${S.queue.length >= Q_MAX ? 'disabled' : ''}>${IC('休息', 2)}排休息</button><button class="pb qbtn" data-sq="pick">${IC('任務', 2)}挑委託</button>${typeof dunOpened === 'function' && dunOpened() && dunKs().length ? `<button class="pb qbtn" data-sq="dun" ${dunKs().every(k => dunQ1(k) || dunGoK(k)) || S.queue.length >= Q_MAX ? 'disabled' : ''}>${IC('危險', 2)}${dunKs().every(dunQ1) ? '副本排好了' : dunKs().every(k => dunQ1(k) || dunGoK(k)) ? dunKs().length > 1 ? '副本都排好了' : '今天就要去' : dunGoN()}</button>` : ''}</div>`;   // §F3-洞
  if (x.e) o += `<div class="f14" style="margin-top:8px">${IC(x.eic, 1)} ${esc(x.e)}</div>`;
  openPop(o + '</div>', '排程', '排程', 0, 1);
  document.querySelectorAll('#mBox [data-sq]').forEach(b => b.onclick = () => { const k = b.dataset.sq; closeMission();
    if (k === 'dun') { dunPop(); return; }
    if (k === 'pick') { openSheet('quest', 'q'); return; }
    if (k === 'rest') { if (S.queue.length < Q_MAX) { S.queue.push({ id:Date.now(), kind:'rest', n:'休息', days:1, wk:dk() + c }); queueComment(); } renderAll(); return; }   // §K5 v22.88（Duet 薪酬試玩：點 3 月第 1 週排休息，卻排到 2 月第 3 週）：記住點的是哪一週，到那週才休
    if (it && S.queue.indexOf(it) >= 0) qDo(k, S.queue.indexOf(it)); }); }   // v22.35：排程會換順序，照點的那件找
// v21.01（開發者 12/8 一頁放完 ② 甲）：會越來越長的清單改左右翻頁，不上下滑。pager(名字, 清單, 一頁幾個) → [這頁的, 翻頁列]
const PG = {};
function pager(k, L, per){ const n = Math.max(1, Math.ceil(L.length / per)), p = PG[k] = Math.min(Math.max(0, PG[k] || 0), n - 1);
  return [L.slice(p * per, p * per + per), n > 1 ? `<div class="pgbar"><button class="pb ns" data-b="pg_${k}_-1" ${p <= 0 ? 'disabled' : ''}><i class="arl"></i></button><b>${p + 1} ／ ${n}</b><button class="pb ns" data-b="pg_${k}_1" ${p >= n - 1 ? 'disabled' : ''}><i class="arr"></i></button></div>` : '']; }
function pageBtn(k){ const h = H(), p = k.split('_'), [a, b, c] = p;
  if (a === 'pg') { PG[b] = (PG[b] || 0) + (+c || 0); renderSheet(); return true; }
  if (k === 'hf_wl') { WL_TAB = 0; wlPop(); return true; }   // v21.21（錢-4 甲）：錢包點進去看他的帳本   // v21.02：照顧用品的診所做藥水改跳小框
  if (a === 'jp') { openSheet(b, c); return true; }   // v21.01（開發者 12/8「若有相關則跳轉到那一個頁面」）：jp_面板_頁
  if (a === 'hf') { if (b === 'pw') { if (mbK === 'hero') { if (sheetOk('hero', 'gear')) openSheet('hero', 'gear'); else statsPop(h); return true; }   /* §K4-1：狀態的「戰力」點了到裝備頁；裝備還沒開先看九種能力的小窗 */ statsPop(h); return true; } if (b === 'why') { whyGo(); return true; } if (b === 'ttl') { m10Title(); return true; }   /* §K4-1：直接換稱號 */ sub.hero = b; renderSheet(); return true; }
  if (a === 'hg') { if (b === 's') { if (!gearOf(h)[c] && typeof CRAFT_SLOTS !== 'undefined') { const sl = c === 'acc2' ? 'acc' : c; if (CRAFT_SLOTS.includes(sl) && (sl !== 'sub' || subOf(h))) { SM.tab = 'make'; SM.sl = sl; smReset(); { const z = hgZ(h, c); if (z >= 0) SM.z = z; } openSheet('gear', 'smith'); smithMakePop(); } return true; } gearPop(c); return true; }   /* v22.11（快速跳轉 ⑤）：空格子直接去打造那一件 */ if (b === 'vault') { openSheet('office', 'vault'); return true; } if (b === 'set') { setPop(); return true; } if (b === 'smith') { openSheet('gear', 'smith'); return true; } }
  if (a === 'hp') { if (b === 'n') { pplPop(h, k.slice(5)); return true; } if (b === 'all') { sub.hero = 'pplall'; renderSheet(); return true; } }
  if (a === 'pm') { if (b === 'v') { promPop(+c); return true; } }
  if (a === 'al') { if (b === 'v') { albPop(h, +c); return true; } ALBP += b === 'n' ? 1 : -1; renderSheet(); return true; }
  return false; }
// §B-戰力：這幾頁的戰力和九種能力都寫平常的（夜貓子晚上、早上的加減不算進來，combat.js dayPw）
statsPop = dayPw(statsPop); heroGearView = dayPw(heroGearView); schedPop = dayPw(schedPop); questListView = dayPw(questListView); layerCard = dayPw(layerCard);
