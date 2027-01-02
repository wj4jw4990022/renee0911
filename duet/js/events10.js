// §H6 §名-2 §名-3 §I5 §E4 §J2 §J4 §H4 §對-3 §K4-6　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · events10.js：v19.11 第 10 批：活動與人生（K4-6a 武鬥大會報名合併版、K4-6b 拍賣會甲＋爆炸框、K4-6c 賽馬甲、K4-6d 年度大賞甲、K4-6e 接班候選人甲、K4-6f 阿雷的一生甲）、挖角（對-3）、前代晚年（J2、J4）、各種戰鬥改當場打（D、J5）
'use strict';
const e10Pop = (html, t, ic = '代表作') => { openPop(html, t, ic, 1); const ok = $('popOk'); if (ok) ok.remove(); };
const fakeLook = (seed, sex) => ({ id:'f' + seed, seed:'f' + seed, name:'', sex:sex || (seed.length % 2 ? 'm' : 'f'), role:'villager', age:26, hex:{ H:50, E:50, X:50, A:50, C:50, O:50 } });
const faceOf = (x, seed) => x ? pimg(x) : `<img class="pimg" src="${faceURL(fakeLook(String(seed || 'x')))}" alt="">`;
const boom = (who, big, small, c = 'y') => `<div class="boom ${c}"><small>${esc(who)}</small><b>${big}</b>${small ? `<small>${esc(small)}</small>` : ''}</div>`;
// ================= 武鬥大會報名（K4-6a 合併版：阿雷說一句＋整頁對戰表＋三個鈕；方絢 12/24 拿掉押注） =================
function tourMkPpl(){ const h = H(), L = [{ n:h.name, me:1, k:1, tag:'你家' }];
  [['rival', 0, '金獅'], ['rival2', 1, '銀月']].forEach(([id, i, tg]) => { const n = npc(id); if (n && n.alive) L.push({ n:n.name, ag:S.rivals[i].n, ai:i, k:rand(.85, 1.2), tag:tg, npc:id }); });
  if (S.exHero) L.push({ n:S.exHero.n, ag:S.exHero.r, k:rand(.9, 1.15), tag:'前任' });
  const pool = [...TOUR_NAMES].sort(() => Math.random() - .5); while (L.length < 8) L.push({ n:pool.pop(), k:rand(.55, 1.15), tag:'外地' });
  return L.sort(() => Math.random() - .5); }
const tourFee = () => 100 + rkx() * 100;
// 報名前先聊兩輪，再打開報名頁
const tourCtx = () => { const n = npc('rival'), rv = n && n.alive ? n : null; return { flags:[rv ? '有勁敵' : '沒勁敵'], v:{ 勁敵:rv ? rv.name : '金獅的勇者' } }; };
function tourAsk(){ const fee = tourFee(); bigPre(9, tourCtx(), () => tourRegPop(fee), 2, () => { const h = H(); return ![7 /* 8 月底換月那一刻，月份還沒加 */, 8, 9].includes(S.day % 12) || S.tour && S.tour.y === curY() ? 'no' : h.act === 'bed' || h.bedDays > 0 ? 'page' : 0; }); }   // §K3-1-4 排著等「！」的時候過了 10 月、或他受傷躺下了
function tourRegPop(fee){ const h = H(), L = S.tourPre = tdPre() || tourMkPpl(), want = tWants(h), no = tHates(h);
  const line = want ? (npc('rival') && npc('rival').alive ? `老闆，我想參加！<br>這次一定要贏${esc(npc('rival').name)}那傢伙。` : '老闆，我想參加！') : no ? '……我可以不要去嗎？' : '武鬥大會啊……你覺得呢？';
  S.tourPreK = tdKey();   // §名-2-打：單子記哪一年、哪一位勇者的，按 ✕ 關掉也不會留到下一屆
  const card = x => `<div class="pb ns tbk${x.me ? ' me' : ''}">${x.me ? pimg(h) : x.npc ? pimg(npc(x.npc)) : faceOf(null, x.n)}<div><b>${esc(x.n)}</b><small>${x.me ? jobName(h) : x.tag + '・' + tdClsN(tdFill(x))} Lv${x.me ? h.lv : x.lv}</small><small>戰力 ${pwN(x.me ? tdMe() : tdP(x, tdMe()))}</small></div></div>`;   /* §名-2-打：報名單寫職業、等級、戰力 */
  e10Pop(`<div class="tbh">${AB_LINE ? `<div class="pb ns">${esc(AB_LINE)}</div>` : `<span class="pb ns">${pimg(h)}</span><div class="pb ns">${AB_SAY ? esc(AB_SAY) + '<br>' : ''}${line}</div>`}</div>
    <div class="tbr"><div class="tbc">${L.slice(0, 4).map(card).join('')}</div><div class="tbm"><svg class="tbl" viewBox="0 0 64 100" preserveAspectRatio="none">${[1, -1].map(k => { const X = x => k > 0 ? x : 64 - x; return `<path d="M${X(0)} 12.5H${X(10)}V37.5H${X(0)}M${X(10)} 25H${X(20)}M${X(0)} 62.5H${X(10)}V87.5H${X(0)}M${X(10)} 75H${X(20)}M${X(20)} 25V75M${X(20)} 50H${X(28)}"/>`; }).join('')}</svg><span class="tbt">${IC('金牌', 3)}</span></div><div class="tbc">${L.slice(4).map(card).join('')}</div></div>
    <button class="pb tgo" data-tb="go">報名（${fmt(fee)} 金）</button><div class="bzbt"><button class="pb" data-tb="no">不報名</button><button class="pb" data-tb="wait">等我回來才開打</button></div>
    <div class="f14 mu bzc">你不在時照樣比，全部錄下來，回來看重播</div>`, `武鬥大會・第 ${curY()} 年・10 月底開打`, '對手');
  $('mBox').querySelectorAll('[data-tb]').forEach(b => b.onclick = () => { const v = b.dataset.tb;
    closeMission(); if (v === 'no') { QH.tReg(2, { fee }); S.tourPre = null; return; }
    QH.tReg(0, { fee }); if (S.tour) { S.tour.ppl = L; if (v === 'wait') S.tour.waitMe = 1; } S.tourPre = null; renderAll(); }); }
// ================= 拍賣會（K4-6b 甲＋主持人爆炸框三種顏色） =================
function aucLots(h){   // 這次賣什麼（拍賣預告頁先看得到，capnew.js）
  const tk = Object.keys(TREASURES).filter(k => TREASURES[k].z < 9), lots = [];
  { const k = pick(tk); lots.push({ k:'tr', v:k, n:TREASURES[k].n, d:TREASURES[k].d, base:ri(30, 80) * 100 }); }
  lots.push(s5Lot());   // §E1-5c（方絢 12/24）：高階卷軸、方塊不再拍賣，換成精英素材
  if (typeof setLot === 'function' && setLotZ() != null /* §F3-洞：有副本的區不賣 */ && chance(.25)) lots[1] = setLot(h);   // v22.04（套-2）：拍賣會偶爾有一件套裝件
  lots.push(!h.horse && !careHas('chbuy') && !careHas('chorse') && chance(.5) ? { k:'horse', n:'名馬', d:'起始感情 30 的好馬', base:2500 } : { k:'gold', n:'古金幣袋', d:'轉賣大約值 1.3 倍', base:ri(10, 30) * 100 });
  return lots; }
function auctionTick(h){
  if (offline || moNow() !== 10 || S.aucY === curY() || stageOf() < 3 || !lifeOk(h)) return; const pre = typeof cnAucLots === 'function' ? cnAucLots(h) : null; S.aucY = curY();
  const lots = pre || aucLots(h);
  const bidders = S.rivals.slice(0, 2).map(r => ({ n:r.n, r, mul:rand(1.05, 1.5) + r.fame / Math.max(200, S.fame + r.fame) * .6 })).concat({ n:'神秘買家', mul:rand(1.1, 2) });
  S.auc = { lots, i:0, cur:lots[0].base, by:null, bidders, log:[], last:{} }; if (MTURN === 2) S.aucW = dk(); else aucShow(); }
