// §F2 §業-1 §業-2 §業-3 §業-4 §業-5 §業-6 §H1-能 §H4 §對-2 §H5 §惡-2 §E1-3 §K4-2　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · biz.js：v19.9 第 8 批：跑業務（K4-2c 甲）、經紀人能力（H1-能，草圖_經紀人能力）、右下小窗（K2-4）、線索板（K4-2d 甲）、搶客人（對-2）、地下門路（惡-2）、商會採購單（E1-3）
'use strict';
// ---------- 六個拜訪對象（業-2、業-5 數字照規格樹） ----------
// t＝談案子／應酬／無酬協助要幾天；go＝單程車程；cost＝談案子、應酬的花費；fare＝來回車費；rv＝哪家對手會來搶（對-2）
const BIZ_K = ['guild', 'vil', 'mer', 'out', 'noble', 'under'];
const BIZ = {
  guild:{ n:'公會', at:'村子的公會', go:0, t:[.5, .5, 2], cost:[20, 60], fare:0, img:'guild', rv:'金獅事務所', gives:'討伐・採集・護送・救援・調查・夜裡的怪・探路・強敵', a0:20 },
  vil:{ n:'村民', at:'村子裡', go:0, t:[.5, .5, 2], cost:[10, 30], fare:0, img:'house', rv:'銀月經紀社', gives:'小委託・守衛・店家代言・人脈介紹・夜班', a0:25 },
  mer:{ n:'商會', at:'王都的商會（搭驛站去）', go:1, t:[1, 1.5, 3], cost:[80, 240], fare:60, img:'shop', rv:'金獅事務所', gives:'採購單・護送商隊・代言', a0:0 },
  out:{ n:'據點的人', at:'野外的據點（搭驛站去）', go:.75, t:[1, 1, 3], cost:[40, 120], fare:40, img:'outpost_forest', rv:'銀月經紀社', gives:'清強敵・守據點・守一夜・探勘最深處', a0:0 },
  noble:{ n:'貴族王室', at:'王都（搭驛站去）', go:1, t:[1, 1.5, 3], cost:[200, 600], fare:60, img:'chief', rv:'金獅事務所', gives:'指名・王室・跨國・魔王城調查', a0:0 },
  under:{ n:'地下勢力', at:'晚上，酒館後面', go:0, t:[.5, .5, 2], cost:[100, 300], fare:0, img:'tavern', rv:null, gives:'臥底・運貨（惡名會漲）', a0:0 },
};
const bizWho = k => /[人民]$/.test(BIZ[k].n) ? BIZ[k].n : BIZ[k].n + '的人';   // 「據點的人」「村民」本來就是人，不再多加「的人」
const BIZ_ACT = { talk:'談案子', wine:'應酬', help:'免費幫忙' }, TIER_N = ['一般', '內部', '機密'], TIER_C = ['k', 'b', 'y'];
const FAM_N = ['生疏', '熟面孔', '熟悉', '老交情'], FAM_C = ['k', 'b', 'g', 'y'], FAM_B = [0, 3, 6, 10];
const ASK = { r:['報酬', '報酬 +三成'], s:['安全', '受傷的醫藥費客戶出'], f:['名聲', '做完多拿名聲'], d:['期限', '期限多一半'] };
const bzS = k => { S.bz = S.bz || {}; return S.bz[k] = S.bz[k] || { a:BIZ[k].a0, v:0, last:S.day, push:0, lost:null }; };
const bzNow = () => dk() + (hourOf() - 6) / 24;   // v21.45：照「週」算（一天一夜＝一週）。原本用月份加鐘點，過了一夜鐘點歸零、要等換月才算回來：傍晚 6 點後出門「半天」會變成下個月才回來
const bzAway = () => !!(S && S.agOut);
const famLv = v => v >= 15 ? 3 : v >= 7 ? 2 : v >= 3 ? 1 : 0;
// v22.71（AI 試跑 v22.70 第 2 條，開發者 12/19「修」）：「生疏」沒地方解釋 → 交情那個小標點了跳說明（標上多一個小問號）
const famTip = (k, f) => TIPA('人際', `跟${k === 'out' ? '據點' : BIZ[k].n}：${FAM_N[f]}`, `這是交情：你跟${k === 'out' ? '據點' : BIZ[k].n}有多熟。多去談案子會越來越熟（生疏 → 熟面孔 → 熟悉 → 老交情），越熟帶回的案子越多、條件越好談。很久沒去會慢慢退回去。`);
const famQ = () => `<i class="famq">${IC('問號', 1)}</i>`;
const facImg = (k, z = 40, dark) => `<img src="${FACIMG[k]}" width="${z}" height="${z}" alt="" style="image-rendering:pixelated${dark ? ';filter:brightness(.55) grayscale(.4)' : ''}">`;
// ---------- 經紀人能力：口才、人脈、眼光（經-1～經-3）；經驗條滿了升一級；上課只算到 6 級 ----------
const AGN = { kou:'口才', ren:'人脈', yan:'眼光' }, AG_CLASS = { kou:'公會的講習', ren:'酒館老闆教應酬', yan:'神殿長老教看人' };
const agXpNeed = lv => 40 + lv * 20;
function agS(){ if (!S.ag) { S.ag = { kou:[2, 0], ren:[2, 0], yan:[2, 0] }; S.agRace = S.agRace || '精靈'; S.agWas = S.agWas || '商人'; const o = { 商人:'kou', 冒險者:'yan', 公會職員:'ren', 村裡的老住戶:'ren' }[S.agWas] || 'kou'; S.ag[o][0] += 2; } S.agAsk = S.agAsk || { r:0, s:0, f:0, d:0 }; return S.ag; }
const agLv = k => agS()[k][0];
function agXp(k, v, lesson){ const A = agS()[k]; if (A[0] >= 10) return; A[1] += v;
  while (A[1] >= agXpNeed(A[0])) { if (lesson && A[0] >= 6) { A[1] = agXpNeed(A[0]) - 1; break; } A[1] -= agXpNeed(A[0]); A[0]++; ev('good', '經紀人', `你的${AGN[k]}升到 ${A[0]} 級`); if (A[0] >= 10) { A[1] = 0; break; } } }
const classCost = k => [200, 200, 200, 200, 300, 500, 800][agLv(k)] || 800;
// ---------- 交情 → 拿得到哪一級（業-3）；人脈高門檻低一點；情報站 2 級交情算高一級 ----------
function bzTier(k){ const b = bzS(k), r = agLv('ren') - 2, inf = S.infamy || 0;
  let t = b.a >= 70 - r * 2 && rankOf() >= 4 ? 2 : b.a >= 35 - r * 1.5 ? 1 : 0;
  if ((S.office.intel || 0) >= 2 && t < 2 && (t === 0 || rankOf() >= 4)) t++;
  if (t === 2 && inf >= 50 && ['guild', 'vil', 'noble', 'out'].includes(k)) t = 1;   // 惡-4：黑心起正派客戶不給機密案
  return t; }
function bzLock(k){ if (k === 'out' && !zoneOpen(1)) return '森林開了才有據點'; if ((k === 'out' && !zgOn('case')) || (k === 'mer' && zoneOpen(1) && !zgOn('mer'))) return '還沒開始往來';   /* §K0-3：森林開了以後一個月開一樣 */ if ((k === 'mer' || k === 'noble') && !zoneOpen(1)) return '森林開了才有生意';   /* v21.99（編-5 甲、編-5-1 乙，開發者 12/15）：王都兩家森林開之前整張灰掉 */   // v21.04：據點在森林以後，守門制下要先打倒草原的守門
  if (k === 'mer' && rankOf() < 4) return '第 5 級開放'; if (k === 'noble' && (rankOf() < 8 || (S.infamy || 0) >= 70)) return (S.infamy || 0) >= 70 ? '你惡名太高，不跟你往來' : '第 9 級開放'; if (k === 'under' && youth(H())) return '他還小，對方不跟小孩談'; /* v21.50 少年 */ if (k === 'under' && !S.ugKnow && !S.underworld) return '還不知道門路'; return ''; }
const bzHost = (k, a) => a === 'wine' && (S.office.guest || 0) >= 1 && k !== 'under' && !(S.vb && S.vb.g) /* §H3-6：他的家人正住著 */;   // v19.10（招待所 1 級）：應酬請客戶來住，不用出門
function bzDays(k, a){ const B = BIZ[k]; if (bzHost(k, a)) return 0; return B.go * 2 + B.t[a === 'talk' ? 0 : a === 'wine' ? 1 : 2]; }
function bzCost(k, a, g){ const B = BIZ[k]; return Math.round((k === 'under' && typeof stT === 'function' && stT('mer', 2) ? .7 : 1) * (a === 'help' ? 0 : vsCut(k, B.cost[a === 'wine' ? 1 : 0]) /* §F3-發-貴 */)) + (bzHost(k, a) ? 0 : B.fare) + (g && !giftHave() ? Math.round(B.cost[1] / 2) : 0); }
const giftHave = () => null;   // v21.18：禮物拿掉，送禮一律付錢（舊存檔倉庫裡的禮物只能拿去賣）
const dayTxt = d => { const m = Math.max(0, d) * 24 * 60; if (m < 60) return `${Math.max(10, Math.ceil(m / 10) * 10)} 分鐘`; const hh = Math.round(m / 30) / 2; return hh % 1 ? `${Math.floor(hh)} 小時半` : `${hh} 小時`; };   // §F2 v22.84（Duet 五局：寫「談 6 小時」，左上卻是「還要 7 小時」）：算到半小時   // v21.98（開發者 12/15「上課、談案子還是顯示半週，應該要顯示時間」）：一週＝24 小時，改寫幾小時
// v21.98：哪個時間回來（24 小時制）；過了早上 6 點換下一週就寫「下週」
const bzAt = back => { const n = Math.floor(back) - Math.floor(bzNow()); return (n >= 2 ? `${n} 週後 ` : n === 1 ? '下週 ' : '') + clock24(6 + (back - Math.floor(back)) * 24); };   /* v21.47（開發者 12/12「之前的天，是現在的週」） */
// ---------- 出門（業-1）：你本人出門，那幾天不能陪他、聊心事、當面給指示 ----------
function bizGo(k, a, g){ const h = H(); if (S.dun && S.dun.go === dk()) { toast(`今天要陪他去${S.dun.gk ? '異空裂縫' : '坑洞'}`); return; } if (bzAway()) { toast('你已經在外面了'); return; } if (bzLock(k)) { toast(bzLock(k)); return; }
  if (a === 'talk' && !astOk()) { toast(`你的體力用完了，${astNo()}`); return; }   /* §F2-體力 */
  const c = bzCost(k, a, g); if (S.gold < c) { toast('錢不夠'); return; }
  S.gold -= c; finAdd('biz', -c); if (a === 'talk') astUse(); /* §F2-體力：真的出門這一刻才扣 */ let gk = null; if (g) { gk = giftHave(); if (gk) { S.mat[gk]--; if (!(S.mat[gk] > 0)) delete S.mat[gk]; } }
  BZSEL.g = 0; const d = bzDays(k, a); S.agOut = { k, a, g:g ? 1 : 0, gk, back:bzNow() + d, d, host:bzHost(k, a) ? 1 : 0 };
  if (S.agOut.host) { S.gStay = { until:dk(), k, rich:['noble', 'mer'].includes(k) ? 1 : 0 }; sys(`你請${bizWho(k)}來招待所住一晚（花 ${c} 金）`); closeMission(); bizReturn(); return; }
  addMsg('me', `我去${BIZ[k].at}${BIZ_ACT[a]}，${bzAt(S.agOut.back)} 回來`); sys(`你出門跑業務：${BIZ[k].n}・${BIZ_ACT[a]}（${dayTxt(d)}，花 ${c} 金）`);
  if (!offline && h && ['idle', 'rest', 'home'].includes(h.act) && !(typeof OW_ON !== 'undefined' && OW_ON) /* §H9-1a：他正要來找你，等一下會說「老闆出門了」 */ && chance(.5)) say(pickS([`${agName()}要出門啊？路上小心`, '你不在，我也會乖乖的啦', '帶點好吃的回來！']));
  closeMission(); renderAll(); }
