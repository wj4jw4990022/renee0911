// §I4-5　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · tufa.js：v22.01 突發事件重排（開發者 12/15）
//   規格樹 I4「突發事件重排（開發者 12/15）」。事件照「在哪發生」分三種：
//   ①家裡和村子：大事（sim.js CRISES／crisisTick，第 3 個月起隔 6～10 個月一件）、人際兩難（socialTick）、一天裡定時的事（data.js TEV）
//   ②野外和路上：偶發好壞事（sim.js randomEvent，月底約兩成，EV_OUT 等他人在外面才演）＋這裡的營火邊交換情報
//   ③王都和據點：誰在那裡誰碰到——你跑業務去王都或據點（每一趟約三成碰到一件：驛馬車壞掉、商會請喝茶、路上受傷的冒險者），
//     他住據點（每住一次約三成：隊長拜託守夜、碰到銀月的勇者喝一杯）
//   拿掉的舊程式在 舊檔案/突發事件重排_v2201_拿掉的程式.js
'use strict';
const TF_P = .3;   // 王都和據點：每一趟碰到一件的機會

// ---------- 對手下戰帖：改成新人下戰帖那套（人走到他旁邊開口、他照個性自己回答，不跳框；js/meet.js） ----------
Q_AUTO.push('duel');
const tfDuelGo = h => !!(dw(h, 'vengeance') || hx(h, 'A') < .3 || h.trait === 'brave' || h.trait === 'hot');   // 跟 QH.duel 裡「忍不下去」的條件一樣，他自己答的不會又被翻過來
{ const p0 = meetPick; meetPick = function(q){ if (q && q.key === 'duel') return tfDuelGo(H()) ? 0 : 1; return p0(q); }; }
{ const w0 = meetWho; meetWho = function(q){ if (q && q.key === 'duel') { const n = npc('rival'); if (n) return { p:n, n:n.name, id:'rival' }; } return w0(q); }; }
// 月底那一輪是早上 6 點、他多半在睡：先記著（socialTick 的 h.duelLater），等他白天在村子路上、人看得到才讓對手走過來；一個月內沒機會就算了（檢查員 12/15）
function tfDuel(h){ const L = h.duelLater; if (!L) return; if (S.day - L.d > 1) { h.duelLater = null; return; }
  const rv = npc('rival'); if (!rv || !rv.alive || rv.gone) { h.duelLater = null; return; }
  if (offline || S.q || hourOf() < 8 || hourOf() >= 19 || h.bedDays > 0 || !meetCan() || (MEET.q && !MEET.done) || (typeof LFE !== 'undefined' && LFE)) return;
  h.duelLater = null; ask('duel', `（${rv.title}${rv.name}走過來：「${pick(['聽說你最近很囂張？來鬥技場跟我打一場！', '敢不敢跟我在鬥技場打一場？還是你只敢打小怪？', '我向你下戰帖，輸的人以後見面要讓路！'])}」）`, ['接受', '不理他'], { meet:1 }); }
{ const d0 = QH.duel; QH.duel = function(i, d){ if (i === 1 && d && d.meet && !offline) say(pickS(['……不打。你回去吧', '我沒空陪你鬧', '想打？等你先打得贏我再說'])); return d0(i, d); }; }

// ---------- 撿到錢包：頭上泡泡（js/bubq.js），沒點就他自己決定 ----------
{ const p0 = QH.purse; QH.purse = function(i, d){ const h = H(), keep = i < 0 && hx(h, 'H') < .3; p0(i, d); if (keep && !offline) sysSee(`（${h.name}沒等到你，自己把錢收下了）`); }; }

// ---------- 話題：跟銀月的勇者喝的那一杯 ----------
{ const m0 = memText; memText = function(m){ if (m && m.k === 'moonDrink') return pick([`上次在${m.at || '據點'}跟${m.n}${m.y ? '一起吃的宵夜' : '喝的那一杯'}，聊得好開心`, `${m.n}說下次換${m.f ? '她' : '他'}請客，我記著喔`]); return m0(m); }; }

// ============ ③王都和據點：你跑業務 ============
// 出門那一刻決定這一趟會不會碰到事（搭馬車：驛馬車壞在半路；去王都：商會的人請喝茶；走路或騎馬：路上受傷的冒險者）
{ const g0 = bizGo; bizGo = function(k, a, g){ const was = S.agOut; g0(k, a, g); const o = S.agOut;
    if (!o || o === was || o.host || o.k === 'class' || !AGW_FAR[o.k] || !chance(TF_P)) return;
    const L = []; if (o.m === 'coach') L.push('coach'); else if (!(o.m === 'horse' && AGW_FAR[o.k] === 'cap')) L.push('hurt'); /* §I5-2 12/22：騎馬去王都，野外那段是趕路畫面，路邊沒有人可以碰 */ if (AGW_FAR[o.k] === 'cap') L.push('tea');
    if (L.length) o.tf = pick(L); }; }