// §J5-序：換月那一刻的拍賣會等月結卡看完；大會年等「該怎麼打」答完、比完。S.aucW＝哪一週開的；這一週都沒空開（關掉遊戲）就算了
setInterval(() => { try { if (!S || !S.aucW || offline || OFFP) return; if (S.aucW !== dk() || !S.auc) { S.aucW = 0; S.auc = null; return; }
  if (S.q || S.paused || document.hidden || popHold() || awBusy() || popBusy() || uiBusy() || AB_ON || defLive() /* §D6-4 */ || S.tourShow || S.tour && (S.tour.wait || S.tour.due === dk()) || LFE || DR || CBS || ROADV || TS || (S.qq || []).some(q => MT_GO.includes(q.key) && !qBed(q) && !qAway(q)) || !lifeOk(H()) || document.querySelector('#mission.on, #end.on, #dying.on, #evp.on, #thea, #pop.on, #opCv')) return; S.aucW = 0; aucShow(); } catch (e) { console.error(e); } }, 700);
const lotIc = L => L.k === 'set' && L.it ? gearImg(H(), L.it.slot, L.it, 56) : L.k === 'tr' ? treIc(L.v, 3.5) : L.k === 'horse' ? IC('馬', 4) : L.k === 'gold' ? (typeof matImgTag === 'function' ? matImgTag('coin', 56) : IC('金幣', 4)) : typeof matImgTag === 'function' ? matImgTag(L.k === 'em' ? L.v : L.k, 56) : IC('寶物', 4);
let AUC_W = 0;   // 槌子還沒敲完：先不響付錢的聲音（sfx.js sfxGold）
let AUC_GAP = -9999;   // 剛換下一頁的那一下（ui.js popWhenFree 不插進來）
function aucShow(sold){
  aucStop(); $('tipbox').classList.remove('on');   // §E1-5：自己換下一件時，開著的說明框一起收掉
  const A = S.auc, L = A && A.lots[A.i]; if (!L) { if (A) aucEnd(); return; }
  const me = A.by === 'me', p10 = Math.round(A.cur * 1.1), p30 = Math.round(A.cur * 1.3), h = H(), byN = A.by === 'me' ? '你' : A.by;
  const bub = sold ? (A.by ? `成交！<small>${sold}</small>` : '流標了') : `${fmt(A.cur)}！<small>${A.by ? '還有人要加嗎？' : '起標價'}</small>`;
  const who = [[S.rivals[0].n, '金獅'], [S.rivals[1].n, '銀月'], ['神秘買家', '神秘買家'], ['me', '你']];
  const F5 = typeof f5AucStage === 'function' ? f5AucStage(sold) : null;   // §H0-細：台上會動的那一格（feel5.js）
  openPop(`<div class="f5w f5h">${f5Cv('f5Au')}<div class="f5l">${A.lots.map((x, i) => `<span class="pb ns${i === A.i ? ' on' : ''}">${lotIc(x)}</span>`).join('')}</div><div class="f5b" id="aucBoom">${sold ? '一次、兩次……' : bub}</div></div>
    <div class="aun"><b class="f18">${esc(L.n)}</b><small>效果：${esc(L.d)}</small></div>
    <div class="pb ns aup">${IC('金幣', 3)}<b class="f22">${gIC(fmt(A.cur))}</b><small>${A.by ? `${esc(byN)}出價最高` : '起標價'}</small></div>
    <div class="aug f5g">${who.map(([k, t]) => `<div class="pb ns${k === 'me' ? ' me' : ''}"><b>${A.last[k === 'me' ? 'me' : k] ? fmt(A.last[k === 'me' ? 'me' : k]) : '—'}</b><span class="pb ns">${t}</span></div>`).join('')}</div>
    <div class="tbh${sold ? ' f5s' : ''}" id="aucSay"><span class="pb ns">${pimg(h)}</span><div class="pb ns">${esc(sold ? (A.by === 'me' ? '買到了！是我們的了！' : A.by ? '被買走了……下次再來' : '沒有人要買啊') : pickS([`老闆，那個${L.n}好漂亮……`, '好貴喔……', '我們真的要買嗎？']))}</div></div>
    ${sold ? '' : `<div class="auct">${IC('時間', 1)}<span class="pbar"><i id="aucBar" style="width:100%"></i></span><b class="f14" id="aucSec">${AUC_SEC} 秒</b></div>`}
    <div class="auc3">${sold ? `<button class="pb ns tgo" data-ab="next">${A.lots[A.i + 1] ? '下一件 ›' : '看結果'}</button>` : `<button class="pb ns aug1" data-ab="1.1" ${me || S.gold < p10 ? 'disabled' : ''}><b>${fmt(p10)}</b><small>加一成</small></button><button class="pb ns aug1" data-ab="1.3" ${me || S.gold < p30 ? 'disabled' : ''}><b>${fmt(p30)}</b><small>加三成</small></button><button class="pb ns" data-ab="0"><b>${me ? '等著' : '放棄'}</b></button>`}</div>`, '王都拍賣會', '寶物', 1);
  $('popOk').style.display = 'none'; f5Room('f5Au', f5Auc, F5);
  if (sold) { const i0 = A.i; AUC_W = 1; const paid = () => { if (!AUC_W) return; AUC_W = 0; if (sold === '你得標') sfxUi('coin_out'); }, tm = setTimeout(() => { paid(); const b = $('aucBoom'); if (S.auc !== A || A.i !== i0 || !b) return; b.innerHTML = bub; b.classList.add('on'); $('aucSay').classList.add('on'); }, 1250);   // 槌子敲第三下才寫成交
    $('mBox').querySelector('[data-ab=next]').onclick = () => { clearTimeout(tm); paid(); AUC_GAP = performance.now(); closeMission(); A.i++; A.by = null; A.last = {}; if (A.lots[A.i]) A.cur = A.lots[A.i].base; setTimeout(aucShow, 30); }; $('popX').onclick = $('mBox').querySelector('[data-ab=next]').onclick; return; }
  const go = m => { aucStop(); AUC_GAP = performance.now(); closeMission(); setTimeout(() => aucBid(m), 30); };
  $('mBox').querySelectorAll('[data-ab]').forEach(b => b.onclick = () => go(+b.dataset.ab));
  $('popX').onclick = () => go(0);
  let t0 = performance.now(), tl = t0, warn = 0;
  aucT = setInterval(() => { const bar = $('aucBar'); if (!bar || !$('mission').classList.contains('on')) { aucStop(); return; }
    { const n = performance.now(); if ($('tipbox').classList.contains('on')) t0 += n - tl; tl = n; }   // §E1-5：看「？」說明的時候倒數先停
    const left = Math.max(0, AUC_SEC - (performance.now() - t0) / 1000); bar.style.width = (left / AUC_SEC * 100) + '%'; bar.style.background = left < 3 ? '#e84537' : '';
    if (left < 3 && !warn) { warn = 1; F5.warn = 1; F5.wt = performance.now(); const b = $('aucBoom'); if (b) { b.innerHTML = '一次、兩次……<small>最後機會！</small>'; b.classList.add('on'); } }
    $('aucSec').textContent = Math.ceil(left) + ' 秒'; if (left <= 0) go(0); }, 100); }
function aucBid(m){
  const A = S.auc, L = A.lots[A.i];
  if (m > 0) { A.cur = Math.round(A.cur * m); A.by = 'me'; A.last.me = A.cur; A.log.push(`你出 ${fmt(A.cur)}`); }
  const want = A.bidders.filter(b => b.n !== A.by && L.base * b.mul > A.cur * 1.08);
  if (want.length && (m > 0 || A.by !== 'me')) { const b = pick(want); A.cur = Math.round(Math.min(L.base * b.mul, A.cur * rand(1.08, 1.25))); A.by = b.n; A.last[b.n] = A.cur; A.log.push(`${b.n}出 ${fmt(A.cur)}`); if (m > 0) return aucShow(); }
  let sold = '';
  if (A.by === 'me' && (m === 0 || !want.length)) { aucWin(L, A.cur); sold = '你得標'; }
  else if (A.by && A.by !== 'me') { A.log.push(`${A.by}以 ${fmt(A.cur)} 拿走了${L.n}`); const r = A.bidders.find(b => b.n === A.by); if (r && r.r) r.r.fame += 5; sold = `${A.by.replace(/事務所|經紀社/, '')}得標`; }
  else { A.log.push(`${L.n}流標了`); sold = '流標了'; }
  aucShow(sold); }