function classGo(k){ if (bzAway()) { toast('你已經在外面了'); return; } const c = classCost(k); if (agLv(k) >= 7) return; if (S.gold < c) { toast('錢不夠'); return; }
  S.gold -= c; finAdd('biz', -c); S.agOut = { k:'class', sk:k, back:bzNow() + 1, d:1 }; sys(`你去上課：${AG_CLASS[k]}（24 小時，花 ${c} 金）`); closeMission(); renderAll(); }
function bizReturn(){ const o = S.agOut, h = H(); S.agOut = null; S.agSwap = 0;
  if (o.k === 'class') { agXp(o.sk, agXpNeed(agLv(o.sk)) * .4, true); ev('good', '上課', `${AG_CLASS[o.sk]}上完了，${AGN[o.sk]}經驗 +4 成`); renderAll(); return; }
  const b = bzS(o.k), B = BIZ[o.k], mul = (1 + agLv('ren') * .08) * (o.host ? 1.5 * ((S.office.lounge || 0) >= 3 ? 1.2 : 1) * ((S.office.guest || 0) >= 3 && ['noble', 'mer'].includes(o.k) ? 1.3 : 1) : 1) * (o.k === 'noble' && S.vault && S.vault.elf ? 1 + .3 * S.vault.elf.lv : 1) * (o.k === 'noble' && typeof stT === 'function' && stT('noble', 1) ? 1.3 : 1);
  b.v++; b.last = S.day;
  const g = ({ talk:4, wine:12, help:10 }[o.a] + (o.g ? 5 : 0)) * mul; b.a = clamp(b.a + g, 0, 100);
  if (o.k === 'out') b.oz = o.oz;   // 上次去的是哪一區的據點（drama.js「你去的地方」）
  if (o.k === 'out' && typeof outAdd === 'function') outAdd(o.oz || Math.max(1, Math.min(6, topZ())), g);   // 採集工分地區（12/15）：各區據點交情分開算；跑業務選了哪一區的據點就加那一區
  if (o.a === 'wine') { agXp('ren', 25); agXp('kou', 5); } if (o.a === 'help') { agXp('ren', 15); if (o.k !== 'under' && o.k !== 'mer' && (S.infamy || 0) > 0) S.infamy = Math.max(0, S.infamy - 2); } if (o.g) agXp('ren', 8);
  if (b.lost) { ev('warn', '跑業務', `${B.n}說：「${b.lost}最近常來我這裡喔。」`); b.lost = null; }
  if (o.a === 'wine' && chance(.4)) ev('good', '消息', pick([`應酬時聽說：${ZONES[Math.min(topZ(), bestSafeZone() + 1)].n}深處最近有強敵出沒`, `應酬時聽說：${pick(['金獅事務所', '銀月經紀社'])}最近在找新的勇者`, `應酬時聽說：${B.n}下個月可能有大案子`]));
  if (o.a !== 'talk') ev('good', '跑業務', `${B.n}・${BIZ_ACT[o.a]}回來了，交情變好了${o.g ? '（送了禮）' : ''}`);
  else { const t = bzTier(o.k), fl = famLv(b.v), nC = [1, ri(1, 2), 2, 3][fl] + (o.k === 'under' && typeof stT === 'function' && stT('under', 2) ? 1 : 0), got = []; let tryN = 0; S.bizBack = S.bizBack || [];   // v21.17（源-1）：照交情帶回 1～3 件
    for (let j = 0; j < nC; j++) { const c = bizMake(o.k, t); const nm0 = x => String(x.n || '').replace(/^[^：]*：/, ''), dup = x => nm0(x) === nm0(c); if (got.some(dup) || (tryN < 12 && [...(S.offers || []), ...(S.queue || []), ...(S.bizBack || []).map(e => e.c), ...(H() && H().mission ? [H().mission] : [])].some(dup))) { if (tryN++ < 12) j--; continue; } got.push(c);   /* v23.07（Duet v23.06 第 3 局 87-43：帶回來的跟布告欄、已接的同名，紀錄分不出是哪件）：跟板上、排好的、正在做的同名也重抽 */   // v21.70（檢查員）：抽到同名的重抽，帶回的件數跟寫的一樣
     
      try { if (typeof cellTag === 'function') cellTag(c); if (typeof tmMark === 'function') tmMark(c); } catch (er) { console.error(er); }   /* §G2 v22.90（檢查員）：帶回來就先算好加成，列表、小窗、出發卡同一個數字 */
      S.bizBack.push({ c, k:o.k, t, until:S.day + 3, rv:o.k !== 'under' && t < 2 && B.rv && !(S.tut && S.tut.on && !(S.tut.d || []).includes(5) && !S.bizRv1) && chance(.2) ? B.rv : null }); S.bizRv1 = 1; }   /* v21.45：教學開著時，第一次談回來的案子不出對手（不然兩顆按鈕是灰的，新手卡住） */
    agXp('yan', 8); ev('good', '跑業務', `從${B.n}帶回 ${got.length} 件案子：${got.map(c => `「${c.ag ? c.n : c.n.replace(/^[^：]*：/, '')}」`).join('、')}（3 個月內決定要不要接）`); }   /* v22.77（新手試玩：這裡寫「一般」、卡上寫「簡單」，以為是難度） */
  if (!offline && h && ['idle', 'rest', 'home'].includes(h.act) && chance(.4)) say(pickS(['你回來啦！', `${agName()}回來了！`, '外面好玩嗎？']));
  renderAll(); if (!offline && o.a === 'talk' && S.bizBack && S.bizBack.length) { const e = S.bizBack[S.bizBack.length - 1], f = () => { const i = (S.bizBack || []).indexOf(e); if (i >= 0) bizCasePop(i); }; if (S.q || DR || LFE || gateFight() || document.querySelector('#mission.on, #evp.on, #thea')) popCalm(f); /* 他正在問你、正在演：回答完再打開 */ else f(); } }
// ---------- 做案子（業-3 各對象案子種類表） ----------
const BZ_TM = [1, 1.4, 2.5];
const NITE_PER = 3;   // 夜裡的委託一晚大約打得到幾隻（20:00～02:00、夜行的怪比較硬）
function bzOffer(k, t, z, c, Dk, rk, name, more){ return snMark(bzOffer0(k, t, z, c, Dk, rk, name, more)); }   // 開到雪山以後，礦坑、海岸談回來的也照雪山的上限（sim.js snMark）
function bzOffer0(k, t, z, c, Dk, rk, name, more){ if (/護送|出巡|使節/.test(name)) c = 0;   /* v21.99（編-3 甲）：護送一律走這區第一層大路，到岔路口／下一區入口 */ const Z = ZONES[z], D = Math.round(cellD0(z, c));   /* v22.46：建議戰力照那一層；難的案子報酬照舊高（Dk 只算錢） */
  return Object.assign({ id:Math.round(S.day * 1000 + ri(0, 999)), z, cell:c, n:`${CELL_N[z][c]}：${name}`, D, days:z <= 1 ? ri(1, 2) : ri(2, 3), reward:Math.round(qRew(z) * Z.gold * 12 * 1.5 * qUp(z, Dk * BZ_TM[t] * rk) * ((k === 'mer' && typeof stT === 'function' && stT('mer', 1)) || (k === 'noble' && typeof stT === 'function' && stT('noble', 2)) ? 1.15 : 1)), biz:1, bizK:k, tier:t }, more || {}); }
// v21.99（開發者 12/15 選甲「跟著地區漲，比打怪少」）：不用打的案子不再是固定價，照他現在打的那區「第 1 層一件委託」算倍率（一定比打怪少）
const AG_K = { endorse:.8, smith:.8, coach:.8, variety:.8, banquet:.8, patrol:.6, bouncer:.6, guardWh:.8, graveWatch:.8, meet:.5, trial:.9, charity:.3 };
const agZ = k => k === 'mer' || k === 'noble' ? Math.max(1, bestSafeZone()) : bestSafeZone(), agBase = k => layerGold(agZ(k), 0);
function bzAg(k, t, ag, name){ const A = AGT[ag]; return { id:Math.round(S.day * 1000 + ri(0, 999)), ag, n:name, days:1, D:0, z:-1, fame:Math.round(A.fame * (1 + t * .5)), gold:Math.max(10, Math.round(agBase(k) * (AG_K[ag] || .6) * qUp(agZ(k), BZ_TM[t]) / 5) * 5), share:.3, biz:1, bizK:k, tier:t }; }
// v21.99（開發者 12/15 選甲「照那區委託算價」）：報酬＝素材賣價＋那區第 1 層一件委託；只收森林以後的素材（原本素材價 ×1.5～2，去王都談一次倒賠）
function bzPO(k, t){ const z = ri(Math.min(1, topZ()), topZ()), m = pick([matKey(z, ri(0, 3)), matKey(z, ri(0, 3)), 'g' + z + '_0', 'p' + z]), n = ri(3, 6) + t * 2;
  return { id:Math.round(S.day * 1000 + ri(0, 999)), po:1, mat:m, cnt:n, price:Math.round((matPrice(m) * n + layerGold(z, 0) * qUp(z, BZ_TM[t])) / 5) * 5, n:`採購單：${matName(m)} ×${n}`, bizK:k, tier:t }; }
// v21.99（任務重排，開發者 12/15）：公會板只剩討伐、採集；護送、救援、守衛、調查搬到跑業務（Q_MOVED，sim.js）；護送一律走第一層大路（編-3 甲）
// 新的五種（編-4b 甲）：夜裡才出來的怪（公會）、在最深那層守一夜（據點）、幫守門探路（公會）、少年跑腿（村民）、託付的事（委託頁，bye.js 那套）
const bzMovedOffer = (k, t, re, rk, z0) => { const L = qMoved(k, re).filter(x => z0 == null || (x[0] === z0 && (!caseHard(z0) || x[1] === 0)));   /* §F-區：公會、村民照挑好的區 */ if (!L.length) return null; const zs = k === 'noble' ? topZ() : bestSafeZone(), near = L.filter(x => x[0] <= zs + 1 && x[0] >= zs - 1), [z, c, n] = pick(near.length ? near : L);   /* 挑跟他現在差不多的區 */ return bzOffer(k, t, z, c, 1, rk || 1, qSeasonN(n)); };   // 檢查員：麥田照季節叫
const layerMon = (z, c) => { const r = MON2[z].find(x => x[1] === ['弱', '普通', '偏強', '強敵'][c]); return r ? r[0] : ZONES[z].mon; };
const scoutZ = () => { const L = []; for (let z = 0; z < 6; z++) if (zoneOpen(z) && cellOpen(z) >= 3 && !gateWon(z)) L.push(z); return L; };
// 守門打倒了，還沒去做的「偵察守門」收掉：排程、公會板、談回來還沒決定的、離線想接的、先放著的都收，不扣東西（第一二階段細跑 12/22；打贏那一刻叫，每次看排程時再叫一次，舊存檔也收得到）
function scoutDrop(){ const h = H(), dn = o => !!o && o.scout != null && gateWon(o.scout), had = (S.queue || []).filter(dn), pk = h && h.offMis && dn(h.offMis.o) ? h.offMis.o : null;
  S.queue = (S.queue || []).filter(o => !dn(o)); S.offers = (S.offers || []).filter(o => !dn(o)); if (pk) { h.offMis = null; had.push(pk); }
  S.wantQ = (S.wantQ || []).filter(x => !dn(x.o)); if (!document.querySelector('#mission.on')) S.bizBack = (S.bizBack || []).filter(e => !dn(e.c) || !had.push(e.c));   // 小卡開著時先不動，不然按下去會接到別件
  had.forEach(o => ev('', '委託', `守門已經打倒了，公會把「${o.n}」收回去`)); }