// 回程的驛馬車壞在半路：回來晚半天、車費退一半（只寫訊息列）
//   出門那一刻就把多出來的半天加進這一趟；回程一開始先卡在馬車那段（地圖上本來就不畫你），走路的段落照原速（檢查員 12/15：不能把整段路平均拉長，會變慢動作）
const TF_LATE = .25;   // 半天（白天的一半，6 小時）
{ const g1 = bizGo; bizGo = function(k, a, g){ const was = S.agOut; g1(k, a, g); const o = S.agOut; if (!o || o === was || o.tf !== 'coach' || o.tfL) return; o.tfL = 1; o.d += TF_LATE; o.back += TF_LATE; }; }
// v23.15：去王都的那趟，先從王都走回驛站、上了車，車才壞在半路（原本一出門就壞，修好後人又出現在王都）
const tfPre = o => { const L = agRoute(o.ck || o.k, o.m, null), i = L.findIndex(x => x.w === 'coach'), hr = a => a.reduce((n, s) => n + s.hr, 0), all = hr(L); return i < 0 || !all ? 0 : hr(L.slice(i + 1)) / all * (o.gb || o.go); };   // 回程走到上車要多久（週）
const tfStuck = o => { if (!o || !o.tfL || !o.go) return null; const t = bzNow() - o.st, a = o.d - (o.gb || o.go) - TF_LATE + tfPre(o); return t > a && t <= a + TF_LATE ? t - a : null; };   // 卡在車上的第幾週（null＝不在那段）
{ const p0 = agPos; agPos = function(o){ o = o || (S && S.agOut); const w = tfStuck(o); if (w == null) { if (o && o.tfL && o.go) { const t = bzNow() - o.st, a = o.d - (o.gb || o.go) - TF_LATE; if (t > a && t <= a + tfPre(o)) return p0(Object.assign({}, o, { st:o.st - TF_LATE })); } return p0(o); }
    const L = agRoute(o.ck || o.k, o.m, null), i = Math.max(0, L.findIndex(x => x.w === 'coach'));
    return { w:'coach', x:GX, left:true, a:1, mv:false, ride:false, back:true, i, p:clamp(w / TF_LATE, 0, 1), L }; }; }
function tfCoach(o){ if (o.tfA) return; o.tfA = 1; const r = Math.round((o.fare ?? agFare(o.k)) / 2);
  if (r > 0) { S.gold += r; finAdd('biz', r); }
  ev('warn', '跑業務', `回程的驛馬車壞在半路，要晚半天才回得到村子（車費退一半，${fmt(r)} 金）`); }
function tfTrip(){ const o = S.agOut; if (!o || !o.tf || o.tfA || offline || !o.go) return;
  if (o.tf === 'coach') { if (tfStuck(o) != null) { tfCoach(o); renderAll(); } return; }
  if (o.tf === 'hurt') { if (o.tfX == null) { const s = agRoute(o.ck || o.k, o.m, o.fx).find(x => x.w === 'wild'); if (!s) { o.tfA = 1; return; } o.tfX = Math.round(s.x0 + (s.x1 - s.x0) * .55); }   // 出門那一刻就決定他坐在哪（一出門就畫在路邊，你走近才看到）
    const P = agPos(o); if (!P || P.back || P.w !== 'wild') return; const d = P.x - o.tfX;
    if (P.left ? d < -16 : d > 16) { o.tfA = 1; return; }   // 已經走過頭（那時你在回答別的事）：不問了，他留在路邊
    if (Math.abs(d) > 16 || S.q || (typeof DR !== 'undefined' && DR)) return;
    o.tfA = 1; ask('hurtAdv', '（路邊坐著一個受傷的冒險者，腿上的傷還在流血。要花 60 金請路過的馬車送他去村子的診所嗎？）', ['花 60 金送他去診所', '趕路要緊'], { me:1 }, 1); } }   // 沒回（15 秒到了）就算了，寫「你趕著走」
Object.assign(QH, {
  hurtAdv(i){ if (i !== 0) return; if (S.gold < 60) { sysSee('（錢不夠，送不了他）'); return; }
    const o = S.agOut; if (o && o.tfX != null && !offline) TF_CART = { t:performance.now(), x:o.tfX, a:TF_AT }; if (o) o.tfGone = 1;   // 演出：馬車從村子那邊來把他載走
    S.gold -= 60; finAdd('biz', -60); const b = bzS('guild'); b.a = clamp(b.a + 4, 0, 100);
    ev('good', '跑業務', '你花 60 金請馬車把受傷的冒險者送去診所，公會那邊聽說了這件事（公會交情 +4）'); },
});
// 回來：商會的人請喝茶多帶一件小案子；驛馬車那件你不在、沒演到的，回來時補一句
{ const r0 = bizReturn; bizReturn = function(){ const o = S.agOut; if (o && o.tf === 'coach' && !o.tfA) tfCoach(o);   // 你不在、沒演到的，回來補一句
    const r = r0(); if (!o || o.tf !== 'tea') return r;
    try { const c = bizMake('mer', 0), nm = c.ag ? c.n : c.n.replace(/^[^：]*：/, ''); try { if (typeof cellTag === 'function') cellTag(c); if (typeof tmMark === 'function') tmMark(c); } catch (er) { console.error(er); } S.bizBack = S.bizBack || []; S.bizBack.push({ c, k:'mer', t:0, until:S.day + 3, rv:null });
      ev('good', '跑業務', `在王都，商會的人請你喝茶，聊著聊著多帶回一件小案子：「${nm}」（3 個月內決定）`); renderAll(); } catch (e) { console.error(e); }
    return r; }; }