function aucWin(L, p){
  const h = H(), A = S.auc; if (S.gold < p) { A.log.push('錢不夠，得標無效'); return; }
  S.gold -= p; finAdd('shop', -p); A.log.push(`你以 ${fmt(p)} 標下了${L.n}`);
  if (L.k === 'tr') { vaultAdd(L.v); logLife(`在拍賣會標到${L.n}`); }
  if (L.k === 'em') { S.mat = S.mat || {}; S.mat[L.v] = (S.mat[L.v] || 0) + 3; }
  if (L.k === 'set' && L.it && typeof setBoxAdd === 'function') { setBoxAdd(L.it); logLife(`在拍賣會標到${L.n}`); A.log.push('放進倉庫了，到倉庫「裝備」頁給他穿'); }   // v22.04
  if (L.k === 'horse') { h.horse = newHorse('you', 30); h.horse.nn = 1; h.horse.auc = 1; logLife('在拍賣會得到一匹名馬'); }
  if (L.k === 'gold') { const g = Math.round(p * rand(1.1, 1.5)); S.gold += g; finAdd('other', g); A.log.push(`轉賣拿回 ${fmt(g)}`); }
  adj('mood', 6); }
// ================= 賽馬（K4-6c 甲：一條一條跑道看他們跑，跑完再跳名次） =================
let RACE_T = null;
// 舊存檔（main.js migrate）：押過大會的錢已經退回，這裡補一行紀錄；停在「要下注嗎？」的，等開場、離線補算、別的卡都過了就開始跑；已經不是 5 月、換了人、沒有馬就算了
setInterval(() => { try { if (!S || offline || typeof OFFP !== 'undefined' && OFFP || document.querySelector('#opCv')) return; if (S.betBack) { const g = S.betBack; S.betBack = 0; finAdd('other', g); ev('', '武鬥大會', `武鬥大會不再收押注，押的 ${fmt(g)} 金退回來了`); save(); }
  if (S.raceGo && !tourBusy()) { const m = S.raceGo.mode, h = H(); S.raceGo = null; if (h && lifeOk(h) && moNow() === 4 && (!m || horseOk(h))) raceRun(m); save(); } } catch (e) { if (!scnErr++) console.error(e); } }, 1000);
function raceRun(mode){
  const h = H(), sp = x => 40 + (x.horse.bond || 0) * .45 + (x.sta || 60) * .15, ents = [];
  if (mode) ents.push({ me:1, n:h.name, hn:h.horse.name, ex:sp(h) * (mode === 'full' ? 1.1 : 1), who:h });
  const nms = HORSE_NAMES.filter(x => !h.horse || x !== h.horse.name).sort(() => Math.random() - .5), ppl = S.npcs.filter(n => n.alive && !['rival', 'rival2', 'elder'].includes(n.role) && n.age >= 16).sort(() => Math.random() - .5);
  while (ents.length < 5) { const p = ppl.pop(); ents.push({ n:p ? p.name : '路人', hn:nms.pop() || '無名馬', ex:rand(50, 85), npc:p }); }
  ents.forEach(e => { e.v = e.ex + rand(0, 28); });
  const res = ents.slice().sort((a, b) => b.v - a.v), win = res[0]; res.forEach((e, k) => { e.T = 6 + k * .45 + rand(0, .2); e.w = rand(0, 6.28); });
  const lines = [];
  if (win.me) { h.horse.bond = Math.min(100, h.horse.bond + 10); addFame(20); S.gold += 500; finAdd('other', 500); adj('mood', 15); logLife(`和「${h.horse.name}」拿下賽馬大會冠軍`); } else if (mode) adj('mood', -3);
  if (mode === 'full' && chance(.1)) { h.horse.hurt = S.day + 1; lines.push(`「${h.horse.name}」跑太猛受了傷，一個月不能騎`); }
  let told = 0; const tell = () => { if (told) return; told = 1; ev(win.me ? 'good' : '', '賽馬大會', `冠軍是${win.n}和「${win.hn}」`); };   // v21.28（試跑回報 112）：跑完（或中途關掉）才寫進紀錄，原本動畫還沒跑完紀錄就先說出冠軍
  const fans = S.npcs.filter(n => n.alive && n.aff >= 20 && !['rival', 'rival2'].includes(n.role)).slice(0, 7), cheer = [pickS(['加油！', '衝啊！']), mode ? `${h.name}衝啊！` : '好快！', `${res[1].n}好快！`];
  const meTxt = `你：${mode === 'full' ? '全力衝' : mode ? '穩穩跑' : '沒報名'}`;
  e10Pop(`<div class="rch">${cheer.map(t => `<span class="pb ns">${esc(t)}</span>`).join('')}</div><div class="pb ns rcs">${fans.map(n => pimg(n)).join('')}</div>
    <div class="rct">${ents.map((e, i) => `<div class="rcl"><small>${i + 1}</small><span class="rcr" id="rcr${i}"><canvas width="32" height="30"></canvas>${e.me ? pimg(h) : faceOf(e.npc, e.n)}</span></div>`).join('')}<i class="rcf"></i></div>
    <div class="pb ns rcn" id="rcNow"></div><div class="tbh"><span class="pb ns">${pimg(h)}</span><div class="pb ns" id="rcSay">${mode ? `${esc(h.horse.name)}，我們上！` : '我在看台幫大家加油'}</div></div><div class="pb ns rcb">${meTxt}</div>
    <button class="pb tgo" id="rcGo" disabled>看名次</button>`, `賽馬大會・5 月・村口外草原`, '馬');
  document.querySelectorAll('.rcr canvas').forEach((c, i) => { try { const e = ents[i]; hsWith(e && e.me ? hsFix(h.horse) : { coat:pick(HS_COAT), mane:pick(HS_MN) }, () => drawRideSpr(c.getContext('2d'), 'horse_stand', 16, 29, false)); } catch (e) {} });   // §I5：跑的就是他那匹
  const t0 = performance.now(); clearInterval(RACE_T);
  RACE_T = setInterval(() => { const t = (performance.now() - t0) / 1000, el = $('rcNow'); if (!el || !$('mission').classList.contains('on')) { clearInterval(RACE_T); tell(); return; }
    const pos = ents.map(e => clamp(t / e.T + Math.sin(t * 2 + e.w) * .03 * (t < e.T ? 1 : 0), 0, 1) * (1 - res.indexOf(e) * .06));   /* 跑完照名次停：第一名在最前面 */
    ents.forEach((e, i) => { const r = $('rcr' + i); if (r) r.style.left = `calc(${pos[i] * 86}% )`; });
    el.textContent = '現在：' + ents.map((e, i) => [e, pos[i]]).sort((a, b) => b[1] - a[1] || a[0].T - b[0].T).map(([e], k) => `${'①②③④⑤'[k]} ${e.n}`).join('　');
    if (mode && t > 3 && t < 3.3) $('rcSay').textContent = `${h.horse.name}，最後一段了，衝啊！`;
    if (t > Math.max(...ents.map(e => e.T)) + .3) { clearInterval(RACE_T); tell(); $('rcGo').disabled = false; } }, 120);
  $('rcGo').onclick = () => { closeMission(); setTimeout(() => e10Pop(`${pList(res.map((e, k) => `<div class="prw">${k < 3 ? IC(['金牌', '銀牌', '銅牌'][k], 2) : `<b class="f16 mu">${k + 1}</b>`}<span class="f16${e.me ? ' cg' : ''}">${esc(e.n)}・${esc(e.hn)}</span></div>`))}${lines.length ? pList(lines.map(t => `<div class="prw"><span class="f14">${esc(t)}</span></div>`)) : ''}<button class="pb tgo" onclick="closeMission()">知道了</button>`, '賽馬大會', '馬'), 40); }; }