function bizMake(k, t){ if (typeof cnGigMake === 'function') { const g = cnGigMake(k, t); if (g) return g; }   /* §A2-5-2：大劇院的大型代言、綜藝通告 */ const top = topZ(), byTop = k === 'guild' || k === 'vil', zs = byTop ? caseZone() : clamp(safeZoneS() + (t ? ri(0, 1) : 0), 0, top), hard = byTop && caseHard(zs), deep = hard ? 0 : cellOpen(zs), cs = hard ? 0 : Math.min(cellOpen(zs), ri(0, 1) + t);   // §F-區（方絢 12/22）
  if (k === 'guild') { const ty = pick(['討伐', '採集', '護送', '救援', '調查', '強敵', '夜怪', ...(!hard && scoutZ().includes(zs) ? ['探路'] : [])]);
    if (ty === '強敵') return bzOffer(k, t, zs, deep, 1.4, 1.3, `清掉${CELL_N[zs][deep]}的強敵`);
    if (ty === '護送' || ty === '救援' || ty === '調查') { const o = bzMovedOffer(k, t, { '護送':/護送/, '救援':/救/, '調查':/調查/ }[ty], 1, zs); if (o) return o; }
    if (ty === '夜怪') { const m = layerMon(zs, cs), i = MON_NAMES[zs] ? MON_NAMES[zs].indexOf(m) : -1, nn = zs <= NIGHT_ZMAX && NIGHT_NM[zs] && i >= 0 ? NIGHT_NM[zs][i] : m;   // 小事 3 甲：名字用夜行版（草原、森林、荒地），原本的怪名記在 monN
      const o = bzOffer(k, t, zs, cs, 1, 1.3, `清掉夜裡出沒的${nn}`, { nite:1, monN:m }); o.nk = o.days * 4; o.days = Math.ceil(o.nk / NITE_PER); return o; };   // v22.53（盜賊試跑 B，開發者 12/17 選甲）：要打的隻數照原本，期限照「一晚打幾隻」算（一晚約 3 隻：原本 1 週→2 週、2 週→3 週）   // 20:00～02:00 在那層打
    if (ty === '探路') { const z = zs; return bzOffer(k, t, z, 3, 1, .5, `偵察${CELL_N[z][3]}的守門`, { scout:z }); }   // 看完知道守門多強
    return bzOffer(k, t, zs, cs, ty === '採集' ? .8 : 1, 1, ty === '採集' ? `採集${GATH_N[zs][1]}` : qSeasonN(pick(Q_LAYER[zs][cs]))); }
  if (k === 'vil') { const yg = youth(H()), ty = pick(['小委託', '代言', '介紹', '夜班', '夜班', '村裡', '守衛']);   // v21.17（源-1）：巡邏、守貨棧、顧場子、義賣、教練、試刀都從村民這邊談
    if (ty === '守衛') { const o = bzMovedOffer(k, t, /守/, 1, zs); if (o) return o; }
    if (ty === '夜班' && yg && zs === 0 && chance(.5)) { const e = pick([['幫麵包店到草原找回掉的籃子', 120], ['幫村裡的小孩去草原採花', 80]]);   // v21.99（編-4b）：少年跑腿，取代他還不能顧的場子
      return Object.assign(bzOffer(k, t, 0, 0, .6, 1, e[0]), { reward:e[1], fame:3, errand:1 }); }
    if (ty === '夜班') { const a = pick(yg ? ['patrol', 'guardWh'] : ['patrol', 'guardWh', 'bouncer']);   /* v21.50 少年：不派酒館顧場子 */ return bzAg(k, t, a, AGT[a].n); }
    if (ty === '村裡') { const a = pick(['charity', 'coach', 'smith']); return bzAg(k, t, a, AGT[a].n); }
    if (ty === '代言') return bzAg(k, t, 'endorse', `店家代言：${pick(['麵包店', '雜貨店', '裁縫店', '旅館'])}`);
    if (ty === '介紹') return Object.assign(bzAg(k, t, 'meet', `人脈介紹：${pick(['村長的晚餐會', '商人朋友的聚會', '神殿的祭典'])}`), { intro:1 });
    return bzOffer(k, t, zs, 0, .7, 1, pick([['找回走失的羊', '找回菜園邊掉的鋤頭', '幫忙找回送貨途中掉的包裹'], ['找回掉在森林的項鍊', '幫忙找回送貨途中掉的包裹']][zs] || ['幫忙找回送貨途中掉的包裹', '找回旅人掉的行李'])); }
  if (k === 'mer') { const ty = pick(['採購', '護送', '護送', '代言', '表演']); if (ty === '採購') return bzPO(k, t);
    if (ty === '表演') { const a = pick(['variety', 'trial']); return bzAg(k, t, a, AGT[a].n); }
    if (ty === '代言') return bzAg(k, t, 'endorse', `商會代言：${pick(['新口味麵包', '旅行背包', '耐用的皮靴', '王都的新藥水'])}`);
    const o = chance(.5) && bzMovedOffer(k, t, /護送/, 1.2); if (o) return o;
    return bzOffer(k, t, Math.max(1, zs), 0, 1, 1.2, '護送商會篷車'); }   // v21.99（編-5 甲）：王都的案子最少給森林的
  if (k === 'noble' && chance(.3)) return bzAg(k, t, 'banquet', AGT.banquet.n);   // v21.17：王都晚宴
  if (k === 'noble') { if (chance(.3)) { const o = bzMovedOffer(k, t, null, 2); if (o) return o; }   // v21.99：魔王城的調查、偵察
    const ty = pick([['公會指名', 1.1, 1.5], ['王室委託', 1.15, 2], ['跨國委託', 1.25, 2.4]]);
    return bzOffer(k, t, Math.max(1, top), Math.min(cellOpen(Math.max(1, top)), 1 + t), ty[1], ty[2], `${ty[0]}：${pick(['護送公主出巡', '守衛王室寶庫', '調查宮廷怪事', '護送使節團', '討伐邊境的魔獸群'])}`.replace(/^([^：]*)：/, '$1・')); }
  if (k === 'out' && chance(.3)) { const o = bzMovedOffer(k, t, /守/, 1.2); if (o) return o; }
  if (k === 'out' && chance(.3)) { const z = Math.max(1, ri(1, Math.max(1, top))), c = cellOpen(z);   // v21.99（編-4b）：在最深那層守一夜（20:00～05:00）
    return bzOffer(k, t, z, c, 1, 1.5, `守住${CELL_N[z][c]}一夜`, { nite:2 }); }
  if (k === 'out') { const z = Math.max(1, ri(1, Math.max(1, top))), c = cellOpen(z);
    return bzOffer(k, t, z, c, 1.3, 1.2, pick(['清掉附近的強敵', '守住據點一陣子', '探勘最深處'])); }
  if (topZ() >= 2 && chance(.35)) return bzAg(k, t, 'graveWatch', AGT.graveWatch.n);   // v21.17（夜-2）：墓園守夜（荒地開了才有）
  const ty = t === 2 ? pick(['送一箱不能打開的貨', '搶在別人前面打倒他要的怪']) : t === 1 ? pick(['扮成商隊的人去打聽', '把輸掉的東西贏回來', '表演賽放水']) : pick(['半夜送一箱貨', '幫兩家說和', '站門口撐場面']);
  return bzOffer(k, t, zs, cs, t === 2 ? 1.2 : .9, 2.5, ty.replace('：', '・'), { inf:[4, 7, 16][t] + ri(0, 2) }); }
// ---------- 談條件（業-4、經-3）：口才為底，交情、名聲、案子等級、熟悉、拿手的爭取加減 ----------
function askP(k, t, a){ const b = bzS(k); let p = 35 + (agLv('kou') - 2) * 6 + (b.a >= 70 ? 10 : 0) + (rankOf() >= 3 ? 5 : 0) + ((S.agDone || 0) >= 10 ? 5 : 0) - [0, 10, 25][t] + FAM_B[famLv(b.v)] + Math.min(5, (agS(), S.agAsk[a] || 0) * .5);
  if (k === 'under' || k === 'mer') p += (S.infamy || 0) >= 50 ? 5 : 0; return clamp(Math.round(p), 5, 95); }
const bestAsk = () => { agS(); const a = Object.keys(ASK).sort((x, y) => (S.agAsk[y] || 0) - (S.agAsk[x] || 0))[0]; return (S.agAsk[a] || 0) ? a : null; };
// v21.71（草圖甲）：他自己講適不適合；眼光 4 級以上才說得出原因，7 級以上講兩個
function fitSay(c){ const h = H(), y = agLv('yan'), bad = [], ok = [], d = c.D ? danger(ratio(h, misD(c))).i : -1;
  if (d >= 2) bad.push('這件對我來說太危險了。'); else if (d === 1) bad.push('有點硬，不過可以試試。'); else if (d === 0) ok.push(/清掉|討伐|打倒|趕走/.test(c.n) ? '這個我打得過。' : '這件我應付得來。');
  if (c.inf && hx(h, 'H') > .6) bad.push('這種事……我做了會很難受。');
  if (c.ag === 'endorse' && dw(h, 'independence')) bad.push('代言喔……有點丟臉。');
  if (c.ag === 'trial') bad.push('試新藥……會傷身體吧。');
  if (c.ag === 'variety' && hx(h, 'X') < .35) bad.push('上節目耍寶……我會很想逃走。');
  if (c.ag === 'meet' && hx(h, 'X') < .35) bad.push('跟很多人見面，我會很累。');
  if (/護送/.test(c.n) && (hasT(h, 'loyal') || hasT(h, 'careful'))) ok.push('護送我拿手，我很細心。');
  if (y < 4) return bad.length ? '好像有點難吧……' : d === 0 ? '這件應該沒問題。' /* v23.07（Duet v23.06 第 1 局：帶回卡「大概可以吧？」、出發前「輕鬆啦」） */ : '大概可以吧？';
  return [...bad, ...(bad.length ? [] : ok)].slice(0, y >= 7 ? 2 : 1).join('') || '這件可以啊。'; }
function eyeTxt(e){ const y = agLv('yan'), c = e.c; if (y < 5) return '';
  if (c.inf) return '這案子扯到地下，做了惡名會漲';
  if (e.rv && y >= 6) return `${e.rv}也在跟這位客戶談，要快`;
  return ''; }   // v21.71：「客戶在乎、做不到會扣錢」只有字沒有效果，拿掉（開發者看過草圖甲）