// ============ ③王都和據點：他住據點 ============
const tfPostStay = h => h.act === 'post' || (h.act === 'mission' && typeof mPhase === 'function' && mPhase(h) === 'camp');
function tfPost(){ const h = H(); if (!h || ['dead', 'retired', 'left', 'dying'].includes(h.act)) return;
  if (h.pgT) { if (dk() > h.pgT) h.pgT = 0; else if (dk() === h.pgT && (offline || hourOf() >= 6.5)) { h.pgT = 0; adj('sta', -30); adj('mood', -3); if (!offline) h.pgZz = dk(); if (!offline) say(pickS(['昨晚守了一整夜……眼睛快睜不開了', '好睏……今天動作會慢一點'])); } }   // 守完夜的隔天很累；你不在、隔了好幾天才回來的就算了
  if (offline) return;
  // 守夜的泡泡：他一走進據點就看不到泡泡了，進門那一刻還沒回就他自己決定（不留到隔天）
  if (S.bq && S.bq.q.key === 'pguard' && !S.bq.open && typeof postIn === 'function' && postIn(h) && !tfCapHold()) { const q = S.bq.q; S.bq = null; bqAuto(q, true); bqDraw(); renderAll(); }
  const z = postZ(h), hr = hourOf(); if (!z || !tfPostStay(h) || (z === 2 && cbOpen()) /* 住在自己的分部，不守夜 */) { h.moonAt = null; return; }
  if (h.moonAt && postIn(h) && hr >= 19.5) { h.moonAt = null; tfMoon(h, z); return; }   // 喝一杯：等他真的進了據點、晚一點才寫
  if (hr < 16 || hr >= 22) return;
  const inn = postIn(h), dd = postDoor(z); if (!inn && (!dd || Math.abs(h.x - dd[0]) > 70 || Math.abs(h.y - dd[1]) > 30)) return;   // 演出：他走到據點門口時隊長才出來問（還沒走到就先不擲）
  if (opWait(z) || OPT) return;   // §F3-發-據 他有話要先說，說完才輪到守夜
  const key = h.act === 'mission' ? 'm' + ((h.mission && (h.mission.id || h.mission.n)) || '') : 'p' + dk(); if (h.postEvK === key) return; h.postEvK = key;   // 住一次（出任務整趟算一次）只擲一次
  if (!chance(TF_P)) return;
  const rv = npc('rival2'), L = []; if (!youth(h) && !inn && opCan(z) && !opOffice(z)) L.push('guard');   // 少年不接夜班（跟 biz.js 一樣）；已經進屋就問不到了
  if (rv && rv.alive && !rv.gone && !((rv.sick || 0) > dk())) L.push('moon'); if (!L.length) return;
  if (pick(L) === 'moon') { h.moonAt = key; return; }
  const pay = Math.round(ZONES[z].gold * 3);
  opKnow(z); ask('pguard', `${OUTPOST_N[z]}的${opNm(z)}拜託我今晚幫忙守夜，給 ${fmt(pay)} 金……不過守完明天會很累。要接嗎？`, ['接吧，多賺一點', '不要，今晚好好睡'], { z, pay, wk:dk() }); }   // 頭上泡泡，不理他自己決定
function tfMoon(h, z){ const rv = npc('rival2'); if (!rv || !rv.alive || rv.gone) return; const y = youth(h);
  affAdd(rv.id, ri(6, 10)); adj('mood', 5); adj('stress', -4); remember('moonDrink', { n:rv.name, at:OUTPOST_N[z], y:y ? 1 : 0, f:rv.sex === 'f' ? 1 : 0 });
  ev('good', '據點', `${h.name}在${OUTPOST_N[z]}碰到銀月經紀社的${rv.name}，兩個人${y ? '一起吃了宵夜' : '一起喝了一杯'}，聊到很晚`);
  say(pickS([`${rv.name}也住這裡耶，聊了好多`, `原來${rv.name}也覺得這裡的怪很難打`])); }
Object.assign(QH, {
  pguard(i, d){ const h = H(); d = d || {}; if (d.wk != null && d.wk !== dk()) return;   // 那一晚已經過了：當作沒接，不給錢也不累
    const z = d.z || postZ(h), go = i < 0 ? ((['brave', 'hot'].includes(h.trait) || (h.wallet || 0) < 100) && h.sta >= 50) : i === 0;   // 沒點：照個性和錢包自己決定
    if (!go) { if (i < 0) sysSee(`（${h.name}沒等到你，婉拒了${opNm(z)}，今晚好好睡）`); else say(pickS(['好，今晚好好睡', '嗯，我也有點累了'])); return; }
    h.wallet += d.pay || 0; if (typeof wlAdd === 'function') wlAdd(h, 'other', d.pay || 0, '據點守夜'); h.pgT = dk() + 1; if (typeof outAdd === 'function' && z) outAdd(z, 2);
    ev('good', '據點', `${h.name}${i < 0 ? '自己答應' : '答應'}幫${OUTPOST_N[z] || '據點'}的${z ? opNm(z) : '隊長'}守一夜，拿到 ${fmt(d.pay || 0)} 金（隔天會很累）`);
    if (i >= 0) say(pickS(['好，今晚我來守', '多賺一點也好'])); },
});