// ================= 年度大賞（K4-6d 甲：舞台一個獎一個獎揭曉） =================
// 畫面在 feel5.js（f5AwardShow：聚光燈、叫名字、上台領獎）
function awardShow(aw){ f5AwardShow(aw); }
// ================= 結局：阿雷的一生（K4-6f 甲）→ 接班・選下一代（K4-6e 甲） =================
const LIFE_IC = t => /簽約|簽下/.test(t) ? '互動' : /冠軍|武鬥/.test(t) ? '金牌' : /結婚|交往/.test(t) ? '戀人' : /大賞|最佳/.test(t) ? '代表作' : /退休|開店/.test(t) ? '休息' : /打倒|擊敗|精英|魔王/.test(t) ? '危險' : /傷|醜聞/.test(t) ? '生病' : '生平';
const lastWord = h => h.svSay ? `「${h.svSay}」` : h.act === 'dead' ? (h.trust >= 70 ? '「……老闆，謝謝你。」' : '「……」') : h.trust >= 80 ? '「老闆，跟你一起的日子，很好。」' : h.trust >= 50 ? '「這些年，謝謝你照顧。」' : '「……就這樣吧。」';
let CAND_SEL = null;
function endView(h, tag, rg, happy, cands){
  const yrs = Math.max(1, Math.round((S.day - (h.joined ?? h.born)) / 12)), PHW = typeof phOf === 'function' ? phOf(h) : null, hw = S.day - (h.joined ?? h.born) < 6 ? ['', '相處的時間還太短'] /* §J1（方絢 1/1）：不到 6 個月不寫幸不幸福 */ : happy >= 70 ? ['g', '他這一生過得很幸福'] : happy >= 40 ? ['y', '有一些遺憾，但大致上是好的'] : ['r', '他過得很辛苦'];
  const age0 = Math.floor(h.age0 != null ? h.age0 : h.age - LIFE_K * (S.day - (h.joined ?? h.born)) / 12), regret = rg.find(r => r.lv > 0), broke = (S.prom || []).find(p => p.st === 2);
  if (endStep === 0) {
    const L = PHW && PHW.big ? phTop(PHW.big, 7).map(x => ({ d:x.d, age:x.a, t:phTx(x) })) /* §J1（方絢 1/1）：從 20 件大事挑最重要的 7 件 */ : (h.log || []).filter(x => x.t).slice(-7), when = e => e.d == null ? stageTxt(e.age) : `${Math.floor(e.d / 12) + 1}年${e.d % 12 + 1}月`;   // §K4-6f v23.14（細跑第 22 條，方絢 12/23）：每件大事寫第幾年幾月（原本寫「老手」「資深」）；沒記日期的很舊的存檔照舊
    $('end').innerHTML = `<div class="eh">${IC('歷代', 2)}<b>${esc(h.name)}的一生</b></div><div class="ebd">
      <div class="pb lfh"><span class="lfp">${pimg(h)}</span><div><b class="f22">${esc(h.name)}的一生</b><small>第 ${h.gen} 代・跟你合作 ${yrs} 年</small><span>${h.title ? `<span class="pb ns etag p">${esc(h.title)}</span>` : `<span class="pb ns etag p">${esc(tag)}</span>`}${typeof DKB !== 'undefined' ? DKB.tag(h.tag) : ''}<small>當了 ${yrs} 年勇者</small></span></div></div>
      <div class="pb ns lfw ${hw[0]}">${hw[1]}</div>${h.tag && typeof DKB !== 'undefined' ? `<div class="pb ns lfw ${h.tag.ok ? 'g' : 'r'}">${DKB.endW(h.tag)}</div>` : ''}
      <div class="lfl">${L.map(e => `<div><small>${when(e)}</small><i></i><span class="pb ns">${IC(LIFE_IC(e.t), 2)}</span><b>${esc(e.t)}</b></div>`).join('') || '<div><b class="mu">（沒有特別的事）</b></div>'}</div>
      ${broke || regret ? `<div class="pb ns lfr"><small>遺憾</small><b>${esc(broke ? `答應${broke.t}，沒做到` : regret.n + '：' + regret.why)}</b></div>` : ''}
      <div class="pb ns lfs"><small>他最後對你說</small><b>${lastWord(h)}</b></div>
      ${h.act !== 'dead' ? '<div class="f14 mu bzc">他的人生還在繼續，老了以後這裡會補上後半段</div>' : ''}<div id="lfAlb"></div>
      <div class="bzbt endfx"><button class="pb" id="endAlb">看一起的照片</button><button class="pb tgo" id="endNext">選下一代 ›</button></div></div>`;
    $('endNext').onclick = () => { endStep = 1; CAND_SEL = null; endView(h, tag, rg, happy, cands); $('end').scrollTop = 0; };
    $('endAlb').onclick = () => { const a = $('lfAlb'); a.innerHTML = a.innerHTML ? '' : (typeof albumStrip === 'function' ? albumStrip(h) : '') || '<div class="f14 mu bzc">沒有照片</div>'; if (a.innerHTML) a.scrollIntoView({ block:'center', behavior:'smooth' }); /* 按鈕固定在下面，照片長在內容最底：捲過去才看得到 */ };
    return; }
  const rel = c => !!(c.master || c.kid || c.fanId || c.ward), badge = c => c.master && c.ward ? '前代的徒弟' : c.master ? '徒弟' : c.kid ? '孩子' : c.ward ? '前代的孩子' : /不得志/.test(c.tag) ? '對手的勇者' : /遠方/.test(c.tag) ? '遠方來的' : c.fanId ? '粉絲' : /停權/.test(c.tag) ? '停權過的人' : /公會/.test(c.tag) ? '公會新人' : /慕名/.test(c.tag) ? '慕名而來' : /流浪/.test(c.tag) ? '流浪者' : (c.tag || '').replace(/（.*）/g, '').slice(0, 5);
  const quote = c => c.master ? '「師父常說你是個好老闆。」' : c.kid ? `「我會跟${h.act === 'dead' ? '爸媽' : '家裡'}一樣努力的。」` : c.fanId ? `「我從小就看著${h.name}！」` : /慕名/.test(c.tag) ? '「聽說你們事務所很有名。」' : /停權/.test(c.tag) ? '「給我一次機會就好。」' : '「我會努力的！」';
  const CAND_T = NEW_TR - 5;   /* 剛來最高 60（sim.js NEW_TR），差不多到頂的就算信任你 */
  const trustW = t => t >= CAND_T ? '比較信任你' : t >= 45 ? '還在觀察你' : '對你有點戒心';
  // §J2-1 長處、代價寫到信任的那句，照他現在真的有多信任你寫（以「一開始」那格為準；口碑、招待所會讓外來的人更信任你，口碑差會讓自己人也猶豫）
  const candTx = (c, t) => c.trust >= CAND_T ? t.replace('不太信任你', '本來不太信任你，打聽過你以後放心了').replace('人生地不熟，一開始對誰都有戒心', '人生地不熟，不過打聽過你，放心多了')
    : t.replace(/一開始就(很|比較)信任你/, c.trust >= 45 ? '從小就認識你，不過還在觀察你' : '本來很信任你，最近聽到一些傳聞，有點猶豫').replace('一開始對誰都有戒心', c.trust >= 45 ? '還在看你是怎樣的人' : '一開始對誰都有戒心').replace('不太信任你', c.trust >= 45 ? '還不太放心，要多相處' : '不太信任你');
  const row = (c, i) => `<button class="pb ecr${rel(c) ? ' rel' : ''}${CAND_SEL === i ? ' on' : ''}" data-cs="${i}"><span class="eav">${pimg(c)}</span><div><b class="f16">${esc(c.name)}・${CLS[c.cls].n}</b><small>${c.lv} 級・${TRAITS[c.trait].n}、${GOALS[c.said].n.replace(/^想/, '')}</small><small>${quote(c)}</small></div><span class="ecb"><span class="pb ns etag ${rel(c) ? 'y' : 'k'}">${badge(c)}</span>${rel(c) && !c.ward ? `<small>跟${esc(h.name)}有關</small>` : ''}</span></button>
    ${CAND_SEL === i ? `<div class="pb ns ecd">${npW(npCd(npRw([['來歷', esc((c.tag || '').replace(/（.*）/g, ''))], ['職業', `<b>${CLS[c.cls].n}・${c.lv} 級</b>`], ['個性', `${TRAITS[c.trait].n}${c.trait2 ? '・' + TRAITS[c.trait2].n : ''}`], ['人生目標', GOALS[c.said].n], ['一開始', trustW(c.trust)], c.pro ? ['長處', esc(candTx(c, c.pro))] : null, c.pro && c.con ? ['代價', rel(c) || (S.office && S.office.intel) ? esc(candTx(c, c.con)) : '還沒蓋情報站，看不出來'] : null, rel(c) && !c.ward ? ['記得', c.master ? '師父教的、師父說的話' : `${esc(h.name)}的事`] : null])) + `<div class="npbt"><button class="go" data-pk="${i}">簽下${esc(c.name)}</button><button data-cs="-1">再想想</button></div>`)}</div>` : ''}`;
  const alive = h.act === 'retired' && cands.find(rel);
  $('end').innerHTML = `<div class="eh agt2">${IC('歷代', 2)}<b>接班・選下一代</b><small>${esc(agName())}事務所・第 ${h.gen + 1} 代</small></div><div class="ebd">
    ${alive ? `<div class="tbh"><span class="pb ns">${pimg(h)}</span><div class="pb ns"><small>${esc(h.name)}（退休了）</small><br>老闆，${esc(alive.name)}就拜託你了。</div></div>` : ''}
    ${S.rep < 30 ? `<div class="f14 cr bzc">口碑太差，願意來的人變少了</div>` : ''}<div class="ecl">${cands.map(row).join('')}</div></div>`;
  $('end').querySelectorAll('[data-cs]').forEach(b => b.onclick = () => { const v = +b.dataset.cs; CAND_SEL = v < 0 || CAND_SEL === v ? null : v; endView(h, tag, rg, happy, cands); });
  $('end').querySelectorAll('[data-pk]').forEach(b => b.onclick = () => nextGen(+b.dataset.pk)); }