// ---------- 帶回來的案子小卡（K4-2c 甲第二張、經-4 第三張） ----------
let BZA = 'r';
// v21.71（開發者 12/13「太複雜，不清晰」→ 草圖甲）：第一張只看難不難、多久、報酬；按「先多要一點好處」才換到四種條件那張
const ASK_T = { r:'報酬多三成', s:'受傷的醫藥費客戶出', f:'做完多拿名聲', d:'期限多 2 個月' };
function bizCasePop(i, pg){ const e = (S.bizBack || [])[i], h = H(); if (!e) return; const c = e.c, B = BIZ[e.k], left = Math.max(0, e.until - S.day);
  if (pg && !c.po && !e.rv) { const warn = (bzS(e.k).push || 0) >= 2;
    return bzPop(`<div class="f16 bzw">挑一樣跟客戶要。沒談成也照樣接得到${warn ? `，但已經連兩次沒談成，再一次${B.n}會有點不高興` : ''}。</div>
      <div class="bzmo">${Object.keys(ASK_T).filter(a => (a !== 's' || c.D > 0 || c.ag === 'trial') && (!bzNb() || a === 'r') && (a !== 'r' || misPay(c, 1.3 * (c.ag ? c.gold || 0 : c.reward || 0)) > misPay(c)) /* §G7-1a：已經到這一區的上限，不給談多三成 */).map(a => `<button class="pb" data-bz="nego_${a}_${i}"><b>${a === 'f' ? `做完多 ${10 * (e.t + 1)} 名聲` : ASK_T[a]}</b><small>${askP(e.k, e.t, a)}% 談成</small></button>`).join('')}</div>
      <div class="bzbt one"><button class="pb" data-bz="case_${i}">‹ 不要了，回上一頁</button></div>`, '多要一點好處'); }
  const f = (n, v, cl = '') => `<div class="pb ns"><small>${n}</small><b class="${cl}">${v}</b></div>`, dg = c.D ? danger(ratio(h, misD(c))).i : -1;
  const facts = c.po ? f('要交', `${matName(c.mat)} ×${c.cnt}`) + f('倉庫有', `${matFree(c.mat)}`, matFree(c.mat) >= c.cnt ? 'cg' : 'cr') + f('報酬', `${fmt(c.price)} 金`)
    : (c.D ? f('困難度', ['簡單', '普通', '困難'][Math.min(2, dg)], ['cg', '', 'cr'][Math.min(2, dg)]) : '') + f('要多久', typeof misLen === 'function' ? misLen(H(), c) : `${c.days || 1} 週`)   /* §F1-10 v23.07：照隻數估 */  + f('報酬', `${fmt(misPay(c, c.reward || c.gold || 0))} 金`);   /* §G2-薪 v22.84：報酬整筆進事務所，不再寫你分多少（開發者「不用寫你分到」） */   // v21.72：外面清單寫的是你拿到的，這裡兩個都寫
  const eye = eyeTxt(e);
  const rvRow = e.rv ? `<div class="pb ns bzrv"><b>${esc(e.rv)}也在談這件，先選怎麼辦<span${TIPA('問號', '怎麼選', '拚交情：交情夠高就是你的。讓一點：報酬少一成，一定拿到。讓給他們：交情不掉。')}>${IC('問號', 2)}</span></b><div class="smt"><button class="pb" data-bz="rv_a_${i}">拚交情</button><button class="pb" data-bz="rv_b_${i}">讓一點</button><button class="pb" data-bz="rv_c_${i}">讓給他們</button></div></div>` : '';
  const body = c.po ? `<div class="f14 mu bzw">收下後 4 個月內交就好。</div><div class="bzbt"><button class="pb" data-bz="po_take_${i}">先收下</button><button class="pb au" data-bz="po_give_${i}" ${matFree(c.mat) >= c.cnt ? '' : 'disabled'}>現在交貨</button></div>`
    : `${pSay(h, fitSay(c))}${rvRow}<div class="bzbt one"><button class="pb au" data-bz="take_${i}" ${e.rv ? 'disabled' : ''}>接下這件</button><button class="pb" data-bz="more_${i}" ${e.rv ? 'disabled' : ''}>先多要一點好處 ›</button></div>`;
  bzPop(`<div class="bzhd bzhd2">${facImg(e.k, 44)}<div><b class="f18">${esc(c.n.replace(/^[^：]*：/, ''))}</b><small>${esc(B.n)}給的${e.t ? TIER_N[e.t] : ''}案子${c.z >= 0 && c.cell != null ? `・${CELL_N[c.z][c.cell]}` : ''}</small></div></div>
    <div class="bzf3">${facts}</div>${eye ? `<div class="pb ns bzeye">${esc(eye)}</div>` : ''}${body}`, `帶回來的案子・${left ? `${left} 個月內決定接不接` : '這個月內決定接不接'}`); }
function bzPop(html, t, ic = '任務'){ openPop(html, t, ic); const ok = $('popOk'); if (ok) ok.remove(); $('mBox').querySelectorAll('[data-bz]').forEach(b => b.onclick = e => { e.stopPropagation(); bizBtn(b.dataset.bz); }); }
function bizRival(i, w){ const e = S.bizBack[i], b = bzS(e.k); if (!e) return;
  if (w === 'a') { if (b.a >= 70 || chance(b.a / 100 + .25)) { ev('good', '搶客人', `你跟${BIZ[e.k].n}的交情夠，案子還是給你`); rvLog(`硬搶贏${e.rv}：「${e.c.n.replace(/^[^：]*：/, '')}」`); e.rv = null; } else { ev('warn', '搶客人', `「${e.c.n.replace(/^[^：]*：/, '')}」被${e.rv}拿走了`); rvLog(`「${e.c.n.replace(/^[^：]*：/, '')}」被${e.rv}搶走`); S.bizBack.splice(i, 1); closeMission(); renderAll(); return; } }
  if (w === 'b') { { const cp = misCap(e.c) && misPay(e.c) < (e.c.ag ? e.c.gold : earnG(e.c.reward || 0)); if (cp) { const k = misPay(e.c) / (e.c.ag ? e.c.gold : earnG(e.c.reward)); e.c.reward = (e.c.reward || 0) * k; e.c.gold = (e.c.gold || 0) * k; } } /* §G7-1a：超過上限的先壓到上限，再少一成 */ rvLog(`降價一成，${e.rv}放手：「${e.c.n.replace(/^[^：]*：/, '')}」`); e.c.reward = Math.round((e.c.reward || 0) * .9); e.c.gold = Math.round((e.c.gold || 0) * .9); e.rv = null; }
  if (w === 'c') { ev('warn', '搶客人', `你把「${e.c.n.replace(/^[^：]*：/, '')}」讓給${e.rv}了`); rvLog(`「${e.c.n.replace(/^[^：]*：/, '')}」讓給${e.rv}`); S.bizBack.splice(i, 1); closeMission(); renderAll(); return; }
  bizCasePop(i); }
function bizTake(i, nego){ const e = S.bizBack[i]; if (!e) return; const c = e.c, b = bzS(e.k), h = H(); if (c.scout != null && gateWon(c.scout)) { closeMission(); scoutDrop(); renderAll(); return; }
  try { if (typeof cellTag === 'function') cellTag(c); if (typeof tmMark === 'function') tmMark(c); } catch (er) { console.error(er); }   // §G2 v22.90（Duet v22.89 第 1 局：談來的護送卡上寫 211，做完拿 274）：限時、哪一層的加成先算好，談條件、出發前卡都照算好的寫
  if (nego) { const a = BZA, p = askP(e.k, e.t, a) / 100, r0 = c.ag ? c.gold : c.reward; agS(); S.agAsk[a] = (S.agAsk[a] || 0) + 1;
    if (chance(p)) { agXp('kou', 25); b.push = 0;
      if (a === 'r') { if (c.reward) c.reward = Math.round(c.reward * 1.3); if (c.gold) c.gold = Math.round(c.gold * 1.3); } if (a === 's') c.safe = 1; if (a === 'f') c.fameX = 1; if (a === 'd') e.until += 2;
      ev('good', '談條件', `談成了：${ASK_T[a]}`); toast(`談成了：${ASK_T[a]}`); c.nego = { ok:1, t:ASK_T[a], r0, r1:c.ag ? c.gold : c.reward }; }   /* v22.83（AI 試跑 v22.80 第 86 步：只看到數字變，看不出談成了）：出發前那張卡最上面寫大字 */
    else { c.nego = { ok:0 }; toast(`沒談成，照原本的條件接${(b.push || 0) >= 2 ? `。${BIZ[e.k].n}有點不高興` : ''}`); agXp('kou', 10); b.push = (b.push || 0) + 1; if (b.push >= 3) { b.a = Math.max(0, b.a - 3); b.push = 0; ev('warn', '談條件', `連著硬爭取，${BIZ[e.k].n}有點不高興`); } else ev('warn', '談條件', '沒談成，照原本的條件接'); } }
  S.bizBack.splice(i, 1); c.until = Math.max(S.day + 1, e.until);
  if (c.intro) { const o = pick(BIZ_K.filter(k => k !== e.k && !bzLock(k))); if (o) { bzS(o).a = clamp(bzS(o).a + 8, 0, 100); ev('good', '人脈', `透過介紹，跟${BIZ[o].n}的交情變好了`); } }
  if (e.t === 2 && (e.k === 'mer' || e.k === 'noble') && !S.ugKnow && chance(.3)) { S.ugKnow = 1; ev('warn', '門路', `${BIZ[e.k].n}的客人私下跟你說：「有些事，可以找酒館後面的人。」`); }
  if (c.ag) S.agTasks.push(c); else S.offers.push(c);
  closeMission(); renderAll(); setTimeout(() => openMission(c), 60); }
function poTake(i, give){ const e = S.bizBack[i]; if (!e) return; const c = e.c; S.bizBack.splice(i, 1); c.until = S.day + 4; S.po = S.po || []; S.po.push(c);
  if (give) poGive(S.po.length - 1); else { ev('good', '採購單', `收下商會的採購單：${matName(c.mat)} ×${c.cnt}`); closeMission(); renderAll(); } }
function poGive(i){ const c = (S.po || [])[i]; if (!c) return; if (matFree(c.mat) < c.cnt) { toast('倉庫的不夠'); return; }   // §K4-券：掉寶券多掉的不能交
  { const x = matNs(c.mat); matTake(c.mat, c.cnt); if (x) S.mns[c.mat] = x; } S.gold += c.price; finAdd('cut', c.price);   /* v23.04：採購單也是委託，算委託報酬 */ S.po.splice(i, 1); bzS('mer').a = clamp(bzS('mer').a + 4, 0, 100);
  ev('good', '採購單', `交了 ${matName(c.mat)} ×${c.cnt}，商會付了 ${fmt(c.price)} 金`); closeMission(); renderAll(); }
function poPop(){ const L = S.po || [];
  bzPop(L.length ? L.map((c, i) => `<div class="pb ns bzpo">${typeof matImgTag === 'function' ? matImgTag(c.mat, 32) : ''}<div><b>${esc(matName(c.mat))} ×${c.cnt}</b><small>${fmt(c.price)} 金・剩 ${Math.max(0, c.until - S.day)} 個月・倉庫有 ${matFree(c.mat)}</small></div><button class="pb au" data-bz="po_g_${i}" ${matFree(c.mat) >= c.cnt ? '' : 'disabled'}>交貨</button></div>`).join('') : '<div class="f14 mu" style="text-align:center">現在沒有採購單。跟商會打好交情，商會會下單收購素材</div>', '商會採購單', '商隊'); }