// ============ ②野外和路上：營火邊碰到別的冒險者，交換情報 ============
function tfIntel(z){ if (!ZONES[z]) return '';
  if (typeof gateOn === 'function' && gateOn(z)) return `${ZONES[z].n}的守門「${GATE_N[z]}」已經站在${CELL_N[z][3]}了，打倒牠，${gwGo(z) ? '出口' : ZONES[z + 1].n}才會開`;
  if (typeof gateWon === 'function' && !gateWon(z) && z < 6 && typeof cellOpen === 'function' && cellOpen(z) >= 3) return `${ZONES[z].n}的守門「${GATE_N[z]}」還沒出來，${CELL_N[z][3]}再打一陣子牠就會出現`;
  if (S.mt && S.mt.elite && S.mt.elite.z === z) return `最近${CELL_N[z][3]}有精英怪出沒`;
  return `${CELL_N[z][3]}最近很平靜`; }
{ const c0 = campStart; campStart = function(h){ c0(h); try { if (offline || !h.campOut || !chance(.25)) return; const z = h.campZ; if (!tfIntel(z)) return;
    h.campVis = { wk:dk(), at:Math.min(hourOf() + .6, 20), z, who:pick(['獵人', '冒險者', '旅人']), s:ri(0, 4) }; } catch (e) { console.error(e); } }; }   // 演出（開發者 12/15 選甲）：過一會兒才有人從右邊走過來，畫面和訊息在下面 tfCamp

// ============ 四件事的畫面演出（開發者 12/15 選甲，草圖 docs/草圖/草圖_突發事件四件演出.png；12/15 08:17「畫面為重，不可為了簡單省去動畫」） ============
//   畫面上的動作時間只放在這個頁面裡，不存檔（bug 檢查表：不存 performance.now）
//   檢查放在每一格畫面（tfFrame，包在 main.js 的 slowMul 上），不靠每秒一次，開 3 倍、10 倍也不會漏掉窄的時間或距離（檢查員 12/15）
let TF_CART = null, TF_SIT = null, TF_CAMP = null, TF_CAP = null, TF_AT = 0, TF_LAST = 0;   // TF_AT：只在時鐘有走的時候前進（問問題、暫停時小孩也停住）
const postDoor = z => { const p = z >= 1 ? campPos(z) : null; return p ? [p[0] + 9, p[1] + 1] : null; };   // 據點門口（他進屋前站的地方）
const TF_KID = (i, s) => ({ seed:'tfkid' + i + '-' + s, name:'', sex:i ? 'm' : 'f', age:8 + i, _cloth:['#f28fb0', '#6fcf97', '#f2c14e', '#8fc7ff'][(s + i) % 4] });
const TF_CAPP = { seed:'tf-post-cap', name:'', sex:'m', age:46, _cloth:'#3f6284', look:{ style:'short', hair:'#6a5a4a', skin:'#e4b48c' } };   // 小漁港的隊長（故事 story_out.js 用；門口站的、問守夜的是 opost.js opSpr）
const TF_ADV = ['#9a6a3a', '#5a7a4a', '#7a4a6a', '#4a6a8a', '#8a7a4a'].map((c, i) => ({ seed:'tf-adv' + i, name:'', sex:i % 3 ? 'm' : 'f', age:26 + i * 3, _cloth:c }));
const TF_HURT = { seed:'tf-hurt', name:'', sex:'m', age:27, _cloth:'#8a6a4a' };
const tfSay = (x, y, t) => { try { pxSay(Math.round(x), Math.round(y), t); } catch (e) {} };
const tfSeen = (x, y) => Math.abs(x - cam.x) < 180 / cam.z + 30 && Math.abs(y - cam.y) < SH / 2 / cam.z + 30;   // 畫面上看得到這個地方（看不到就不停時鐘）

// ---------- ①顧小孩：他走到家門口，家長帶兩個小孩走過來交給他 → 在家門口陪玩一下午 → 傍晚家長來接、說謝謝、帶小孩走 ----------
const SIT_IN = 1500, SIT_TALK = 4500, SIT_OUT = 6500;   // 家長走過來、說完、帶著走遠（毫秒）
const SIT_LINE = ['小孩子的體力怎麼這麼好……', '陪他們玩了一下午，比打怪還累', '他們說長大也要當勇者耶'];
const sitOn = h => { const k = h && h.sitKids; return !!k && !k.end && k.wk === dk() && hourOf() < 19 && !offline && heroMapRaw(h) === 'vil' && ['idle', 'rest', 'home'].includes(h.act) && !(h.bedDays > 0); };
const sitDoor = h => heroMap(h) === 'vil' && V.x != null && !V.inside && !V.mv && !V.pk && !V.st && Math.abs(V.x - VD.home) < 4;   // 他站在家門口的路上
{ const g0 = vilGoal; vilGoal = function(h){ const g = g0(h); if (!sitOn(h) || sleeping()) return g; if (g && (['office', 'clinic', 'arena'].includes(g[0]) || (h.act === 'bed' && g[0] === 'home'))) return g;   /* §D4-2b 在家躺床照樣進屋 */ return ['home', 0]; }; }   // 這個下午待在家門口（有大事要談、受傷照舊）
{ const s0 = startHunt; startHunt = function(z){ if (sitOn(H())) return; return s0(z); }; }   // 叫他出門的地方先問過 sitOn 再說話（wild.js、life.js），這裡只是保險
{ const l0 = lzTick; lzTick = function(h, hr){ if (sitOn(h)) return; return l0(h, hr); }; }   // 顧小孩的時候不排下班休閒、不問要不要陪
function tfSitDone(h, k){ const n = npc(k.id); if (!n) return; affAdd(n.id, 8); addFame(2); adj('mood', 4); adj('sta', -5);   // 結果和好處等家長來接（或被叫走）才給（檢查員 12/15：結果不能比演出早）
  vcEv('good', '顧小孩', `${n.title}${n.name}臨時要出門，拜託${h.name}幫忙顧小孩一下午，村裡的人都誇他懂事`); if (!offline) say(pickS(SIT_LINE)); }