// ================= 挖角（對-3）：不跳視窗通知，都是他的言行；他走進事務所說，你選怎麼留 =================
const POACH_WHY = { money:['錢', '金獅事務所', '多一點錢'], danger:['常被叫去危險的地方', '銀月經紀社', '不排危險的地方'], tired:['太累了', '銀月經紀社', '多放假'], lonely:['你很久沒陪我', '銀月經紀社', '常陪我'], promise:['答應我的事沒做到', '銀月經紀社', '說到做到'] };
function poachWhy(h){ const L = []; if (['seiko', 'etf'].includes(h.goal) || dw(h, 'wealth')) L.push('money'); if (S.day - (h.lastHurt ?? -99) < 6) L.push('danger'); if (h.stress > 70 || (h.burn || 0) > 60) L.push('tired');
  if (S.day - Math.max(-99, ...Object.values(h.talked || {})) > 8) L.push('lonely'); if ((S.prom || []).some(p => p.st === 2 && S.day - p.until < 12)) L.push('promise'); return L; }   // §G2-缺（方絢 12/24）：欠薪不會引來挖角
function poachTick(h){ const P = S.poach; if (typeof apWait === 'function' && apWait(14)) { S.pchWk = null; return; }   /* §K3-1-4 排著等「！」：這週還不算看過，關掉再打開會再來 */
  if (P && !P.wk) { P.wk = 1; P.at = dk() + 1; }   /* 舊的照月記的，改成下週 */
  if (!P) { if (S.day - (h.joined ?? h.born) < 12 || h.act === 'mission' || (S.poachY || -1) === curY()) return; const W = poachWhy(h); if (W.length < 2) return;
    const p = .03 * W.length * (1 - h.trust / 120) * (S.rep >= 55 ? .7 : 1) * ((S.infamy || 0) >= 50 ? .5 : 1) * (hasT(h, 'loyal') ? .1 : 1) * (1 + S.fame / 3000); if (!chance(p)) return;
    const k = W.includes('money') ? 'money' : W[0], r = POACH_WHY[k][1]; S.poachY = curY();
    if (h.trust >= 85) { adj('trust', 3); ev('good', '挖角', `${h.name}說：「${r}的人來找我，我回絕了。」`); return; }
    S.poach = { k, W, r, st:0, wk:1, at:dk() + ri(1, 2) }; ev('warn', '挖角', `${h.name}：「${r}的人今天請我${youth(h) ? '吃飯' : '喝酒'}。」`);   /* v21.50 少年 */ if ((S.office.intel || 0) >= 3) ev('warn', '情報', `情報站：${r}在找${h.name}談`); return; }
  if (P.st === 1 && !(typeof DR !== 'undefined' && DR) && !(typeof apWait === 'function' && apWait()) /* §K3-1-4 正冒「！」等你 */ && !$('mission').classList.contains('on') && !(S.bigQ || []).some(x => x.no === 14)) { P.st = 0; P.at = dk() + 1; return; }   // 他來談的那張卡按 ✕ 或關掉遊戲，沒回他：下週再問（原本永遠停在這裡）
  if (P.st === 0 && dk() >= P.at && !defWeek() /* §D6-5：怪物潮那週先守村，下週再談 */ && !awBusy() && !offline && !S.agOut && !$('mission').classList.contains('on') && h.act !== 'mission') { if (typeof bigPre !== 'function') { P.st = 1; poachPop(); return; } S.pchWk = null; bigPre(14, { v:{ 人:P.r } }, () => { P.st = 1; S.pchWk = dk(); poachPop(); }, 2, dry => { if (S.poach !== P) return 'no'; if (dry) return 0; P.st = 1; S.pchWk = dk(); return 0; }); return; }   /* §K3-1-4 真的開演才記：冒「！」時關掉遊戲，打開後這週再來 */   // v19.15：先演劇場再開條件
  if (P.st === 2 && dk() >= P.at) { S.poach = null; const r = S.rivals.find(x => x.n === P.r);
    if (P.stay) { adj('trust', 6); remember('stayed', { r:P.r }); ev('good', '挖角', `${h.name}：「我想了想，還是留下來。」`); if (!offline) say(pickS(['我留下來。但你答應的要做到喔', '……我還是想跟你一起走下去'])); }
    else { if (r) r.fame += 40; S.exHero = { n:h.name, r:P.r, cls:h.cls /* §名-2-打：前任在大會用他本來的職業 */ }; die(`被${P.r}挖角，跳槽了`, 'left'); } } }
function poachPop(){ const h = H(), P = S.poach, W = POACH_WHY[P.k];
  e10Pop(`${pSay(h, `老闆，${P.r}來找我了。他們說可以給我${W[2]}。……其實我在意的是${W[0]}。`)}<div class="f14 mu bzc">你要怎麼回？他會考慮 1～3 週</div>
    <div class="bzbt pch"><button class="pb" data-pc="cond">開條件留他</button><button class="pb" data-pc="heart">打感情牌</button><button class="pb" data-pc="ok">尊重他的決定</button></div>`, '挖角', '對手');
  $('mBox').querySelectorAll('[data-pc]').forEach(b => b.onclick = () => { const v = b.dataset.pc;
    if (v === 'cond') { e10Pop(`<div class="f14 mu bzc">答應的會記在排程，做不到會更糟</div><div class="bzbt pch">${Object.keys(POACH_WHY).map(k => `<button class="pb" data-pk2="${k}">${POACH_WHY[k][2]}</button>`).join('')}</div>`, '開什麼條件', '說話');
      $('mBox').querySelectorAll('[data-pk2]').forEach(c => c.onclick = () => { const k = c.dataset.pk2, hit = P.W.includes(k); poachEnd(chance(hit ? .8 : .25)); if (k !== 'money' && typeof promiseAdd === 'function') promiseAdd(POACH_WHY[k][2]); else if (k === 'money') { const g = 200 + h.lv * 20; S.gold -= g; finAdd('other', -g); h.wallet += g; } addMsg('me', `我答應你：${POACH_WHY[k][2]}`); }); return; }
    if (v === 'heart') { addMsg('me', S.day - (h.joined ?? h.born) < 12 ? '我們才剛開始，你真的要走嗎？' /* 89-28：來不到一年 */ : '這些年一起走過來，你真的要走嗎？'); poachEnd(chance(h.trust / 100 * .8 + Math.min(.3, (S.day - (h.joined ?? h.born)) / 12 * .03) + (hasT(h, 'loyal') ? .3 : 0))); return; }
    addMsg('me', '你自己決定吧，我都支持你'); adj('trust', 5); poachEnd(chance(h.trust / 140)); }); }