// ---------- 按鈕 ----------
let BZSEL = { k:'guild', a:'talk', g:0 };
// v22.70（開發者 12/19 選「兩段都只留要按的」）：教學期間業務只列公會、只能談案子、走路去，多要好處只留報酬多三成；其他的教學結束後跳翻頁卡「業務還能做更多」（ui.js FEAT id 22）才出現
const bzNb = () => typeof featOn === 'function' && !featOn('bzx');
function bizBtn(v){ const p = v.split('_');
  if (p[0] === 'voice') { S.agVoice = p[1]; renderSheet(); return; }   // v20.90：我的資料 › 經紀人 改說話風格
  if (p[0] === 'k') { if (BZSEL.k !== p[1]) BZSEL = { k:p[1], a:'talk', g:0 }; bzWho(); return; }
  if (p[0] === 'a') { BZSEL.a = p[1]; BZSEL.aw = 0; bzWho(); return; }
  if (p[0] === 'gift') { BZSEL.g = BZSEL.g ? 0 : 1; bzWho(); return; }
  if (p[0] === 'ugdone') { ugDonePop(); return; }
  if (p[0] === 'ugquit') { openPop(`<div class="bzqt">他們不會白白放你走，要從三種裡選一種：<br>・付 ${fmt(quitCost())} 金<br>・再做最後一件檯面下的案子<br>・直接翻臉：名聲少 100、惡名多 10</div><button class="smb" data-bz="ugquit2">去跟他們說</button><button class="sml" data-bz="k_under"><b>‹ 先不要</b></button>`, '跟他們斷絕往來', IC('任務', 2), true, 1); bzPopB(); return; }   // 說出口就要選一種，先講清楚代價
  if (p[0] === 'ugquit2') { closeMission(); if (!quitUnderworld()) toast('現在不行，先回覆其他事'); renderAll(); return; }
  if (p[0] === 'go') { bizGo(BZSEL.k, BZSEL.a, BZSEL.g); return; }
  if (p[0] === 'case') { bizCasePop(+p[1]); return; }
  if (p[0] === 'more') { bizCasePop(+p[1], 1); return; }
  if (p[0] === 'take') { bizTake(+p[1], false); return; }
  if (p[0] === 'nego') { BZA = p[1]; bizTake(+p[2], true); return; }
  if (p[0] === 'rv') { bizRival(+p[2], p[1]); return; }
  if (p[0] === 'po') { if (p[1] === 'take') poTake(+p[2], false); else if (p[1] === 'give') poTake(+p[2], true); else if (p[1] === 'g') poGive(+p[2]); else poPop(); return; }
  if (p[0] === 'cls') { classPop(p[1]); return; }
  if (p[0] === 'clsgo') { classGo(p[1]); return; }
  if (p[0] === 'no') { closeMission(); return; }
  if (p[0] === 'asks') { asksPop(); return; }
  if (p[0] === 'all6') { all6Pop(); return; }
  if (p[0] === 'clue') { if (typeof stPop === 'function') stPop(p[1]); else cluePop(p[1]); return; }
  if (p[0] === 'clueall') { stAllPop(); return; }
  if (p[0] === 'famgo') { if (bzLock(p[1])) { toast(`${BIZ[p[1]].n}：${bzLock(p[1])}`); return; } openSheet('quest', 'biz'); if (!S.agOut) bizBtn('k_' + p[1]); return; }   // v21.01：我的資料「跟誰打交道」點了跳跑業務
  if (p[0] === 'goclue') { closeMission(); openSheet('quest', 'biz'); if (!S.agOut) bizBtn('k_' + p[1]); return; }
  if (p[0] === 'ugk') { if (p[1] === 'y') { S.ugKnow = 1; ev('warn', '門路', `${H().name}說的那些人，晚上在酒館後面`); } else addMsg('me', '當作沒聽到'); closeMission(); renderAll(); return; } }
function bizBind(B){ B.querySelectorAll('[data-bz]').forEach(b => b.onclick = () => bizBtn(b.dataset.bz)); }
// ---------- 案子 → 跑業務（K4-2c 甲：一頁選完就出發） ----------
// v21.70（開發者 12/13「這個頁面看不太懂」→ 草圖甲）：三種各一行寫清楚；還不能找的收成一小段；人在外面時只寫在哪、多久回來、帶回什麼
function bzBring(k){ const t = bzTier(k), n = [1, '1～2', 2, 3][famLv(bzS(k).v + 1)], x = k === 'under' && typeof stT === 'function' && stT('under', 2) ? 1 : 0; return `${x ? (typeof n === 'number' ? n + x : '2～3') : n} 件${t ? TIER_N[t] : ''}案子`; }   // 件數跟 bizReturn 同一套算法（回來時去過的次數會先加 1）
// v21.85（開發者 12/13「合在一起」，草圖「跑業務頁簡化」）：第一頁只選找誰，點了才跳小卡選做什麼、要不要帶禮、出發；「地下門路」那頁併進「地下勢力」的小卡
const BZ_G = { guild:'討伐、護送、救援、調查、夜裡的怪', vil:'小委託、守衛、代言、夜班', mer:'採購單、護送篷車商隊', out:'清強敵、守據點、守一夜', noble:'指名、王室委託、魔王城調查',   /* v21.99 任務重排 */ under:'臥底、運貨，惡名會漲' };
const ugKnown = () => !!(S.ugKnow || S.underworld);
const bzShow = k => !bzLock(k) || !(k === 'out' && !zgOn('case') || k === 'mer' && !zgOn('mer')) /* §K0-3：還沒輪到的先不列 */ && (k === 'under' ? ugKnown() : k === 'noble' && rankOf() >= 8 || k === 'mer' && rankOf() >= 4 || bzS(k).v > 0);   /* v21.99（編-5-1 乙）：等級到了、只差森林沒開的商會也列出來，灰掉寫原因 */   // 認識了但暫時不理你的也要列，寫為什麼
function bizView(h){ agS(); const o = S.agOut;
  const back = (S.bizBack || []).map((e, i) => `<button class="pb ns bzbk" data-bz="case_${i}">${facImg(e.k, 28)}<b>${esc(e.c.n.replace(/^[^：]*：/, ''))}</b><small>剩 ${Math.max(0, e.until - S.day)} 個月決定 ›</small></button>`).join(''), backH = (typeof cbRow === 'function' ? cbRow() : '') /* §A2-5-1：租王都分部、補清房租，放最上面 */ + (back ? `<div class="bzbks">${back}</div>` : '');
  const ks = BIZ_K.filter(k => bzShow(k) && (!bzNb() || k === 'guild')), poN = bzNb() ? 0 : (S.po || []).length, po = poN ? `<button class="pb ns bzpol bzpol2" data-bz="po_list">商會採購單 ${poN} 張 ›</button>` : '';
  const row = k => { const l = bzLock(k), f = famLv(bzS(k).v), tap = !o || k === 'under', in_ = `${facImg(k, 40, !!l)}<span class="bzpn"><b>${BIZ[k].n}</b><small>${l || BZ_G[k]}</small></span><span class="pb ns etag bzt bzf${f}"${famTip(k, f)}>${FAM_N[f]}${famQ()}</span>${tap ? '<i>›</i>' : ''}`;
    return tap ? `<button class="pb ns bzp${l ? ' off' : ''}" data-bz="k_${k}">${in_}</button>` : `<div class="pb ns bzp">${in_}</div>`; };
  const more = ['mer', 'out', 'noble'].some(k => !bzShow(k)), kOff = ks.filter(k => bzLock(k)), list = ks.filter(k => !bzLock(k)).map(row).join('') + (kOff.length ? `<div class="cklk">${IC('鎖', 1)} 暫時談不了</div>${kOff.map(row).join('')}` : '');   // v22.27（介面整理 ②）：暫時談不了的（灰掉、寫原因）排到最下面「🔒」那條線下面
  if (o) { const cl = o.k === 'class', left = dayTxt(Math.max(0, o.back - bzNow()));
    return `${backH}${astRow()}<div class="pb ns ofc bzaw">${cl ? '' : facImg(o.k, 52)}<div><b>${cl ? `你正在上課：${AG_CLASS[o.sk]}` : o.a === 'help' ? `你正在幫${BIZ[o.k].n}的忙` : `你正在跟${BIZ[o.k].n}${BIZ_ACT[o.a]}`}</b><span>${bzAt(o.back)} 回來，${cl ? `${AGN[o.sk]}會變好` : o.a === 'talk' ? `帶回 ${bzBring(o.k)}` : '交情會變好'}</span></div></div>
      ${o.a === 'talk' ? '<div class="f14 mu bznt">回來時會跳出談到的案子，再決定要不要接。</div>' : ''}
      <div class="f14 mu bzsec">跟誰熟不熟</div>${list}${po}`; }   // v22.33（開發者 12/16 說明搬進右上「？」）：「越熟帶回越多」「出門不能當面說話」搬進說明
  return `${backH}${astRow()}${list}${po}`; }   // v22.33：「會認識更多人」搬進右上「？」
function bzWho(){ const k = BZSEL.k, o = S.agOut, l = bzLock(k), B = BIZ[k], ic = IC('任務', 2); let h = '';
  if (k === 'under' && ugKnown()) { const v = Math.round(S.infamy || 0), n = ugList().length;
    h += `<div class="bzug"><div><span>惡名 ${v}／100</span><em class="${v >= 60 ? 'cr' : ''}">${v >= 60 ? '惡名昭彰' : v >= 30 ? '小有惡名' : v ? '有些傳聞' : '乾乾淨淨'}</em></div><span class="pbar t8ib"><i style="width:${clamp(v, 0, 100)}%"></i></span>${v >= 70 ? '<small>貴族不跟你往來，王國可能來查帳</small>' : v >= 60 ? '<small>事務所稱號變成地下版本了。到 70，貴族就不跟你往來</small>' : v >= 45 ? '<small>到 60，事務所稱號會變成地下版本</small>' : v ? '<small>不再做壞事，惡名會慢慢降</small>' : ''}</div>
      <button class="sml" data-bz="ugdone"><b>做過的地下案子</b><span>${n ? `${n} 件 ›` : '還沒有 ›'}</span></button>
      ${S.underworld ? `<button class="sml" data-bz="ugquit" ${S.q ? 'disabled' : ''}><b>跟他們斷絕往來</b><span>${S.q ? '先回覆其他事' : S.ugSkip ? `連續 ${S.ugSkip} 次沒接案 ›` : '›'}</span></button>${S.ugSkip ? '<div class="smno bzwn">一直不接，他們會來門口搗蛋</div>' : ''}` : ''}`; }
  if (l) h += `<div class="smno">${l}${k === 'noble' && (S.infamy || 0) >= 70 ? '<br>惡名會慢慢降，降到 70 以下就會再理你' : ''}</div>`;
  else if (o) h += '<div class="smno">你現在在外面，回來才能再出門</div>';
  else { if (BZSEL.a === 'talk' && !astOk()) { BZSEL.a = 'wine'; BZSEL.aw = 1; } else if (BZSEL.aw && astOk()) { BZSEL.a = 'talk'; BZSEL.aw = 0; }   /* §F2-體力：用完了先幫你選應酬，補到了選回談案子（自己選過的不動） */
    const gf = Math.round(B.cost[1] / 2), tot = bzCost(k, BZSEL.a, BZSEL.g), host = bzHost(k, BZSEL.a), txt = { talk:`帶 ${bzBring(k)}回來`, wine:'交情漲最多', help:`交情變好${['under', 'mer'].includes(k) ? '' : '、惡名變少'}` };
    h += (typeof agModeRow === 'function' ? agModeRow(k) : '') + Object.keys(BIZ_ACT).map(a => { const c = typeof agActCost === 'function' ? agActCost(k, a) : bzCost(k, a, 0); const no = a === 'talk' && !astOk(); return `<button class="sml bzac${BZSEL.a === a ? ' on' : ''}${no ? ' astw' : ''}" data-bz="a_${a}" ${no ? 'disabled' : ''}><b>${BIZ_ACT[a]}<small>${no ? `你的體力用完了，${astNo()}` : txt[a]}${a === 'talk' && !no && S.ast ? '<br>用你 1 格體力' : ''}</small></b><span>${typeof agTimeTxt === 'function' ? agTimeTxt(k, a) : bzHost(k, a) ? '不用出門' : dayTxt(bzDays(k, a))}<br>${c ? `${fmt(c)} 金` : '不用錢'}${vsNote(k, a)}</span></button>`; }).join('')
      + `<button class="sml bzgi${BZSEL.g ? ' on' : ''}" data-bz="gift"><i>${BZSEL.g ? '✓' : ''}</i><b>多帶一份禮，交情多漲</b><span>＋${fmt(gf)} 金</span></button>
      ${typeof agNextBtn === 'function' && !host ? agNextBtn(k) : `<button class="smb" data-bz="go" ${S.gold < tot ? 'disabled' : ''}>${S.gold < tot ? `錢不夠，要 ${gIC(fmt(tot))}` : `${host ? '請他們來住一晚' : '出發'}${tot ? ` ${gIC(fmt(tot))}` : ''}`}</button>`}`; }
  openPop(h, `去找${B.n}`, ic, true, 1); bzPopB(); }