function tfSitTick(h){ const k = h.sitKids; if (!k) return; const hr = hourOf(), now = performance.now();
  if (!sitOn(h) || hr >= 18.9) { const ok = k.hi && k.wk === dk() && !offline; h.sitKids = null; if (TF_SIT && TF_SIT.k !== 'gone') TF_SIT = null;
    if (ok && heroMap(h) === 'vil' && V.x != null) TF_SIT = { t:now, k:'run', id:k.id, s:k.wk % 4, x:villagePos(h)[0], y:villagePos(h)[1], a:TF_AT };   // 被叫走：小孩自己跑回家（往左跑、淡出），不當場消失
    if (ok) tfSitDone(h, k); return; }   // 被叫走、天黑了還沒接到：照樣算顧完（沒交接到的就算了）
  const mk = kk => ({ t:now, k:kk, id:k.id, s:k.wk % 4 });
  if (!k.hi) { if (sitDoor(h)) { if (!TF_SIT || TF_SIT.k !== 'hi') TF_SIT = mk('hi'); else if (now - TF_SIT.t > SIT_TALK) { k.hi = 1; k.hiH = hr; } } return; }   // 等他走到家門口，家長才帶小孩走過來
  if (hr >= Math.max(17.3, (k.hiH || 0) + 1) && sitDoor(h)) { if (!TF_SIT || TF_SIT.k !== 'bye') TF_SIT = mk('bye'); else if (now - TF_SIT.t > SIT_TALK) { TF_SIT.k = 'gone'; k.end = 1; h.sitKids = null; tfSitDone(h, k); } } }   // 傍晚家長來接（不重設時間，接著走開不會往回跳）
function tfSitDraw(now){ const h = H(), F = TF_SIT, y = V_WALK + VOFF[VT.home || 0], dx = VD.home; let hand = false;
  if (F && F.k !== 'run' && dx != null) { const p = now - F.t, n = npc(F.id), go = p > SIT_TALK;
    if (p > SIT_OUT) { if (F.k === 'gone' || F.k === 'hi') TF_SIT = null; }
    else { const x = dx - 18 - (p < SIT_IN ? 60 * (1 - p / SIT_IN) : go ? 60 * (p - SIT_TALK) / (SIT_OUT - SIT_TALK) : 0), mv = p < SIT_IN || go, a = p < 400 ? p / 400 : go ? 1 - (p - SIT_TALK) / (SIT_OUT - SIT_TALK) * .9 : 1;
      const kids = F.k === 'hi' ? !go : p >= SIT_IN + 900;   // 交接：說完小孩跑到他身邊；來接：家長走到了，小孩從他身邊跑過去（下面那段）
      ctx.save(); ctx.globalAlpha = clamp(a, 0, 1);
      if (n && n.alive) drawSprite(ctx, n, Math.round(x), y, false, now, { moving:mv, left:go, noEmo:true });
      if (kids) { sprSmall(TF_KID(0, F.s), Math.round(x - 12), y, now, { moving:mv, left:go, noEmo:true }, .58); sprSmall(TF_KID(1, F.s), Math.round(x + 10), y, now, { moving:mv, left:go, noEmo:true }, .58); }
      ctx.restore(); if (p >= SIT_IN && !go) tfSay(x, y - 34, F.k === 'hi' ? '下午拜託你了，傍晚我就回來' : '謝謝你！');
      if (F.k === 'bye' && p >= SIT_IN && p < SIT_IN + 900 && sitDoor(h)) { const q = (p - SIT_IN) / 900, hx0 = villagePos(h)[0]; for (let i = 0; i < 2; i++) { const a = TF_AT / .9 + i * 2.6, sx = hx0 + 4 + Math.sin(a) * 22, ex = x + (i ? 10 : -12); sprSmall(TF_KID(i, F.s), Math.round(sx + (ex - sx) * q), y, now, { moving:true, left:ex < sx, noEmo:true }, .58); } }   // 小孩跑回家長身邊
      hand = F.k === 'hi' && go; if (F.k !== 'hi' ? p >= SIT_IN : !go) return; } }
  if (F && F.k === 'run') { const p = now - F.t; if (p > 2000) TF_SIT = null; else { ctx.save(); ctx.globalAlpha = 1 - p / 2000; for (let i = 0; i < 2; i++) sprSmall(TF_KID(i, F.s), Math.round(F.x - 6 + i * 14 - p / 2000 * 70), F.y, now, { moving:true, left:true, noEmo:true }, .58); ctx.restore(); } return; }
  const k = h && h.sitKids; if (!k || !(k.hi || hand) || !sitOn(h) || heroMap(h) !== 'vil' || V.x == null || V.inside) return; const [x, y2] = villagePos(h), s = k.wk % 4, T = TF_AT;
  const hq = hand && F ? clamp((now - F.t - SIT_TALK) / 900, 0, 1) : 1, px0 = dx - 18;   // 交接：小孩從家長身邊跑過來
  for (let i = 0; i < 2; i++) { const a = T / .9 + i * 2.6, mv = Math.cos(a), tx = x + 4 + Math.sin(a) * 22, sx0 = px0 + (i ? 10 : -12); sprSmall(TF_KID(i, s), sx0 + (tx - sx0) * hq, y2 - (Math.floor(T / .2 + i) % 2), now, { moving:G_MUL > 0, left:mv < 0, noEmo:true }, .58); }   // 在他身邊跑來跑去（玩抓鬼）
  const c = Math.floor(T / 7) % 3, q = T % 7; if (q < 2.2 && hq >= 1 && !(typeof BUB !== 'undefined' && BUB.cur && BUB.cur.until > now)) { const i = c % 2, a = T / .9 + i * 2.6; tfSay(x + 4 + Math.sin(a) * 22, y2 - 22, c === 2 ? '再一次！' : i ? '抓到你了！' : '你當鬼！'); } }