function poachEnd(stay){ closeMission(); const P = S.poach; P.st = 2; P.stay = stay; P.at = dk() + ri(1, 3); say(pickS(['……讓我想幾週', '我再想想']));  renderAll(); }
// ================= 前代晚年（J2、J4）：壽命看一生操勞、每年回來坐坐、最後一面 =================
// v21.28（清單 107、108）：退休的勇者留在村裡（開店或當教練、偶爾來看你、記得他那一代的事、年終一起出現）；村裡同時最多 8 位，更早的搬去後山，只寫信
const ELDER_MAX = 8;
const elvG = e => e.goal === 'filial' && e.fam && e.fam.home === 'village' ? 'health' : e.goal;   // §B7 爸媽就住村子的，退休後在村子邊種田，不寫回老家
const elderJob = e => ELV_JOB[elvG(e)] || '住在村裡';   // §J4-6：七種人生目標各自一種（elder.js）
const eldersHere = () => (S.npcs || []).filter(n => n.role === 'elder' && n.alive && !n.far);
function elderMem(e){ const w = (S.wall || []).find(x => 'elder' + x.gen === e.id), L = phGood(w); return L.length ? pick(L) : ''; }
function elderCrowd(){ const L = eldersHere().sort((a, b) => (+a.id.replace('elder', '')) - (+b.id.replace('elder', ''))); while (L.length > ELDER_MAX) { const e = L.shift(); e.far = 1; e.title = '搬去後山的前代勇者'; phAft(phW(+e.id.replace('elder', '')), '搬去後山'); ev('', '前代', `村子裡住的前代勇者越來越多，${e.name}搬去後山了，說以後寫信回來`); } }
// 新地區開了：住村裡的前代說一句「我那時候還沒有這裡」（以後擴建地圖也走這裡）
function elderNewZone(z){ const e = eldersHere().find(n => !n.ill); if (!e || offline || !ZONES[z]) return; const w = (S.wall || []).find(x => 'elder' + x.gen === e.id); if (w && w.topZ != null && w.topZ >= z) return;
  ev('good', '前代', `${e.name}聽說往${ZONES[z].n}的路開了：「${pick(['我那時候還沒有這條路。換你們去看看了', `${ZONES[z].n}啊……我那一代只在地圖上看過`, '我走不到的地方，有人替我走到了。真好'])}」`); }
function elderTick(h){ elderCrowd(); (S.npcs || []).filter(n => n.role === 'elder').forEach(e => { if (e.alive && !e.far && (!e.job2 || (ELV_JOB[elvG(e)] && e.job2 !== ELV_JOB[elvG(e)]))) { e.job2 = elderJob(e); e.title = '退休的前代勇者・' + (ELV_TT[elvG(e)] || '住在村裡'); } { const o = { '開小店':'shop', '種田':'health', '回老家幫忙':'filial', '到處玩':'seiko', '收房租':'etf', '幫商隊顧貨':'slash' }[(e.title || '').split('・')[1]]; if (o) e.title = '退休的前代勇者・' + ELV_TT[o]; }   /* 舊進度的稱號換成新寫法 */ const w = (S.wall || []).find(x => 'elder' + x.gen === e.id);
  if (e.lifeEnd == null) { const t = w ? (w.happy >= 70 ? 0 : w.happy >= 40 ? 1 : 2) : 1; e.lifeEnd = Math.max([ri(65, 70), ri(60, 65), ri(55, 60)][t], e.age + [ri(15, 20), ri(10, 15), ri(6, 10)][t]);   /* v21.49 人生時鐘：退休後照過得好不好再活三四年、兩三年、一兩年 */ e.bmo = S.day % 12; }
  if (!e.alive) { if (w && !w.died) { phDie(e, w);   /* §I2-9：記在「離開以後」 */ ev('bad', '前代', `${e.name}過世了。紀念碑上的名字旁邊多了一束花`); elderWill(e, w, h); } return; }
  if (S.day % 12 === (e.bmo + 6) % 12 && e.lastLt !== S.day && !e.ill) { e.lastLt = S.day; ev('good', '前代來信', `${e.name}${e.far ? '從後山寄來一封信' : '託人送來一張紙條' /* 住在村子裡，不用寄信 */}：「${pick((ELDER_LT[e.goal] || ELDER_LT.x).filter(t => !e.fam || famOk(t, famSync(e.fam))).concat(e.fam && !(ELDER_LT[e.goal] || []).some(t => famOk(t, e.fam)) ? ELDER_LT.x : []))}代我跟${h && h.name ? h.name : '大家'}問好。」`); }   // v19.16：每年一封信
  { const n = S.day - elvT0(e); if (n > 0 && (n % 12 === 4 || n % 12 === 8) && e.lastVis !== S.day && !offline && !e.ill && !e.far) { e.lastVis = S.day; adj('mood', 3); ev('good', '前代', `${e.name}（${e.job2 || '住在村裡'}）路過事務所，在門口打了聲招呼`); } }   // §J4-6（方絢 12/22）：一年一次的「回來坐坐」改成演一段（elder.js），另外兩次只是路過
  if (e.age >= e.lifeEnd - .5 && !e.ill && funeralOk()) {   /* v21.54：跟別的喪事隔開半年，一次一位 */ e.ill = S.day; ev('warn', '前代', `有人來說：${e.name}病得很重，想見你一面`); }
  if (e.ill && !e.met && !offline && !S.agOut && !$('mission').classList.contains('on') && S.day - e.ill <= 1) { e.met = 1; const L = phGood(w).slice(0, 2);
    e10Pop(`${pSay(e, `……你來了。還記得嗎？${L.length ? L[0].replace(/^和/, '跟') + '那時候' : '剛簽約那時候'}，我們都還好年輕。`)}${pSay(e, '謝謝你……讓我過了這一生。')}<button class="pb tgo" onclick="closeMission()">握著他的手</button>`, '最後一面', '歷代'); }
  if (e.ill && S.day - e.ill >= 1 && e.alive) npcDies(e, '老了，安靜地走了'); }); }
// ================= v19.16（J2、J4）：前代來信、遺產、來祝賀 =================
const ELDER_LT = { seiko:['上個月把退休金花在一雙會發光的靴子上。晚上走路很方便，就是蚊子都跟著我。', '我去王都玩了一趟，錢花完了，所以這封信沒貼郵票。'],
  etf:['我在村子東邊買了第二間房子。現在每天的煩惱是：今天要睡哪一間。', '房租收進來了。我第一次覺得，原來不用打怪也有錢，好不習慣。'],
  slash:['最近幫商隊顧貨，商隊頭子想簽我。我說我已經被簽過一次了，那次就夠了。', '接了一個顧倉庫的工作。倉庫很安全，因為裡面什麼都沒有。'],
  cert:['我還在練功。師父說我現在的程度，可以去教他了。我說不要，他說好險。', '今天早上揮了一千下。中午手抬不起來，晚飯是用嘴巴叼著碗吃的。'],
  health:['今年種的蘿蔔長得比當年的史萊姆還大。我畫了一張附在信裡（畫被雞吃掉了）。', '田裡很安靜。偶爾會想念怪物，但不會想念太久。'],
  filial:['我媽說謝謝你這些年照顧我。我爸說：「那他什麼時候來吃飯？」請自己決定要不要來。', '我把錢都拿回家了，現在家裡的屋頂不會漏水，換我爸會漏話。'],
  shop:['我的店開了！第一個客人買了一把劍，第二個客人來退那把劍。生意很好。', '店裡最暢銷的是「前代勇者用過的杯子」。其實那是昨天才買的。'],
  x:['最近很好。膝蓋偶爾會預報天氣，準度比村裡的占卜師高。', '每天早上散步，晚上早睡。原來不用早起打怪的人生是這樣，好奢侈。'] };