const ugList = () => (S.qDone || []).filter(x => x.ug || x.bz === 'under').slice().reverse();
function ugDonePop(){ const ug = ugList(), ac = (S.accomp || []).slice().reverse();
  openPop(`<div class="bzscr">${ug.length ? ug.map(t8Done).join('') : t8Empty('還沒有')}${ac.length ? t8Sec('做過的事') + `<div class="pb ofc t8l">${ac.map(x => `<div><small class="mu">${ym(x.d)}</small><span class="f14">${esc(x.t)}</span></div>`).join('')}</div>` : ''}</div><button class="sml" data-bz="k_under"><b>‹ 回上一頁</b></button>`, '做過的地下案子', IC('任務', 2), true, 1); bzPopB(); }
const bzPopB = () => $('mBox').querySelectorAll('[data-bz]').forEach(b => b.onclick = e => { e.stopPropagation(); bizBtn(b.dataset.bz); });
// ---------- 經紀人資料（點左上你的小頭像；經-4 第一張） ----------
function agentView(){ agS(); const yrs = Math.floor(S.day / 12) + 1;
  const row = k => { const [lv, xp] = S.ag[k], n = agXpNeed(lv), on = lv >= 10 ? 10 : Math.floor(xp / n * 10);
    return `<div class="agr"><span class="pb ns agl">${AGN[k]} ${lv}</span><span class="agb">${Array.from({ length:10 }, (_, i) => `<i class="${i < on ? 'on' : ''}"></i>`).join('')}</span>${lv >= 7 ? '<small>只能實際做</small>' : `<button class="pb ns" data-bz="cls_${k}">上課 ›</button>`}</div>`; };
  const fam = ['guild', 'vil', 'mer', 'out'].filter(k => !topZ() || zgOn(k === 'out' ? 'case' : k) || !['mer', 'out'].includes(k)) /* §K0-3 */.map(k => { const f = famLv(bzS(k).v); return `<button class="pb ns agf" data-bz="famgo_${k}">${facImg(k, 36, !!bzLock(k))}<small>${k === 'out' ? '據點' : BIZ[k].n}</small><span class="pb ns etag ${FAM_C[f]}"${famTip(k, f)}>${FAM_N[f]}${famQ()}</span></button>`; }).join('');   // v21.01（開發者 12/8「點擊那些打交道的資訊，應該要轉換到交際的那一頁」）：點了跳到 交際（跑業務），選好那個對象
  const ba = bestAsk();
  return `<div class="pb ns ofc aghd agc ag2"><canvas id="agcv" width="72" height="72"></canvas><div><span><b class="f22">${esc(agName())}</b> <small>${esc(S.agRace)}・以前當過${esc(S.agWas)}</small></span><small>帶過 ${S.gen} 位勇者・現在第 ${yrs} 年</small></div></div>
    <div class="pb ns ofc agc ag2 agst2"><span class="f14 mu" title="只影響你說話的口氣">說話風格</span><div class="agvo">${Object.keys(AG_VOICE).map(k => `<button class="pb ns${agVoice() === k ? ' on' : ''}" data-bz="voice_${k}">${AG_VOICE[k]}</button>`).join('')}</div></div>
    <div class="pb ns ofc agc ag2"><div class="f14 mu">你的能力</div>${(typeof AG_K4 !== 'undefined' ? AG_K4 : ['kou', 'ren', 'yan']).map(row).join('')}</div>${typeof agHorseCard === 'function' ? agHorseCard() : ''}
    <div class="pb ns ofc agc ag2"><div class="f14 mu">跟誰打交道越多次，就跟他越熟</div><div class="agfs">${fam}</div></div>`; }   // v21.01（開發者 12/8「這兩行不用顯示」）：拿掉「拿手的爭取」「全部 6 個對象」
// v20.23（選單 › 經紀人 › 上課）：三種能力各一張卡，點「去上課」跳原本的上課小卡
function classView(){ agS(); const o = S.agOut;
  return (o && o.k === 'class' ? `<div class="pb ns ofc f16 bzout">你在上課：${AG_CLASS[o.sk]}，還要 ${dayTxt(Math.max(0, o.back - bzNow()))}，${bzAt(o.back)} 回來</div>` : '') + (typeof AG_K4 !== 'undefined' ? AG_K4 : ['kou', 'ren', 'yan']).map(k => { const [lv, xp] = S.ag[k], n = agXpNeed(lv), on = lv >= 10 ? 10 : Math.floor(xp / n * 10), c = classCost(k);
    return `<div class="pb ns ofc agc clsc"><div class="agr"><span class="pb ns agl">${AGN[k]} ${lv}</span><span class="agb">${Array.from({ length:10 }, (_, i) => `<i class="${i < on ? 'on' : ''}"></i>`).join('')}</span></div>
      <div class="clsr"><span><b class="f16">${AG_CLASS[k]}</b><small>24 小時・${fmt(c)} 金・經驗 +4 成</small></span>${lv >= 7 ? '<small class="mu">6 級以上只能實際去做</small>' : `<button class="pb ns" data-bz="cls_${k}" ${bzAway() ? 'disabled' : ''}>去上課 ›</button>`}</div></div>`; }).join('') + `<div class="f14 mu bzc">上課只算到 6 級；之後要實際去${'談、交朋友、看人、走路'}才會再長</div>`; }
function agentDraw(){ const c = $('agcv'); if (!c) return; try { const g = c.getContext('2d'); alFace(g, 72); } catch (e) {} }
function classPop(k){ const lv = agLv(k), c = classCost(k);
  bzPop(`<div class="pb ofc mtb"><div><span>得到</span><b>${AGN[k]}經驗 +40%（一條的四成）</b></div><div><span>花費</span><b>${fmt(c)} 金（事務所付）</b></div><div><span>要多久</span><b>1 週，這週你不在事務所</b></div><div><span>上限</span><b>只算到 6 級，之後要實際去${k === 'kou' ? '談' : k === 'ren' ? '交朋友' : k === 'spd' ? '走' : '看'}</b></div></div>
    <div class="bzbt"><button class="pb au" data-bz="clsgo_${k}" ${bzAway() || S.gold < c || lv >= 7 ? 'disabled' : ''}>去上課</button><button class="pb" data-bz="no">先不要</button></div>`, `${AGN[k]}：${AG_CLASS[k]}`, '說明書'); }
function asksPop(){ agS(); bzPop(`<div class="pb ofc mtb">${Object.keys(ASK).map(a => `<div><span>${ASK[a][0]}</span><b>談過 ${S.agAsk[a] || 0} 次（談成機會 +${Math.min(5, (S.agAsk[a] || 0) * .5)}%）</b></div>`).join('')}</div><div class="f14 mu bzc">同一種爭取談越多次越拿手，最多 +5%</div>`, '拿手的爭取', '說話'); }
function all6Pop(){ bzPop(`<div class="pb ofc mtb">${BIZ_K.map(k => { const b = bzS(k), l = bzLock(k); return `<div><span>${BIZ[k].n}</span><b>${l ? l : `${FAM_N[famLv(b.v)]}・拿得到${TIER_N[bzTier(k)]}・去過 ${b.v} 次`}</b></div>`; }).join('')}</div>`, '全部 6 個對象', '人際'); }
// ---------- 案子 → 案件簿＝線索板（K4-2d 甲）；故事線內容還在寫，先只有問號 ----------
const CLUE = [['mer', '消失的商隊', 4], ['vil', '鐵匠的秘密', 3], ['guild', '被遺忘的勇者', 5], ['out', '最深處的聲音', 4], ['noble', '精靈伯爵的請託', 5], ['under', '雙面人', 4]];
function clueView(){ return `<div class="pb ns clb">${CLUE.map(([k, n, ch]) => { const l = bzLock(k), s = typeof stS === 'function' ? stS(k) : { ch:0 }, D = typeof STORY !== 'undefined' ? STORY[k] : null, seen = s.ch || s.on || (s.ends || []).length;
    const nc = s.bk ? s.bk.c || 0 : s.ch;   /* §故-2-3-演：結尾還沒演，先不亮燈、不寫結局 */ const done = D && nc >= D.ch.length, tag = s.bk || s.op || s.dq ? '在等你' : done ? `結局：${ST_END[k][s.end]}` : s.on ? '委託來了' : s.ch ? `第 ${s.ch + 1} 章等待中` : l ? '還不能接' : '還沒開始';   // v21.20：故事線做進遊戲
    return `<button class="pb ns clc k-${k}${l && !seen ? ' off' : ''}" data-bz="clue_${k}"><i class="clp"></i><span class="pb ns clic">${facImg(k, 32, !!l && !seen)}</span><span class="clt"><b>${seen ? esc(n) : '？？？'}</b><small>${BIZ[k].n}</small></span><span class="clch">${Array.from({ length:ch }, (_, i) => `<i${i < nc ? ' class="on"' : ''}></i>`).join('')}</span><span class="pb ns clst ${done ? 'y' : seen ? 'b' : l ? 'g' : 'w'}">${tag}</span></button>`; }).join('')}</div>
  ${typeof stAll6 === 'function' && stAll6() ? `<button class="pb ns ofc stall" data-bz="clueall">把線索拼起來 ›</button>` : ''}`; }   // v22.33：「越熟越遠會送來下一章」搬進右上「？」
function cluePop(k){ const C = CLUE.find(x => x[0] === k), l = bzLock(k);
  bzPop(`<div class="pb ofc mtb">${Array.from({ length:C[2] }, (_, i) => `<div><span>第 ${i + 1} 章</span><b>${i === 0 ? (l ? `${l}` : `要：跟${BIZ[k].n}「熟悉」，拿得到機密案`) : '？'}</b></div>`).join('')}<div><span>結局</span><b>？？？</b></div></div>
    <div class="bzbt"><button class="pb au" data-bz="goclue_${k}" ${l ? 'disabled' : ''}>去跑業務找${BIZ[k].n}</button></div>`, `？？？・${BIZ[k].n}`, '問號'); }
