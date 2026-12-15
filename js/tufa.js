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
  if (offline || S.q || hourOf() < 8 || hourOf() >= 19 || h.bedDays > 0 || !meetCan() || (MEET.q && !MEET.done)) return;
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
    const L = []; if (o.m === 'coach') L.push('coach'); else L.push('hurt'); if (AGW_FAR[o.k] === 'cap') L.push('tea');
    o.tf = pick(L); }; }
// 回程的驛馬車壞在半路：回來晚半天、車費退一半（只寫訊息列）
//   出門那一刻就把多出來的半天加進這一趟；回程一開始先卡在馬車那段（地圖上本來就不畫你），走路的段落照原速（檢查員 12/15：不能把整段路平均拉長，會變慢動作）
const TF_LATE = .25;   // 半天（白天的一半，6 小時）
{ const g1 = bizGo; bizGo = function(k, a, g){ const was = S.agOut; g1(k, a, g); const o = S.agOut; if (!o || o === was || o.tf !== 'coach' || o.tfL) return; o.tfL = 1; o.d += TF_LATE; o.back += TF_LATE; }; }
const tfStuck = o => { if (!o || !o.tfL || !o.go) return null; const t = bzNow() - o.st, tb = o.d - (o.gb || o.go); return t > tb - TF_LATE && t <= tb ? t - (tb - TF_LATE) : null; };   // 卡在車上的第幾週（null＝不在那段）
{ const p0 = agPos; agPos = function(o){ o = o || (S && S.agOut); const w = tfStuck(o); if (w == null) return p0(o);
    const L = agRoute(o.ck || o.k, o.m, null), i = Math.max(0, L.findIndex(x => x.w === 'coach'));
    return { w:'coach', x:GX, left:true, a:1, mv:false, ride:false, back:true, i, p:clamp(w / TF_LATE, 0, 1), L }; }; }
function tfCoach(o){ if (o.tfA) return; o.tfA = 1; const r = Math.round(agFare(o.k) / 2);
  if (r > 0) { S.gold += r; finAdd('biz', r); }
  ev('warn', '跑業務', `回程的驛馬車壞在半路，要晚半天才回得到村子（車費退一半，${fmt(r)} 金）`); }
function tfTrip(){ const o = S.agOut; if (!o || !o.tf || o.tfA || offline || !o.go) return;
  if (o.tf === 'coach') { if (tfStuck(o) != null) { tfCoach(o); renderAll(); } return; }
  if (o.tf === 'hurt' && !S.q && !(typeof DR !== 'undefined' && DR)) { const P = agPos(o); if (!P || P.back || P.w !== 'wild' || !(P.p > .3)) return;
    o.tfA = 1; ask('hurtAdv', '（路邊坐著一個受傷的冒險者，腿上的傷還在流血。要花 60 金請路過的馬車送他去村子的診所嗎？）', ['花 60 金送他去診所', '趕路要緊'], { me:1 }, 1); } }   // 沒回（15 秒到了）就算了，寫「你趕著走」
Object.assign(QH, {
  hurtAdv(i){ if (i !== 0) return; if (S.gold < 60) { sys('錢不夠'); return; }
    S.gold -= 60; finAdd('biz', -60); const b = bzS('guild'); b.a = clamp(b.a + 4, 0, 100);
    ev('good', '跑業務', '你花 60 金請馬車把受傷的冒險者送去診所，公會那邊聽說了這件事（公會交情 +4）'); },
});
// 回來：商會的人請喝茶多帶一件小案子；驛馬車那件你不在、沒演到的，回來時補一句
{ const r0 = bizReturn; bizReturn = function(){ const o = S.agOut; if (o && o.tf === 'coach' && !o.tfA) tfCoach(o);   // 你不在、沒演到的，回來補一句
    const r = r0(); if (!o || o.tf !== 'tea') return r;
    try { const c = bizMake('mer', 0), nm = c.ag ? c.n : c.n.replace(/^[^：]*：/, ''); S.bizBack = S.bizBack || []; S.bizBack.push({ c, k:'mer', t:0, until:S.day + 3, rv:null });
      ev('good', '跑業務', `在王都，商會的人請你喝茶，聊著聊著多帶回一件小案子：「${nm}」（3 個月內決定）`); renderAll(); } catch (e) { console.error(e); }
    return r; }; }