const EX_LT = ['那邊的事務所比較大，但是茶比較難喝。……你那邊還好嗎？', '今天又被排了三個案子。我突然想起你以前會叫我休息。', '他們的經紀人說話很好聽，可是我還是比較習慣你兇我。'];
function exHeroLetter(){ const X = S.exHero; if (!X || !X.n) return; if (X.m == null) X.m = (S.day + 6) % 12;
  if (S.day % 12 === X.m && X.ld !== S.day && (X.cnt || 0) < 15) { X.ld = S.day; X.cnt = (X.cnt || 0) + 1; ev('', '前代來信', `${X.n}從${X.r}寄來一封信：「${pick(EX_LT)}」`); } }
// 遺產（J4）：有家人留給家人；沒家人又很信任你 → 給事務所、給徒弟、或捐孤兒院
function elderWill(e, w, h){ const fam = (e.mate && npc(e.mate) && npc(e.mate).alive) || e.kids, amt = 200 + ((w && w.lv) || 10) * 25, pupil = h && h.master === e.name;
  ev('', '前代的信', `${e.name}留了一封信給你：「${pick(['如果你看到這封信，代表我終於不用早起了。謝謝你，這些年。', '我這一生最好的決定，是那天簽了約。第二好的是今天早上那碗粥。', '不要哭。要哭也等我的名字刻好再哭，不然刻字的人會看錯。'])}」`);
  const wl = t => phAft(w, t, 0, e.diedAt); if (fam) { wl('遺產留給了家人'); ev('', '前代', `${e.name}的遺產留給了家人${pupil ? `，武器留給了徒弟${h.name}` : '，武器放在紀念碑前'}`); return; }
  if ((e.trust0 ?? 50) < 60) { wl('遺產捐給了神殿'); ev('', '前代', `${e.name}的遺產照他的意思捐給了神殿，武器放在紀念碑前`); return; }
  if (pupil) { wl(`遺產留給了徒弟${h.name}`); h.wallet += amt; ev('good', '前代', `${e.name}把遺產 ${fmt(amt)} 金和武器都留給了徒弟${h.name}`); return; }
  if (chance(.5)) { wl('遺產留給了事務所'); S.gold += amt; finEv(amt, '前代留下的遺產'); ev('good', '前代', `${e.name}把遺產 ${fmt(amt)} 金留給了事務所，說「拿去給下一個傻瓜買藥水」`); }
  else { wl('遺產捐給了孤兒院'); repAdd(4, `${e.name}把遺產捐給孤兒院`); ev('good', '前代', `${e.name}把遺產捐給了孤兒院，大家都說${agName()}事務所帶出來的人真好（口碑 +4）`); } }
// 新勇者做大事時，住村裡的前代來祝賀（每位隔 3 個月以上）
function elderCheer(what){ const h = H(); if (!h || offline) return; const e = (S.npcs || []).find(n => n.role === 'elder' && n.alive && !n.ill && S.day - (n.cheerD ?? -99) >= 3); if (!e) return;
  e.cheerD = S.day; adj('mood', 4); affAdd(e.id, 3);
  ev('good', '前代', `${e.name}聽說${h.name}${what}，特地跑來事務所：「${pick([`我當年花了三年才做到，你怎麼這麼快？……不准驕傲。`, '做得好。回來的路要比去的路走得慢一點，才看得到風景。', '很好。我第一次做到的時候，高興到把頭盔丟進河裡，你不要學。', `（拍拍${h.name}的肩膀）有我年輕時候的樣子。差一點點，我比較帥。`])}」`); }
// ================= 當場打：新秀挑戰（鬥技場一對一）、防衛戰與魔王攻村（村口一波一波） =================
function rookieGo(d){ const h = H(); S.queue.unshift({ id:S.day * 100 + 77, urg:1, ag:'arena', kind:'ag', n:`新秀挑戰：${d.nm}`, days:1, D:d.rp, z:-1, fame:25, gold:0, share:0, rookie:d.nm, until:S.day + 2 }); ev('good', '新秀挑戰', `${h.name}接下了${d.nm}的戰帖，明天在鬥技場打`); say(pickS(['好啊，來吧', '讓你見識一下'])); }
const elderHelp = () => (S.npcs || []).some(n => n.role === 'elder' && n.alive && !n.ill) ? .85 : 1;
function defStart(k){ const h = H(); if (offline || ['dead', 'retired', 'left', 'dying'].includes(h.act)) return false;
  if (k === 'boss') { if (!S.rv) return false; S.rv.until = S.day + 2; S.offers = S.offers.filter(o => !o.rv); const o = { ...rvOffer(), z:0, cell:0, n:`草原入口：村口防衛戰・復活的${BOSS.n}`, D:Math.round(S.rv.D * .9 * elderHelp()), days:1, defB:1 };
    S.queue.unshift({ ...o, kind:'offer', share:.1, urg:1, pin:0, qs:null }); ev('bad', '魔王攻村', `${BOSS.n}往村子來了！${h.name}要在村口擋住牠${elderHelp() < 1 ? '，退休的前代勇者也拿起劍站在村口' : ''}`); return true; }
  const P = S.defPrep || {}; S.defPrep = null; const mz = clamp(caseTop(), 0, 6) /* §D6-1：來的是開到最遠那一區的怪；他戰力不到那區一半（剛接班的新人）就退到他應付得來的區 */, str = defD(mz) * rand(.8, 1.2) * (1 + curY() * .02) * elderHelp();
  const wp = defWin(P, h, mz);   // §D6-2：目標勝率；怪的強弱等他出發去村口時才照他的實力調（combat.js defReady）
  S.defNext = S.day + ri(24, 36); S.defPend = { until:S.day + 2, P };
  S.queue.unshift({ id:S.day * 100 + 88, urg:1, z:0, cell:0, mz /* 站在村口打，怪是這一區的 */, n:'草原入口：村口防衛戰・怪物潮', D:Math.round(str), wp, pD:Math.round(power(h) * (wp < .5 ? 1.25 : wp < .8 ? 1 : .75)) /* 卡片上寫的建議戰力：照勝率（困難／普通／簡單） */, days:1, reward:Math.round(qRew(0) * ZONES[0].gold * 40), defW:1, prep:{ fence:P.fence ? 1 : 0, merc:P.merc || 0 } /* §D6-4：畫柵欄和傭兵 */, kind:'offer', share:.1, until:S.day + 2 });
  ev('bad', '防衛戰', h.strikeDays > 0 ? `怪物潮來了！${h.name}還在罷工` /* §D6-5：早上放下牌子才去 */ : `怪物潮來了！${h.name}去村口擋住牠們`); return true; }