// ---------- 每天、每小時：回來、搶客人、熟悉變淡、採購單、地下門路 ----------
function bizTick(){ if (!S || !H()) return;
  if (S.agOut && bzNow() >= S.agOut.back) bizReturn();
  if (S.bzDay === S.day) return; S.bzDay = S.day; const h = H();
  S.bizBack = (S.bizBack || []).filter(e => { if (S.day < e.until) return true; ev('warn', '跑業務', `「${e.c.n.replace(/^[^：]*：/, '')}」沒決定，客戶找別人了（交情不掉）`); return false; });
  S.offers = (S.offers || []).filter(o => !(o.biz || o.vg) || !o.until || S.day < o.until); S.agTasks = (S.agTasks || []).filter(o => !o.biz || !o.until || S.day < o.until);
  S.po = (S.po || []).filter(c => { if (S.day < c.until) return true; bzS('mer').a = Math.max(0, bzS('mer').a - 3); ev('warn', '採購單', `${matName(c.mat)}的採購單過期了，商會有點失望`); return false; });
  BIZ_K.forEach(k => { const b = bzS(k), B = BIZ[k];
    if (b.v && S.day - b.last > 12 && S.day % 6 === 0) b.v = Math.max(0, b.v - 1);   // 很久沒去會慢慢生疏
    if (B.rv && b.v && !b.lost && S.day - b.last >= 6 && b.a > 0 && chance(.12)) { const t = bzTier(k), lo = [0, 35, 70][t]; b.a = t ? Math.max(lo - 8, b.a - 15) : Math.max(0, b.a - 6); b.lost = B.rv; rvLog(`${B.rv}去找${B.n}拉關係，交情掉了`); if (k === 'out' && typeof outAdd === 'function') { const zs = Object.keys(S.safe || {}).filter(z => +z >= 1); outAdd(zs.length ? pick(zs) : Math.max(1, topZ()), -10); }   /* 採集工分地區（12/15）：對手去拉某一區的據點 */   // 對-2：很久沒顧，對手來拉；最多掉一級
      if ((S.office.intel || 0) >= 3) ev('warn', '情報', `聽說${B.rv}最近常去找${B.n}`); } });
  if (rankOf() >= 4 && bzS('mer').a >= 30 && (S.po || []).length < 3 && chance(.06)) { const c = bzPO('mer', 0); c.until = S.day + 4; S.po = S.po || []; S.po.push(c); ev('good', '採購單', `商會派人送來採購單：${matName(c.mat)} ×${c.cnt}（${fmt(c.price)} 金）`); }
  if (!S.ugKnow) { if (S.underworld) S.ugKnow = 1;
    else { const t = npc('tao'); if (t && t.alive && t.aff >= 70 && chance(.04)) { S.ugKnow = 1; ev('warn', '門路', `酒館的${t.name}壓低聲音說：「晚上要找人辦事，就敲後面那扇門。」`); }
      else if ((S.office.intel || 0) >= 1 && chance(.02 + .01 * facEf('intel'))) { S.ugKnow = 1; ev('warn', '門路', '情報站打聽到：晚上酒館後面有人在接不乾淨的案子'); }   // v22.10（開發者 12/15「依建議」）：助理去酒館打聽改由情報站，有蓋就有機會，越高越容易
      else if (!offline && h && hx(h, 'H') < .35 && h.wallet < 100 && chance(.03) && !$('mission').classList.contains('on')) bzPop(`${pSay(h, '老闆，我認識一些人……錢很好賺，就是不太乾淨。要我幫你牽線嗎？')}<div class="bzbt"><button class="pb" data-bz="ugk_n">當作沒聽到</button><button class="pb au" data-bz="ugk_y">先知道也好</button></div>`, '門路', '問號'); } } }
// 案子做完（map.js resolveMission 呼叫）
function bizAfter(h, o, win){ if (o.ag && vsBiz(o) && !(o.res && o.res.why === 'quit')) win ? gvPaid(o) : gvFail(o, 'lose');   /* §F3-發-貴、地：晚宴、守夜；要打的在 sim.js 已經算過 */ const b = bzS(o.bizK || 'guild'), nm = (o.n || '').replace(/^[^：]*：/, '');
  if (win && typeof vaultAdd === 'function') { if (o.tier === 2) vaultAdd({ noble:'elf', mer:'mscale', under:'crystal' }[o.bizK] || '', true); if (o.bizK === 'noble') vaultAdd('medal', true); }
  if (o.bizK === 'out' && typeof outAdd === 'function') outAdd(o.z, win ? 6 + (o.tier || 0) * 2 : -(o.tier === 2 ? 8 : 3));   // 採集工分地區（12/15）：據點的案子只加減那一區的交情
  if (win) { b.a = clamp(b.a + 6 + (o.tier || 0) * 2, 0, 100); if (o.inf) infamyAdd(vsInf(o) /* §F3-發-地 */, `地下的案子「${nm}」`, true); if (o.fameX) { const f = 10 * ((o.tier || 0) + 1); addFame(f); ev('good', '名聲', `「${nm}」照談好的，多拿 ${f} 名聲`); } }
  else { b.a = Math.max(0, b.a - (o.tier === 2 ? 8 : 3)); if (o.inf) { h.ugExpT = `${h.name}辦的地下案子「${nm}」出包，消息傳了出去`; revealScandal('ug', 0, 0); } }   // v19.21：出包變醜聞
  if (win && o.scout != null && !gateWon(o.scout) && ZONES[o.scout] && typeof gateD === 'function') { const z = o.scout, D = Math.round(gateD(z)), r = powerN(h) / D, eq = r < 1 && pwN(powerN(h)) === pwN(gateD(z));   /* 第二階段試跑，方絢 12/22「可以」：畫面上兩個數字一樣就寫勢均力敵，跟守門卡同一句 */   // v21.99（編-4b）：幫守門探路，看完知道守門多強
    ev('good', '探路', `${h.name}看到${ZONES[z].n}的守門「${GATE_N[z]}」了：建議戰力約 ${pwN(gateD(z))}，${h.name}現在 ${pwN(powerN(h))}（${gateHint(z, r, eq)[2] ? gateHint(z, r, eq)[1] : '還打不過'}）`);
    if (!offline) say(gateHint(z, r, eq)[2] > 2 ? '那隻守門，我應該打得過！' : gateHint(z, r, eq)[2] ? '那隻守門很大隻……拚一下應該有機會' : '那隻守門……現在去會被打扁'); }
  if (o.safe && (h.bedDays > 0 || !win)) { const m = 80 * ((o.tier || 0) + 1); S.gold += m; finAdd('biz', m); ev('good', '醫藥費', `照談好的，醫藥費客戶出（${m} 金）`); } }
// ---------- 右下小窗（K2-4）：你出門時大畫面照樣看勇者，右下角是你；點了互換 ----------
function agWinUpd(){ let w = $('agwin'); const o = S && S.agOut;
  if (S) S.agSwap = 0;   // v21.00（開發者 12/8「右下角的經紀人動畫框，直接坐在左上角的經紀人小窗裡面」）：右下小窗不再出來，同一段動畫改畫在左上經紀人列（meet.js meCard）
  if (true) { if (w) w.hidden = true; const big = $('agbig'); if (big) big.hidden = true; return; }
  if (!w) { w = document.createElement('button'); w.id = 'agwin'; w.className = 'pb ns agwin'; w.onclick = () => { S.agSwap = S.agSwap ? 0 : 1; agWinUpd(); }; ($('caps') || $('mapw')).appendChild(w);   // v20.21（開發者選甲）：小窗放進「回村子」那一排，跟著它一起往上移，不會被對話框蓋住
    const bg = document.createElement('div'); bg.id = 'agbig'; bg.className = 'agbig'; bg.onclick = () => { S.agSwap = 0; agWinUpd(); }; $('mapw').appendChild(bg); }
  const h = H(), img = o.k === 'class' ? (o.sk === 'yan' ? 'temple' : o.sk === 'ren' ? 'tavern' : 'guild') : BIZ[o.k].img, F = BFRONT[img], left = dayTxt(Math.max(0, o.back - bzNow()));
  const what = o.k === 'class' ? `上課：${AG_CLASS[o.sk]}` : `${BIZ[o.k].n}・${BIZ_ACT[o.a]}`, dark = o.k === 'under' ? ';filter:brightness(.6)' : '';
  const me = `<div class="agsc"><canvas class="agme" width="100" height="54"></canvas></div>`;   // v20.34（開發者「畫建築內部加上客戶」）：整格都是室內場景
  const he = `<div class="aghe"><b>${esc(h.name)}</b><small>${esc(($('act') && $('act').textContent) || '')}</small><small>體力 ${Math.round(h.sta)}・血量藥水 ${(h.pots || 0) + (h.potM || 0) + (h.potL || 0)}</small></div>`;
  w.hidden = false; const big = $('agbig'); big.hidden = !S.agSwap;
  const key = [o.k, o.a, left, agPhaseTxt(o), S.agSwap, S.agSwap ? h.sta | 0 : 0, S.agSwap ? $('act') && $('act').textContent : ''].join('|'); if (w._k === key) return; w._k = key;
  w.innerHTML = S.agSwap ? `<span class="agwt">${esc(h.name)}</span>${he}<span class="agwf">點這裡換回來</span>` : `<span class="agwt">${esc(agName())}：${esc(what)}</span>${me}<span class="agwf">${esc(agPhaseTxt(o))}・${bzAt(o.back)} 回來</span>`;
  big.innerHTML = S.agSwap ? `<div class="agbt pb ns">${esc(agName())}在${o.k === 'class' ? '上課' : esc(BIZ[o.k].at)}・${esc(what)}，還要 ${left}回村</div>${me}` : '';
  agAnim(); }
// v20.34（開發者「畫建築內部加上客戶」）：小窗是那個地方的室內（用勇者小窗格同一套房間圖），客戶站在右邊；
//   你從左邊走進來 → 停在客戶前面談（泡泡輪流：客戶點點、你點點）→ 談成兩個人都開心（♪）；上課就站著聽老師講（泡泡是書）；一輪 6 秒
function agRM(g, n, x, yb){ if (!ART.room || !ART.room[n]) return; const c = rideCanvas(n, 'room'); g.drawImage(c, Math.round(x), Math.round(yb) - c.height); }
function agScene(g, o, t){ const k = o.k === 'class' ? 'c_' + (o.sk || '') : o.k, win = (x, y) => agRM(g, (typeof rNight === 'function' && rNight() ? 'win_n' : 'win_d'), x, y + 18);
  if (k === 'guild' || k === 'c_' || (k.startsWith('c_') && !['c_yan', 'c_ren'].includes(k))) { agRM(g, 'bg_office', 0, 54); win(40, 6); return k === 'guild' ? 'patron' : null; }   // 公會（櫃檯小姐在背景圖裡）
  if (k === 'c_yan') { g.drawImage(rmCv('clinic'), 0, 0); agRM(g, 'cross', 60, 23); return 'doctor'; }   // 神殿上課：老師
  if (k === 'c_ren') { tavBack(g); agRM(g, 'barkeep', 28, 34); agRM(g, 'counter', 2, 48); return 'patron'; }   // 酒館上課
  if (k === 'vil') { g.drawImage(rmCv('fri'), 0, 0); agRM(g, 'pic', 34, 22); agRM(g, 'table', 62, 48); return 'mom'; }   // 村民家裡
  if (k === 'mer') { agRM(g, 'bg_private', 0, 54); agRM(g, 'crate', 8, 50); agRM(g, 'ctable', 40, 50); return 'patron'; }   // 商會：貨箱
  if (k === 'noble') { agRM(g, 'bg_private', 0, 54); agRM(g, 'rug', 30, 52); agRM(g, 'lamp', 14, 41); return 'patron'; }   // 貴族：地毯、燈
  if (k === 'out') { agCamp(g, t); agRM(g, 'fire' + Math.floor(t / 250) % 3, 30, 50); return 'patron'; }   // 據點：營火
  if (k === 'under') { agRM(g, 'bg_ug', 0, 54); agRM(g, 'ctable', 36, 50); return 'hooded'; }   // 地下：兜帽客
  agRM(g, 'bg_office', 0, 54); return 'patron'; }