// ============ ③王都和據點：他住據點 ============
const tfPostStay = h => h.act === 'post' || (h.act === 'mission' && typeof mPhase === 'function' && mPhase(h) === 'camp');
function tfPost(){ const h = H(); if (!h || ['dead', 'retired', 'left', 'dying'].includes(h.act)) return;
  if (h.pgT) { if (dk() > h.pgT) h.pgT = 0; else if (dk() === h.pgT && (offline || hourOf() >= 6.5)) { h.pgT = 0; adj('sta', -30); adj('mood', -3); if (!offline) say(pickS(['昨晚守了一整夜……眼睛快睜不開了', '好睏……今天動作會慢一點'])); } }   // 守完夜的隔天很累；你不在、隔了好幾天才回來的就算了
  if (offline) return;
  // 守夜的泡泡：他一走進據點就看不到泡泡了，進門那一刻還沒回就他自己決定（不留到隔天）
  if (S.bq && S.bq.q.key === 'pguard' && !S.bq.open && typeof postIn === 'function' && postIn(h)) { const q = S.bq.q; S.bq = null; bqAuto(q, true); bqDraw(); renderAll(); }
  const z = postZ(h), hr = hourOf(); if (!z || !tfPostStay(h)) { h.moonAt = null; return; }
  if (h.moonAt && postIn(h) && hr >= 19.5) { h.moonAt = null; tfMoon(h, z); return; }   // 喝一杯：等他真的進了據點、晚一點才寫
  if (hr < 16 || hr >= 22) return;
  const key = h.act === 'mission' ? 'm' + ((h.mission && (h.mission.id || h.mission.n)) || '') : 'p' + dk(); if (h.postEvK === key) return; h.postEvK = key;   // 住一次（出任務整趟算一次）只擲一次
  if (!chance(TF_P)) return;
  const rv = npc('rival2'), L = []; if (!youth(h) && !postIn(h)) L.push('guard');   // 少年不接夜班（跟 biz.js 一樣）；已經進屋就問不到了
  if (rv && rv.alive && !rv.gone && !((rv.sick || 0) > dk())) L.push('moon'); if (!L.length) return;
  if (pick(L) === 'moon') { h.moonAt = key; return; }
  const pay = Math.round(ZONES[z].gold * 3);
  ask('pguard', `${OUTPOST_N[z]}的隊長拜託我今晚幫忙守夜，給 ${fmt(pay)} 金……不過守完明天會很累。要接嗎？`, ['接吧，多賺一點', '不要，今晚好好睡'], { z, pay, wk:dk() }); }   // 頭上泡泡，不理他自己決定
function tfMoon(h, z){ const rv = npc('rival2'); if (!rv || !rv.alive || rv.gone) return; const y = youth(h);
  affAdd(rv.id, ri(6, 10)); adj('mood', 5); adj('stress', -4); remember('moonDrink', { n:rv.name, at:OUTPOST_N[z], y:y ? 1 : 0, f:rv.sex === 'f' ? 1 : 0 });
  ev('good', '據點', `${h.name}在${OUTPOST_N[z]}碰到銀月經紀社的${rv.name}，兩個人${y ? '一起吃了宵夜' : '一起喝了一杯'}，聊到很晚`);
  say(pickS([`${rv.name}也住這裡耶，聊了好多`, `原來${rv.name}也覺得這裡的怪很難打`])); }
Object.assign(QH, {
  pguard(i, d){ const h = H(); d = d || {}; if (d.wk != null && d.wk !== dk()) return;   // 那一晚已經過了：當作沒接，不給錢也不累
    const z = d.z || postZ(h), go = i < 0 ? ((['brave', 'hot'].includes(h.trait) || (h.wallet || 0) < 100) && h.sta >= 50) : i === 0;   // 沒點：照個性和錢包自己決定
    if (!go) { if (i < 0) sysSee(`（${h.name}沒等到你，婉拒了隊長，今晚好好睡）`); else say(pickS(['好，今晚好好睡', '嗯，我也有點累了'])); return; }
    h.wallet += d.pay || 0; if (typeof wlAdd === 'function') wlAdd(h, 'other', d.pay || 0, '據點守夜'); h.pgT = dk() + 1; if (typeof outAdd === 'function' && z) outAdd(z, 2);
    ev('good', '據點', `${h.name}${i < 0 ? '自己答應' : '答應'}幫${OUTPOST_N[z] || '據點'}的隊長守一夜，拿到 ${fmt(d.pay || 0)} 金（隔天會很累）`);
    if (i >= 0) say(pickS(['好，今晚我來守', '多賺一點也好'])); },
});

// ============ ②野外和路上：營火邊碰到別的冒險者，交換情報 ============
function tfIntel(z){ if (!ZONES[z]) return '';
  if (typeof gateOn === 'function' && gateOn(z)) return `${ZONES[z].n}的守門「${ELITE_N[z]}」已經站在${CELL_N[z][3]}了，打倒牠出口才會開`;
  if (typeof gateWon === 'function' && !gateWon(z) && z < 6 && typeof cellOpen === 'function' && cellOpen(z) >= 3) return `${ZONES[z].n}的守門「${ELITE_N[z]}」還沒出來，${CELL_N[z][3]}再打一陣子牠就會出現`;
  if (S.mt && S.mt.elite && S.mt.elite.z === z) return `最近${CELL_N[z][3]}有精英怪出沒`;
  return `${CELL_N[z][3]}最近很平靜`; }
{ const c0 = campStart; campStart = function(h){ c0(h); try { if (offline || !h.campOut || !chance(.25)) return; const z = h.campZ, t = tfIntel(z); if (!t) return;
    ev('good', '營火', `營火邊來了一個${pick(['獵人', '冒險者', '旅人'])}，跟${h.name}交換情報：${t}`); } catch (e) { console.error(e); } }; }

setInterval(() => { try { if (!S || !H()) return; tfTrip(); tfPost(); tfDuel(H()); } catch (e) { console.error(e); } }, 1000);