// ---------- ②據點守夜：隊長從門裡走出來問（他在門口停下來等）→ 晚上他拿提燈站在門口 → 隔天早上頭上冒「睏」 ----------
const guardOn = h => { if (!h || !h.pgT || dk() !== h.pgT - 1 || hourOf() < 19 || offline) return false; const z = postZ(h); return !!z && tfPostStay(h); };
const CAP_WAIT = 20000;   // 他在門口停下來等你回答（跟泡泡最少顯示的時間一樣）；時間到就進門、照個性自己決定
const tfCapHold = () => { const h = H(), b = S && S.bq; if (!b || b.q.key !== 'pguard' || b.open || offline || !TF_CAP || TF_CAP.end) return false; const d = postDoor((b.q.data && b.q.data.z) || postZ(h));
  if (!d || Math.abs(h.x - d[0]) > 24 || Math.abs(h.y - d[1]) > 12 || !tfSeen(d[0], d[1])) return false; const now = performance.now(); TF_CAP.hold = TF_CAP.hold || now; return now - TF_CAP.hold < CAP_WAIT; };
//   §F3-發-據 他本來就站在門口右邊：從站的地方走過來問，問完走回去站好（op）；晚了、他已經進屋才從門裡走出來
function tfCapDraw(now){ const h = H(), b = S.bq, on = b && b.q.key === 'pguard' && !offline, C = TF_CAP;
  if (!on && !C) return; if (!on && !C.end) C.end = now;
  const z = on ? ((b.q.data && b.q.data.z) || postZ(h)) : C.z, d = postDoor(z); if (!d) { TF_CAP = null; return; }
  const c = C || (TF_CAP = { t:now, z, dir:Math.sign(h.x - d[0]) || 1, far:clamp(Math.min(Math.abs(h.x - d[0]), 24) - 14, 6, 10) }); { const o = !C && opDoor(z); if (o && o[0] === d[0] && OP_A[z] > .5) { c.op = o[0] + OP_X; const s = Math.sign(h.x - d[0]) || 1, st = Math.abs(h.x - d[0]) > 24 ? d[0] + s * 24 : h.x; c.to = Math.round(st - s * 14); c.dir = s; /* 勇者會停在離門 24 格，他站在勇者和門中間、面向勇者 */ OP_A[z] = 0; } }
  if (c.op) { const D = c.to - c.op, L = Math.abs(D), p = L ? Math.min(1, (now - c.t) / 1000 * 22 / L) : 1; let x = c.op + D * p, mv = p < 1, left = mv ? D < 0 : c.dir < 0, a = 1;
    if (c.end) { if (c.x1 == null) { c.x1 = x; c.bk = opStand(z) ? c.op : d[0]; } const B = c.bk - c.x1, e = Math.min(1, (now - c.end) / Math.max(300, Math.abs(B) / 22 * 1000)); x = c.x1 + B * e; mv = Math.abs(B) > 1; left = B < 0; if (c.bk === d[0]) a = 1 - e; if (e >= 1) { TF_CAP = null; if (c.bk === c.op) OP_A[z] = 1; else return; } }
    ctx.save(); ctx.globalAlpha = a; flSh(Math.round(x), d[1], 7, .2); drawSprite(ctx, opSpr(z), Math.round(x), Math.round(d[1]), false, now, { moving:mv, left, noEmo:true }); ctx.restore();
    if (c.end) return; if (mv) emoAt('驚訝', x, d[1] - 24, now); else tfSay(x, d[1] - 50 /* 在勇者頭上的「？」上面，字才看得完 */, '今晚能幫忙守夜嗎？'); return; }
  const w = (now - c.t) / 1000 * 22, out = Math.min(c.far, w);   // 走出來的距離一開始就定好，不會跟著他倒退
  let x = d[0] + c.dir * out, a = Math.min(1, (now - c.t) / 400), mv = w < c.far, left = c.dir < 0;
  if (c.end) { const e = (now - c.end) / 1200; if (e >= 1) { TF_CAP = null; return; } x = d[0] + c.dir * out * (1 - e); a = 1 - e; mv = true; left = c.dir > 0; }   // 問完走回門裡、淡出
  ctx.save(); ctx.globalAlpha = a; drawSprite(ctx, opSpr(z), Math.round(x), Math.round(d[1]), false, now, { moving:mv, left, noEmo:true }); ctx.restore();
  if (c.end) return; if (mv) emoAt('驚訝', x, d[1] - 24, now); else tfSay(x, d[1] - 50 /* 在勇者頭上的「？」上面，字才看得完 */, '今晚能幫忙守夜嗎？'); }