function ev10After(h, o, win){
  if (o.duel) { const rv = npc(o.duel) || { name:o.n.replace(/^決鬥：|^向|下戰帖$/g, '') };   // v20.74：對手的決鬥打完才算
    if (win) { adj('mood', 15); remember('duelWin', { n:rv.name }); if (typeof wishHook === 'function') wishHook('duelWin'); ev('good', '決鬥', `${h.name}在鬥技場擊敗了${rv.name}`); logLife(`在決鬥中擊敗對手${rv.name}`); say('看到沒！'); if (typeof mwAfter === 'function') mwAfter(h, o, true);   /* §B4-3-戰：打贏當場看心願實現了沒，不等月底 */ }
    else if (o.myDuel || o.duel || o.dl || o.dlx) { const hurt = clinicOn() || (S.gen || 1) !== 1, tr = h.trust;   /* §B4-3-戰（方絢 12/30）、§D1-5-4（方絢 1/1：對手走過來的那場也一樣）：輸了只算輕傷、心情 -15、壓力 +10（injure 自己會再扣 6 和 4，這裡先扣掉差額）；不扣信任，只寫一則 */
      adj('mood', -(hurt ? 9 : 15) * loseMood(h)); adj('stress', hurt ? 6 : 10); remember('duelLose', { n:rv.name }); logLife(`決鬥輸給${rv.name}`); if (!hurt) ev('warn', '決鬥', `${h.name}在鬥技場輸給了${rv.name}`); injure('light', `在鬥技場輸給了${rv.name}`); h.trust = tr; mwAfter(h, o, false); }
    else { adj('mood', -15 * loseMood(h)); adj('stress', 10); remember('duelLose', { n:rv.name }); ev('warn', '決鬥', `${h.name}輸給了${rv.name}`); logLife(`決鬥輸給${rv.name}`); injure('light', '決鬥時被打傷'); if (typeof mwAfter === 'function') mwAfter(h, o, false);   /* §B4-3-戰：輸了隔 8 週才能再下戰帖（對手自己來的那場也算） */ } }
  if (o.rookie) { if (win) { remember('duelWin', { n:o.rookie }); logLife(`擊敗來挑戰的新人${o.rookie}`); if (chance(.3) && !S.pupil) { S.pupilWant = o.rookie; ev('good', '新秀挑戰', `${o.rookie}輸了之後說想跟${h.name}學本事`); } }
    else { addFame(-40); const r = pick(S.rivals); if (r) { r.fame += 30; S.rvRookies = (S.rvRookies || []).concat(o.rookie); } ev('bad', '新秀挑戰', `${h.name}輸給了新人${o.rookie}，${o.rookie}被${r ? r.n : '別家'}簽走了`); logLife(`輸給新人${o.rookie}`); } }
  if (o.defW) { dfEnd(o, win); S.defPend = null; S.defEnd = dk();   /* 這週剛守完村：徽章故事下週再演（crook.js） */
    if (win) { S.npcs.forEach(n => { if (n.alive && !['rival', 'rival2'].includes(n.role)) n.aff = clamp(n.aff + 3, 0, 100); }); addFame(40); repAdd(5, '守住了村子'); if (typeof wishHook === 'function') wishHook('hero');   /* §B4-3-做（方絢 12/31「照建議」）：村口防衛戰打贏也算「想保護村子裡的人」 */ ev('good', '防衛戰', `${h.name}在村口擋住了怪物潮，全村都在歡呼`); logLife('在村口擋住了怪物潮'); }
    else { const loss = Math.max(defLoss(), Math.round(Math.max(0, S.gold) * .12)); S.gold -= loss; finEv(-loss, '沒守住村子的損失'); repAdd(-6, '沒守住村子'); addFame(-40); ev('bad', '防衛戰', `沒擋住怪物潮，村子被破壞，重建花了 ${fmt(loss)} 金`); } } }
// ================= 「等我回來才開打」、離線比完的結果 =================　§名-2（方絢 12/24 選「照順序表改」）
// S.tour.delayed：大會在等你；S.tour.due：哪一週早上開打（你在家、他也在村子裡才排得出來，你又出門就重排）
const tourHome = h => (heroMapRaw(h) === 'vil' || cbAt(h) && !h.capBed) /* 在村子裡或分部裡；在更遠的地方打怪、住據點不算 */ && !busyAway(h) && !h.leg && !twOn(h) /* §K4-1a */;
const tourBusy = () => S.q || S.paused || document.hidden || S.needPick || popHold() || awBusy() || popBusy() || uiBusy() || uiHold() || AB_ON || defLive() || LFE || DR || CBS || ROADV || TS || typeof TRIP !== 'undefined' && !!TRIP /* 他坐車回來演完再說 */ || (S.qq || []).some(q => q.key === 'kidnap' && !qBed(q) && !qAway(q)) || document.querySelector('#mission.on, #end.on, #dying.on, #evp.on, #thea, #pop.on, #opCv');
function tourLate(){ const T = S.tour, h = H(), hr = hourOf(); if (!T || !T.delayed) return;
  if (T.y !== curY()) { if (!tourBusy()) runTour(1); return; }   // 舊存檔拖過年的：直接比完
  if (S.agOut) { T.due = null; T.aw = 0; return; }
  if (h.act === 'bed' || h.bedDays > 0) { if (tourBusy()) return; S.tour = null; ev('warn', '武鬥大會', `${h.name}還在${bedN(h)}，只好棄權`); say(L('tSad')); save(); return; }
  if (T.due == null) { if (!tourHome(h) || S.defPend /* §D6-4：怪物潮已經來了，先守完 */) { T.aw = 1; return; } if (tourBusy()) return;   // 他在外面：等他回村子，隔天早上才去；你剛回來的那張卡還沒看完：先等
    if (S.day % 12 === 11 && monEnd() && (hr >= 12 || T.aw)) return;   // 今年最後一週，明天就過年了：不約明天，換年時他自己去比完
    T.nx = hr < 12 && !T.aw ? 0 : 1; T.aw = 0; T.due = dk() + T.nx; if (T.nx) { if (hr < 22) say(T.back ? '明天一早就去大會！' : '你回來了！明天一早就去大會'); } T.back = 1; save(); return; }
  if (dk() < T.due) return;
  if (dk() > T.due || hr >= 13) { T.due = null; return; }   // 那天早上沒空開（下午才輪到）：重排
  if (!tourHome(h) || tourBusy() || hr < (T.nx ? 8 : 6.5)) return;
  T.delayed = 0; T.due = null; T.wait = 1; ask('tStrat', tdQ0(), ['開打'], {}, 1); }
setInterval(() => { try { if (!S || offline || OFFP || performance.now() < 8000 || !lifeOk(H())) return;
  if (S.tourMs && !S.tourRep && !document.querySelector('#mission.on, #pop.on')) { S.msgs.push(...S.tourMs); S.tourMs = null; if (S.msgs.length > 80) S.msgs.splice(0, S.msgs.length - 80); renderFeed(true); save(); }   // 年底自己比完的：結果看完才寫進訊息列
  if (S.tourRep && !S.agOut) { if (tourBusy() || MTURN) return; const r = S.tourRep; S.tourRep = null; if (r.nw) news('good', r.nw); if (r.my && r.my.length) tourReplay(r); else tourPop(r.y, r.log, r.place, r.champ, r.fame); save(); return; }
  tourLate(); } catch (e) { console.error(e); } }, 700);
// ================= 每天 =================
function ev10Tick(){ if (!S || !H()) return;
  if (S.poach && S.pchWk !== dk() && !popHold() /* §J5-序：月結卡看完再來 */ && !['dead', 'retired', 'left', 'dying'].includes(H().act)) { S.pchWk = dk(); try { poachTick(H()); } catch (e) { console.error(e); } }   // v21.49（開發者 12/12 選甲）：挖角的等待照週算，每週看一次
  if (S.e10Day === S.day) return; S.e10Day = S.day; const h = H(); if (['dead', 'retired', 'left', 'dying'].includes(h.act)) return;
  if (S.pchWk !== dk() && !(S.poach && popHold())) try { poachTick(h); } catch (e) { console.error(e); }   /* v21.49：這週已經看過挖角就不再看（檢查員：同一下看兩次） */ try { elderTick(h); exHeroLetter(); } catch (e) { console.error(e); }
  if (S.defPend && S.day > S.defPend.until && !(h.mission && h.mission.defW) /* 正在村口打：打完那場再算 */) { if (h.offMis && h.offMis.o && h.offMis.o.defW) delete h.offMis;   /* 放著沒接回來的那場，跟村子自己守的算同一次 */ S.defPrep = S.defPend.P || null;   /* §D6-2：花錢準備的照算 */ S.defPend = null; S.queue = S.queue.filter(x => !x.defW); S.offers = (S.offers || []).filter(x => !x.defW); defenseRun(h); } }