// 據點的背景（§K2-6 v23.14，細跑第 23 條，方絢 12/23「天色跟大畫面一樣」）：原圖是晚上的營地，白天、傍晚換成大畫面同一片天空，草地、樹、帳篷換成白天的顏色；下雨下雪也跟著
const AG_DAY = { '35,28,45':'#3f2631', '62,95,67':'#639a4c', '38,79,55':'#4f7f42', '60,80,44':'#5d8a48', '110,140,80':'#b9d472', '80,108,60':'#8db050', '38,43,68':'#5a4a58', '84,58,55':'#8a5a41', '101,81,68':'#a8703f', '42,58,36':'#76a94f', '56,76,46':'#62943f' };
let AG_CAMP = null;
function agCampDay(){ if (AG_CAMP) return AG_CAMP; if (!ART.room || !ART.room.bg_camp) return null; const s = rideCanvas('bg_camp', 'room'), c = document.createElement('canvas'); c.width = s.width; c.height = s.height; const g = c.getContext('2d'); g.drawImage(s, 0, 0); const D = g.getImageData(0, 0, c.width, c.height), P = D.data;
  for (let i = 0; i < P.length; i += 4) { const k = P[i] + ',' + P[i + 1] + ',' + P[i + 2]; if (k === '20,28,52' || k === '243,230,166') { P[i + 3] = 0; continue; } const n = AG_DAY[k]; if (n) { const v = parseInt(n.slice(1), 16); P[i] = v >> 16; P[i + 1] = v >> 8 & 255; P[i + 2] = v & 255; } }   // 夜空和月亮挖掉，露出後面的天空
  g.putImageData(D, 0, 0); return AG_CAMP = c; }
function agCamp(g, t){ const hr = hourOf() % 24, day = hr >= 6 && hr < 19 && typeof sceSkyTile === 'function' && agCampDay(); if (!day) agRM(g, 'bg_camp', 0, 54);
  else { const T = sceSkyTile(hr), h = T.c.height; g.imageSmoothingEnabled = false; for (let x = 0; x < 100; x += 8) g.drawImage(T.c, 0, 0, 8, h, x, 0, 8, 38); g.drawImage(day, 0, 54 - day.height); const k = hr > 17.6 ? (hr - 17.6) / 1.4 * .28 : 0; if (k > 0) { g.fillStyle = `rgba(20,24,60,${k})`; g.fillRect(0, 0, 100, 54); } }
  const w = S.weather; if (w === 'rain' || w === 'storm') { g.fillStyle = 'rgba(200,220,255,.75)'; for (let i = 0; i < 12; i++) g.fillRect(Math.floor((i * 37 + t / 40) % 100), Math.floor((i * 23 + t / 9) % 50), 1, 3); } else if (w === 'snow') { g.fillStyle = '#ffffff'; for (let i = 0; i < 14; i++) g.fillRect(Math.floor((i * 31 + Math.sin(t / 700 + i) * 4 + 100) % 100), Math.floor((i * 19 + t / 90) % 50), 1, 1); } }
function agBub(g, bx, by, kind, p){ g.fillStyle = '#3f2631'; g.fillRect(bx - 1, by - 1, 15, 10); g.fillStyle = '#fff'; g.fillRect(bx, by, 13, 8); g.fillRect(bx + 2, by + 8, 2, 2);
  if (kind === 'book') { g.fillStyle = '#8a5a3c'; g.fillRect(bx + 3, by + 2, 3, 4); g.fillRect(bx + 7, by + 2, 3, 4); g.fillStyle = '#3f2631'; g.fillRect(bx + 6, by + 2, 1, 4); }
  else if (kind === 'note') { g.fillStyle = '#d8402e'; g.fillRect(bx + 7, by + 1, 1, 5); g.fillRect(bx + 8, by + 1, 2, 1); g.fillRect(bx + 5, by + 5, 3, 2); }
  else { g.fillStyle = '#3f2631'; const n = 1 + Math.floor(p / 400) % 3; for (let i = 0; i < n; i++) g.fillRect(bx + 3 + i * 3, by + 4, 2, 2); } }
// v20.35（開發者「像勇者一樣：從事務所走出來 → 前往那地點（村子以外一律搭馬車，要有馬車在走的畫面）→ 到達、進建築、坐在椅子上對話 → 離開走回事務所，回到事務所才算真的回來」）
//   整趟照出門到回來的時間分段（回來的時間點＝走進事務所的那一刻）；建築內靠擺設辨識
const AG_FAC = {}; function agFac(k){ const F = BFRONT[k]; if (!F) return null; let im = AG_FAC[k]; if (!im) { im = AG_FAC[k] = new Image(); im.src = F[2]; } return im.complete && im.naturalWidth ? im : null; }
function agDest(o){ return o.k === 'class' ? (o.sk === 'yan' ? 'temple' : o.sk === 'ren' ? 'tavern' : 'guild') : BIZ[o.k].img; }
function agPhase(o){ const far = o.k !== 'class' && BIZ[o.k] && BIZ[o.k].go > 0, d = Math.max(.01, o.d || 1), f = clamp(1 - (o.back - bzNow()) / d, 0, 1);
  const P = far ? [['office', .05], ['stop', .06], ['coach', .16], ['arrive', .06], ['in', .34], ['arrive_b', .06], ['coach_b', .16], ['stop_b', .06], ['office_b', .05]]
    : [['office', .07], ['street', .13], ['in', .6], ['street_b', .13], ['office_b', .07]];
  let a = 0; for (const [k, w] of P) { if (f < a + w || k === 'office_b') return { k, q:clamp((f - a) / w, 0, 1), far }; a += w; } }
function agPhaseTxt(o){ const ph = agPhase(o), at = o.k === 'class' ? '上課的地方' : BIZ[o.k].n, k = ph.k.replace('_b', ''), back = ph.k.endsWith('_b');
  return k === 'office' ? (back ? '走進事務所' : '走出事務所') : k === 'stop' ? (back ? '下了馬車，走回事務所' : '走去搭馬車') : k === 'coach' ? (back ? '搭馬車回村子' : '搭馬車去' + at) : k === 'arrive' ? (back ? '走回馬車' : '到了，走去' + at) : k === 'street' ? (back ? '走回事務所' : '走去' + at) : o.k === 'class' ? '在上課' : '坐下來談事情'; }
function agMe(g, x, kind, t, expr, left){ const c = kenCanvas(ME_LOOK, kind, kind === 'walk' ? Math.floor(t / 160) % 4 : 0, expr || 'normal'); g.save(); if (left) { g.translate(Math.round(x) * 2, 0); g.scale(-1, 1); } g.drawImage(c, Math.round(x) - 24, 48 - KEN_FOOT, KEN_W, KEN_H); g.restore(); }
function agSky(g, t, dark){ g.fillStyle = dark ? '#2a2f4a' : '#8fb7c8'; g.fillRect(0, 0, 100, 40); g.fillStyle = dark ? '#3c5030' : '#7a9a4a'; g.fillRect(0, 36, 100, 18); g.fillStyle = dark ? '#6a5a40' : '#c9a466'; g.fillRect(0, 42, 100, 9); }
function agFront(g, k, x, dark){ const im = agFac(k); if (!im) return; const F = BFRONT[k], hh = 40, w = F[0] * hh / F[1]; g.save(); if (dark) g.filter = 'brightness(.55)'; g.drawImage(im, Math.round(x - w / 2), 44 - hh, Math.round(w), hh); g.restore(); }
function agAnim(one){ const o = S && S.agOut; if (!o || !(o.d > 0)) return false; /* v21.00：one＝只畫這一張（左上經紀人列用） */ const t = performance.now(), ph = agPhase(o), q = ph.q, back = ph.k.endsWith('_b'), k = ph.k.replace('_b', ''), cls = o.k === 'class', night = o.k === 'under';
  (one ? [one] : document.querySelectorAll('#agwin:not([hidden]) .agme, #agbig:not([hidden]) .agme')).forEach(c => { try {
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, 100, 54);
    if (k === 'office') {   // 事務所裡：從桌子走到右邊門口出去（回來就反過來）
      agRM(g, 'my_office', 0, 54); const x = back ? 108 - q * 70 : 38 + q * 70; agMe(g, x, q > .97 && back ? 'idle' : 'walk', t, back && q > .9 ? 'happy' : 'normal', back); return; }
    if (k === 'street' || k === 'stop' || k === 'arrive') {   // 外面：走到那棟的門口進去（回程從門口出來往左走）
      const dest = k === 'stop' ? 'coachstop' : agDest(o), dark = night && k !== 'stop'; agSky(g, t, dark); agFront(g, dest, 76, dark);
      if (k === 'arrive') drawRideSpr(g, 'coach_0', 18, 49, true);   // 馬車停在左邊
      const x = back ? 76 - q * 90 : -10 + q * 86; g.globalAlpha = back ? clamp(q * 6, 0, 1) : clamp((1 - q) * 6, 0, 1); agMe(g, x, 'walk', t, 'normal', back); g.globalAlpha = 1; return; }
    if (k === 'coach') {   // 馬車在路上走：地面往後跑、馬車上下晃
      agSky(g, t, false); g.fillStyle = '#5f7f3a'; const sp = (t / 12) % 100; for (let i = 0; i < 6; i++) { const xx = back ? (i * 20 + sp) % 120 - 10 : 110 - (i * 20 + sp) % 120; g.fillRect(Math.round(xx), 38 + (i % 2) * 2, 3, 2); g.fillStyle = '#a88a50'; g.fillRect(Math.round(xx) + 6, 46 + (i % 3), 4, 1); g.fillStyle = '#5f7f3a'; }
      if (o.m === 'horse' && typeof agHs === 'function' && agHs()) { const f = Math.floor(t / 90) % 4; hsWith(agHs(), () => { drawRideSpr(g, 'horse_run_' + f, 50, 49, back, RIDE_AX); drawSprite(g, bossP(), 50, 48 - (10 - RIDE_LIFT[f]), false, t, { moving:false, left:back, noEmo:true }); drawRideSpr(g, 'horse_runF_' + f, 50, 49, back, RIDE_AX); }); return; }   // §業-路 12/22：騎馬去王都
      drawRideSpr(g, 'coach_' + (Math.floor(t / 170) % 4), 50, 49 - (Math.floor(t / 340) % 2), back); return; }
    // 建築裡面：走進來 → 坐在椅子上，跟客戶輪流冒泡泡 → 談完開心 → 起身往左走出去
    const p = t % 6000, who = agScene(g, o, t), cx = 72, lit = () => { if (o.k === 'vil' && rNight()) rmLit(g, 'fri', t); }; if (who) agRM(g, who, cx, who === 'hooded' ? 46 : 47);
    { const wd = ph.e != null && typeof agInWalkD === 'function' ? agInWalkD() : 0, wi = wd ? ph.e / wd : q / .06, wo = wd ? ph.r / wd : (1 - q) / .06;   // 12/16：屋裡走路照外面的速度（agwalk.js agInWalkD）；沒有真的走路的舊行程照舊用比例
      if (wi < 1 || wo < 1) { const x = wi < 1 ? -10 + wi * 58 : 48 - (1 - wo) * 58; agMe(g, x, 'walk', t, 'normal', wi >= 1); lit(); return; } }
    g.save(); g.translate(0, 3); agMe(g, 50, 'idle', t, q > .85 ? 'happy' : 'normal'); g.restore(); agRM(g, 'stool', 44, 52);   // v20.37（開發者「經紀人不用壓扁」）：正常站姿往下坐一點，凳子擋在前面
    lit();   // 晚上在村民家：先蓋燈光，再畫泡泡
    if (cls) { agBub(g, 44, 14, 'book', p); if (who) agBub(g, cx + 2, 10, 'dots', p); return; }
    if (q > .85) { agBub(g, 44, 14, 'note', p); if (who) agBub(g, cx + 2, 10, 'note', p); }
    else if (Math.floor(p / 1500) % 2 === 0) { if (who) agBub(g, cx + 2, 10, 'dots', p); } else agBub(g, 44, 14, 'dots', p);
  } catch (e) {} }); return true; }
setInterval(() => { try { agAnim(); } catch (e) {} }, 120);
setInterval(() => { try { if (S) agWinUpd(); } catch (e) {} }, 1000);
// §B-戰力：帶回來的案子寫的難度也照平常的戰力，跟出發前那張一樣（combat.js dayPw）
bizCasePop = dayPw(bizCasePop); fitSay = dayPw(fitSay);