let TF_GD = null;   // 守夜：從門裡走出來（只在這個頁面）
function tfGuardDraw(now){ const h = H(); if (!guardOn(h) || !heroHidden(h)) { TF_GD = null; return; } const d = postDoor(postZ(h)); if (!d) return; if (!TF_GD) TF_GD = { t:now };
  const q = Math.min(1, (now - TF_GD.t) / 1200), x = d[0] + Math.round(14 * q), y = d[1], g = ctx.createRadialGradient(x + 6, y - 9, 1, x + 6, y - 9, 34), f = .75 + .25 * Math.sin(now / 300);
  g.addColorStop(0, `rgba(255,210,120,${.45 * f})`); g.addColorStop(1, 'rgba(255,210,120,0)'); ctx.fillStyle = g; ctx.fillRect(x - 30, y - 45, 72, 72);
  ctx.save(); ctx.globalAlpha = q; drawSprite(ctx, h, x, y, false, now, { moving:q < 1, left:q >= 1, noEmo:true });
  pR2(x + 5, y - 15, 1, 4, '#3f2631'); pR2(x + 2, y - 11, 7, 8, '#3f2631'); pR2(x + 4, y - 9, 3, 4, '#ffd27a'); ctx.restore(); }   // 提燈（外框兩格粗）
{ const e0 = emoKey; emoKey = function(h, expr, lying, now){ if (!lying && S && h === H() && h.pgZz === dk() && hourOf() < 10) return Math.floor(now / 3000) % 3 ? 'sleepy' : 'tired'; return e0(h, expr, lying, now); }; }   // 守完夜的隔天早上頭上冒「睏」
{ const l0 = legTxt; legTxt = function(h){ if (h === H()) { const k = h.sitKids; if (sitOn(h) && k.hi && !V.mv) return '在顧小孩'; if (guardOn(h) && heroHidden(h)) return '守夜中'; } return l0(h); }; }

// ---------- ③營火：冒險者從右邊走過來、坐到火的另一邊，各說一句；他睡了冒險者也躺下，天亮前自己走掉 ----------
const TF_CAMP_T = [2600, 6200, 9800];   // 走到、他說完、你家勇者回完（毫秒）
function tfIntelSay(z){ if (typeof gateOn === 'function' && gateOn(z)) return `${CELL_N[z][3]}的守門已經出來了，小心點`;
  if (typeof gateWon === 'function' && !gateWon(z) && z < 6 && typeof cellOpen === 'function' && cellOpen(z) >= 3) return '守門還沒出來，再打一陣子就會出現';
  if (S.mt && S.mt.elite && S.mt.elite.z === z) return `${CELL_N[z][3]}有精英怪，小心點`;
  return `${CELL_N[z][3]}最近很平靜喔`; }
const campAt = h => h.campX != null && Math.abs(h.x - h.campX) < 6 && Math.abs(h.y - h.campY) < 6;   // 他真的走到營地了
function tfCampTick(h){ const v = h.campVis; if (!v || offline) return; if (v.wk !== dk() || !h.campOut) { h.campVis = null; TF_CAMP = null; return; }   // 過了那一晚、收營了：沒演到就算了
  if (v.said && v.rep) return; if (hourOf() < v.at || h.act !== 'camp' || RAID || !campAt(h)) { if (!v.said) TF_CAMP = null; return; }   // 走到一半被打斷：等一下重新走過來
  const now = performance.now(); if (!TF_CAMP) TF_CAMP = { t:v.said ? now - TF_CAMP_T[1] : now, tx:tfIntelSay(v.z) }; const p = now - TF_CAMP.t;   // 重新整理過頁面：已經說過的不重演
  if (p >= TF_CAMP_T[0] && !v.said) { v.said = 1; const t = tfIntel(v.z); if (t) ev('good', '營火', `營火邊來了一個${v.who}，跟${h.name}交換情報：${t}`); }
  if (p >= TF_CAMP_T[1] && !v.rep) { v.rep = 1; say(pickS(['真的？謝啦', '好，我會小心的', '謝謝，這個情報很有用'])); } }
const tfCampHold = () => { const h = H(), v = h && h.campVis; return !!TF_CAMP && !!v && !v.rep && performance.now() - TF_CAMP.t < TF_CAMP_T[2] && tfSeen(h.campX, h.campY); };
function tfCampDraw(now){ const h = H(), v = h && h.campVis; if (!v || v.wk !== dk() || !h.campOut || h.campX == null || offline) return; if (!TF_CAMP && !v.said) return;
  const x0 = h.campX, y = h.campY, sx = x0 + 42 /* 火和帳篷中間 */, P = TF_ADV[v.s % TF_ADV.length], p = TF_CAMP && !v.rep ? now - TF_CAMP.t : 1e9, hr = hourOf();
  if (p < TF_CAMP_T[0]) { const k = p / TF_CAMP_T[0], x = sx + 110 * (1 - k); ctx.save(); ctx.globalAlpha = Math.min(1, p / 400); drawSprite(ctx, P, Math.round(x), y, false, now, { moving:true, left:true, noEmo:true }); ctx.restore(); emoAt('驚訝', x, y - 24, now); return; }   // 從右邊走過來，頭上先冒「！」
  if (hr >= 28.6) { const e = (hr - 28.6) / .4; if (e >= 1) return; ctx.save(); ctx.globalAlpha = 1 - e; drawSprite(ctx, P, Math.round(sx + 110 * e), y, false, now, { moving:true, left:false, noEmo:true }); ctx.restore(); return; }   // 天亮前起來，往右走掉、淡出
  const lie = typeof campSleep === 'function' && campSleep(h) && !RAID;   // 半夜有怪摸過來時他也醒著坐起來
  drawSprite(ctx, P, lie ? sx - 2 : sx, lie ? y + 5 : y, lie, now, { moving:false, left:true, crouch:!lie, noEmo:true });   // 坐在火的另一邊；睡著時躺在火前面（不壓到帳篷）
  if (p < TF_CAMP_T[1] && TF_CAMP) tfSay(sx, y - 30, TF_CAMP.tx); }

// ---------- ④你跑業務路上：路邊坐著受傷的冒險者（腿上綁繃帶）；你走到旁邊停下來問；選送診所就有馬車從村子那邊來載走 ----------
const TF_CART_T = [2600, 3600, 6200];   // 馬車開到、載上、開走（毫秒）
const tfCartHold = () => !!TF_CART && performance.now() - TF_CART.t < TF_CART_T[1] && tfSeen(TF_CART.x, 141);   // 馬車開到、載上之前你站著等
function tfHurtDraw(now){ const o = S.agOut, y = 141, hw = 180 / cam.z;
  if (o && o.tf === 'hurt' && o.tfX != null && !offline) { const P = agPos(o), x = o.tfX, cp = TF_CART ? now - TF_CART.t : -1;
    if (P && !P.back && (!o.tfGone || (cp >= 0 && cp < TF_CART_T[1])) && x > cam.x - hw - 30 && x < cam.x + hw + 30) {
      drawSprite(ctx, TF_HURT, x, y, false, now, { moving:false, left:P.w === 'wild' ? x > P.x : true, crouch:true, noEmo:true }); pR2(x - 3, y - 4, 6, 2, '#f1ece0'); pR2(x - 3, y - 3, 1, 1, '#d0453a');   // 腿上綁著繃帶，還在流血
      if (S.q && S.q.key === 'hurtAdv') emoAt('流血', x, y - 20, now); } }
  if (!TF_CART) return; const p = now - TF_CART.t; if (p > TF_CART_T[2]) { TF_CART = null; return; }
  const x1 = TF_CART.x, x0 = x1 - 150, k = p < TF_CART_T[0] ? p / TF_CART_T[0] : p < TF_CART_T[1] ? 1 : 1 - (p - TF_CART_T[1]) / (TF_CART_T[2] - TF_CART_T[1]), mv = p < TF_CART_T[0] || p > TF_CART_T[1];
  ctx.save(); ctx.globalAlpha = Math.min(1, k * 4 + .05); drawRideSpr(ctx, 'wagon_' + (mv ? Math.floor(now / 170) % 4 : 0), Math.round(x0 + (x1 - x0) * k), y + 8, p > TF_CART_T[1]); ctx.restore(); }   // 走路的人前面那條道（往下 7 格），不會開到你身上

// 畫面掛勾：村子（家門口）、野外（據點門口、營火、路邊）
{ const v0 = drawVilGuests; drawVilGuests = function(now){ v0(now); try { const dt = TF_LAST ? Math.min(.1, (now - TF_LAST) / 1000) : 0; TF_LAST = now; if (G_MUL > 0) TF_AT += dt; tfSitDraw(now); } catch (e) { if (!scnErr++) console.error(e); } }; }
{ const t0 = drawThings; drawThings = function(now, view){ t0(now, view); if (view !== 'wild') return; try { tfCapDraw(now); tfGuardDraw(now); tfHurtDraw(now); } catch (e) { if (!scnErr++) console.error(e); } }; }
{ const c0 = drawCamp; drawCamp = function(now, view){ c0(now, view); if (view !== 'wild') return; try { tfCampDraw(now); } catch (e) { if (!scnErr++) console.error(e); } }; }   // 營火的客人接在帳篷、火後面畫，才不會被擋住
// 演出的那幾秒時鐘停住（跟村民走過來找他說話一樣）：家長交小孩／來接、營火邊各說一句、馬車開過來載人、隊長在門口問
const tfHold = () => { if (offline || !S) return false; const now = performance.now();
  return tfCampHold() || tfCartHold() || tfCapHold() || !!(TF_SIT && (TF_SIT.k === 'hi' || TF_SIT.k === 'bye') && now - TF_SIT.t < SIT_TALK && VD.home != null && tfSeen(VD.home, V_WALK + VOFF[VT.home || 0])); };
function tfFrame(){ try { if (!S || !H() || offline) return;   tfTrip(); tfPost(); tfSitTick(H()); tfCampTick(H()); } catch (e) { console.error(e); } }
function tfSlowHook(){ if (typeof slowMul !== 'function' || slowMul.tf) return; const s0 = slowMul; slowMul = function(){ tfFrame(); return tfHold() ? 0 : s0(); }; slowMul.tf = 1; }   // main.js 比這個檔晚載入，等它載完才包；每一格畫面都會叫一次

setInterval(() => { try { tfSlowHook(); if (!S || !H()) return; tfTrip(); tfPost(); tfDuel(H()); tfSitTick(H()); tfCampTick(H()); } catch (e) { console.error(e); } }, 1000);
