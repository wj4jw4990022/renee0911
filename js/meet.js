// §I7-6　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// v20.85 第二批（開發者 12/8 定案，規格樹「別人開口（要你回答的題）12/8」）
// ① 問他的（記者採訪、新人下戰帖）：那個人走到他旁邊開口，他照個性自己回答，兩句都寫進訊息列
// ② 問你的：說話框放在經紀人列下面（頭像＋名字＋那句話），選項是框裡一排金黃按鈕，倒數是框底一條細線；回答完才把「問的話＋你的回答」一起補進訊息列
// ③ 經紀人列：上面三行字（日期、錢天氣、你在做什麼），下面一格圖（你在事務所／出門；來找你的人走進來）
// ④ 他在屋裡：不用小窗，整個畫面淡換成屋子裡面（map.js drawPip）
// ⑤ 他的狀態列：平常在右下、訊息列上面；打開面板時回到經紀人列下面（面板不蓋住他在做什麼）

// ---------------- 誰在問 ----------------
const Q_AUTO = ['interview', 'rookie'];   // 問他的：他自己答
const QP = {};
const seedP = (k, n, sex, age, cloth) => QP[k] || (QP[k] = { seed:'q-' + k, name:n, sex, age, _cloth:cloth });
const QSEED = { audit:['王國稽查官', 'm', 52, '#3a4a6a'], debt:['來要錢的人', 'm', 40, '#5a3a3a'], guild:['商會的人', 'm', 45, '#8a6a2a'] };
const qSeed = k => QSEED[k] ? seedP(k, ...QSEED[k]) : null;
// 回傳 { p:畫頭像和小人用的人, n:名字, t:頭銜, id／s／a：存進訊息用 }；他自己問的 hero:1；沒有人（旁白題）回傳 null
function qWho(q){
  if (!q) return null; const h = H(), k = q.key;
  if (!q.text.startsWith('（')) return { p:h, n:h.name, hero:1 };
  const N = id => { const n = npc(id); return n && n.alive && !n.gone ? { p:n, n:n.name, t:n.title === '村長' ? '村長' : '', id } : null; };
  if (k === 'donate' || k === 'vbuild' /* §村 */) return N('mayor');
  if (k === 'vAudit') return { p:qSeed('audit'), n:'王國稽查官', s:'audit' };
  if (k === 'contract') return { p:qSeed('guild'), n:'商會的人', s:'guild' };
  return null;
}
// 存在訊息裡的「誰」→ 畫頭像用的人
function whoP(w){ if (!w) return null; try { if (w.id === 'kid') { const c = H() && H().child; return c && c.name === w.n ? kidP(c) : null; } if (w.id) return npc(w.id) || null; if (w.s) return qSeed(w.s); } catch (e) {} return null; }
function npcMsg(w, text){ addMsg('npc', text); const m = S.msgs[S.msgs.length - 1]; if (m) { m.w = { n:w.n, id:w.id, s:w.s, a:w.a }; m.loc = locName(H()); } if (!offline) renderFeed(true); }
// 回答完：把問的那句補進訊息列（他問的寫成他說的話、別人問的寫成那個人說的話、旁白照舊）
function qLog(q){ const w = qWho(q); if (!w) { sysSee(q.text); return; } if (w.hero) addMsg('hero', q.text); else npcMsg(w, q.text.replace(/^（|）$/g, '')); }

// ---------------- 問他的：他自己答 ----------------
const MEET = { q:null };
const MEET_V = .04;   // 走路速度（村子座標／毫秒，跟村民差不多）
// 時間軸：從畫面外走進來 → 開口 3 秒 → 他回答 → 再站 3.5 秒 → 走出畫面（檢查表 #3：人要先站在畫面外，走進來）
const meetT = M => { const w = M.d / MEET_V, x = M.q && M.q.key === 'myDuel' ? 2500 : 0 /* §B4-3-戰：下戰帖多一句對手的回話 */; return { walk:w, ask:w + 3000, stay:w + 6500 + x, end:w + 6500 + x + (M.d + 40) / MEET_V }; };
// 他被問話時停下手邊的事（檢查表 #23），回答完再走
const meetHold = () => !!(MEET.q && !offline && performance.now() - MEET.t0 < meetT(MEET).ask + (MEET.q.key === 'myDuel' ? 5200 /* §B4-3-戰：等對手回完話才走 */ : 1800));
function meetPick(q){ const h = H(), d = q.data || {};
  if (q.key === 'interview') { if (d.sc && q.opts.includes('哭著道歉') && hx(h, 'E') > .6) return 3; if (h.trait === 'hot' || dw(h, 'status')) return 1; return 0; }   // v22.46：不老實的人五成機會「爆料對手」拿掉；道歉照舊傳 3
  if (q.key === 'rookie') return h.trait === 'brave' || h.trait === 'hot' || dw(h, 'status') ? 0 : 1;
  return 0; }
function meetWho(q){ if (q.key === 'interview') { const n = npc('reporter'); return n ? { p:n, n:n.name, id:'reporter' } : { p:qSeed('guild'), n:'記者', s:'guild' }; }
  const nm = (q.data && q.data.nm) || '新人'; return { p:seedP('rk-' + nm, nm, 'm', 19, '#c04a3a'), n:nm }; }
const meetLine = q => { const m = q.text.match(/「(.+?)」/); return m ? m[1] : q.text.replace(/^（|）$/g, ''); };
const meetCan = () => !offline && H() && typeof heroMap === 'function' && heroMap(H()) === 'vil' && !V.inside && V.x != null && !(typeof heroHidden === 'function' && heroHidden(H()));
const lfeOn = () => !offline && typeof LFE !== 'undefined' && !!LFE;   // v22.07 檢查員：人生大事演出中，記者、新人先在旁邊等，演完才走過來
const meetWait = () => (S.meetWait = S.meetWait || []);   // 排著的存進存檔，重新整理不會不見
function meetAsk(q){
  if (lfeOn()) { meetWait().push(q); return; }
  if (MEET.q && !MEET.done) meetResolve();   // 上一個還沒演完：直接收尾
  const w = meetWho(q); Object.assign(MEET, { q, w, line:meetLine(q), t0:performance.now(), done:false, said:false, d:Math.ceil(190 / ((typeof cam !== 'undefined' && cam.z) || 2)) + 10, bx:null });
  if (!meetCan()) { meetResolve(); MEET.q = null; } }
// 人生大事演完：排著的記者、新人接著走過來（不在村子就照原本當場收尾）；不靠畫面，出村也會處理
setInterval(() => { try { if (typeof S === 'undefined' || !S || !S.meetWait || !S.meetWait.length || lfeOn() || (MEET.q && !MEET.done)) return; meetAsk(S.meetWait.shift()); } catch (e) { console.error(e); } }, 1000);
function meetResolve(){ const q = MEET.q; if (!q || MEET.done) return; MEET.done = true;
  if (!MEET.said) { MEET.said = true; npcMsg(MEET.w, MEET.line); }
  const i = meetPick(q); TALKN++;
  try { if (q.key === 'interview' && i === 3) say('對不起……我會好好反省。'); if (q.key === 'rookie' && i === 1) say(pickS(['……我沒空陪新人玩。', '改天吧，今天沒興致。']));
    (QH[q.key] || (() => {}))(i, q.data); } catch (e) { console.error(e); } finally { TALKN--; }
  if (!offline) { renderTop(); renderFeed(); } }
// 畫在村子裡（世界座標）：那個人從右邊走過來，頭上先冒「！」，停下來開口
function meetDraw(now){ const M = MEET; if (!M.q) return;
  if (!meetCan()) { meetResolve(); M.q = null; return; }
  const dt = now - M.t0, T0 = meetT(M); if (dt > T0.end) { M.q = null; return; }
  if (dt > T0.walk && !M.said) { M.said = true; npcMsg(M.w, M.line); }
  if (dt > T0.ask) meetResolve();
  const y = V_WALK + VOFF[V.t || 0], k = Math.min(1, dt / T0.walk), out = Math.max(0, dt - T0.stay) * MEET_V, x = V.x + 20 + M.d * (1 - k) + out;
  drawSprite(ctx, M.w.p, x, y, false, now, { moving:k < 1 || out > 0, left:out <= 0, noEmo:true });
  if (dt > T0.walk - 1200 && dt < T0.walk + 500) emoAt('想到了', x, y - 18, now);   // 快走到時頭上冒「！」
  M.bx = x; M.by = y; }
function meetTopBub(){ const M = MEET; if (!M.q || M.bx == null) return; const dt = performance.now() - M.t0, T0 = meetT(M); if (dt < T0.walk || dt > T0.ask + 600) return;
  if (BUB.cur && !BUB.cur.pin && dt < T0.ask) BUB.cur = null;   // 他先別插話
  drawBubble(M.line, 180 + (M.bx - cam.x) * cam.z, SH / 2 + (M.by - cam.y) * cam.z - 18 * cam.z - 2); }

// ---------------- 經紀人列：字在上、圖在下 ----------------
const QV = { q:null, t0:0 };
// §K2-7-1 左上角「甲」（方絢 12/25）：日期天氣、時間靠右 → 金幣一格 → 小窗 → 在做什麼那一行（右邊小箭頭，點一下收掉小窗、再點打開）
function meSetup(){ if ($('meSc')) return; const T = $('tcard'), w = document.createElement('div'); w.id = 'meWin'; const c = document.createElement('canvas'); c.id = 'meSc'; c.width = 180; c.height = 62; w.appendChild(c); T.appendChild(w);
  const b = document.createElement('button'); b.id = 'meTg'; b.type = 'button'; b.innerHTML = `<i class="meq" hidden>${IC('問號', 1.25)}</i><span id="meT2"></span><b class="mea"></b>`; T.appendChild(b);
  b.onclick = e => { if (!S) return; if (ME_LOW) { ME_LOW = 0; ME_LQ = S.q; e.stopPropagation(); return meRow(); }   /* 為了讓出位置先收著的：點了就打開，這一題不再收 */
    if (!S.meSh && byeDoor() && !e.target.closest('.mea')) return;   // 打開著、有人在門口等：點字照舊是請他進來（交給整張卡），點箭頭才收
    e.stopPropagation(); meShut(!S.meSh); };
  T.onkeydown = e => { if (e.target === T && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); T.click(); } };
  meRow(); requestAnimationFrame(() => requestAnimationFrame(() => T.classList.add('mean'))); }   // 剛打開遊戲直接擺好，不演滑動
// 收起來記在存檔（S.meSh）：下次打開照舊，新遊戲是打開的
function meShut(on){ if (on) S.meSh = 1; else delete S.meSh; meRow(); if (typeof save === 'function') save(); }
// 他在問你問題、問題框會壓到他的時候（多半是手機瀏覽器有網址列、畫面矮）：小窗先收起來讓位置，答完自己打開。有人在小窗裡找你的時候不收；不動存檔裡記的
let ME_LOW = 0, ME_LQ = null, ME_MV = -1e9;   // ME_MV：小窗什麼時候開始收放（0.24 秒），那一下選單頁先不重算高度，免得跳兩次
function meLow(){ const bx = $('qbox'), q = S.q; if (!q || !bx || offline || S.meSh || ME_LQ === q || bx.style.visibility === 'hidden' || !(qWho(q) || {}).hero) { ME_LOW = 0; return; }
  const A = $('app').getBoundingClientRect(); if (bx.hidden) { ME_LOW = ME_LOW || A.height < 800 ? q : 0; return; }   // 開場白還在講、選項還沒出來：矮畫面先收好，連問兩題也不會開一下又收
  if (ME_LOW === q) return; const z = UIZ || 1, t = $('tcard').getBoundingClientRect(), h = bx.getBoundingClientRect().height; if (h) ME_LOW = t.bottom - A.top + 8 * z + h > A.height * .44 ? q : 0; }
// 收著的時候有人來找你：那一行變黃、多一個問號，不會自己打開
function meRow(){ const T = $('tcard'), b = $('meTg'); if (!T || !b || !S) return; meLow(); const sh = !!S.meSh || !!ME_LOW, w = !!S.meSh && !offline && /(來找你|來敲門|在門口等你)$/.test($('meT2').textContent);   // 看那一行寫什麼，顏色和字一定對得上
 
  if (T.classList.contains('mesh') !== sh) { T.classList.toggle('mesh', sh); ME_MV = performance.now(); if (sheetT) setTimeout(() => { if (sheetT) sheetMax(); }, 300); }   /* 小窗收好、開好以後，選單頁的高度跟著重算 */
  if (b.classList.contains('w') !== w) { b.classList.toggle('w', w); b.querySelector('.meq').hidden = !w; }
  const a = b.querySelector('.mea'), t = sh ? '▼' : '▲'; if (a.textContent !== t) { a.textContent = t; b.setAttribute('aria-expanded', sh ? 'false' : 'true'); b.setAttribute('aria-label', sh ? '打開經紀人小窗' : '收起經紀人小窗'); } }
// v20.88（開發者 12/8 選乙）：晚上 10 點到早上 6 點，你在事務所後面的小房間睡；半夜有人來就敲門把你叫醒，答完躺回去睡
//   開發者 12/8：這行字不寫「你：」
const ME = { bed:null, t0:-1e9 }, ME_WALK = 2200, QI_KNOCK = 1300;
const meNight = () => { const hr = hourOf() % 24; return hr >= 22 || hr < 6; };
// v21.00（開發者 12/8「明明陪勇者出去，卻在事務所看見經紀人還在裡面」）：陪他去的時候，左上這格的事務所空著、字寫陪他在做什麼
function meWith(){ try { const h = H(), z = h && typeof lzOn === 'function' ? lzOn(h) : null; if (z && z.k === 'boss' && z.done && z.bigAsk && typeof bigLate === 'function' && bigLate() && bigAny()) return z;   /* §I7-15 v23.07：陪完一起走回事務所談大事，這段你還跟著他 */ return z && (z.with || z.k === 'boss') && !z.done && !(typeof lzByed === 'function' && lzByed(z)) && !lzHomeward(h) /* §I2-3c */ && !(typeof lzDnWait === 'function' && lzDnWait(h, z)) /* v23.07：他先回家吃晚餐時你還在事務所 */ ? z : null;   /* v21.51：陪完了就不再寫陪他；v21.99（開發者 12/15 截圖「明明在酒館一起吃飯，左上寫在事務所看委託」）：約好一起吃飯、散步、慶功宴的那晚也算你出門了 */ } catch (e) { return null; } }
const byeDoor = () => { try { const w = byeWait(); return w && !S.q && !S.bq && !(S.qq || []).some(q => !qAway(q)) && !meWith() && byeAtDoor(w) ? w : null; } catch (e) { return null; } };
function meText(now){ const o = S.agOut, q = S.q, v = q ? qWho(q) : null;
  if (v && !v.hero) return (v.t || '') + v.n + (meNight() && !o && now - QV.t0 < QI_KNOCK ? '來敲門' : '來找你');
  if (o && typeof BIZ !== 'undefined') return (o.k === 'class' ? `上課：${AG_CLASS[o.sk]}` : `${BIZ[o.k].n}・${BIZ_ACT[o.a]}`) + (typeof bzNow === 'function' && o.back ? `・還要 ${dayTxt(Math.max(0, o.back - bzNow()))}` : '');   // v21.00：右下小窗拿掉，剩幾天寫在這行
  { const z = meWith(); if (z && z.k === 'boss' && z.done) return `和${H().name}走回事務所`; if (z && z.k === 'boss') { const n = H().name; return ({ meal:`和${n}一起吃飯`, walk:`和${n}一起散步`, party:`和${n}開慶功宴` })[z.dk || (z.meal ? 'meal' : '')] || `和${n}喝一杯`; }   // v21.99：約他的那晚，寫你們在做什麼（不寫「陪」）
    if (z) { const L = typeof LZ !== 'undefined' && LZ[z.k]; return `陪${H().name}・${typeof hidGv === 'function' && hidGv(z) ? '在墓園附近散步' : L ? (L.txt ? L.txt(z) : L.n) : '出去'}`; } }
  if (!o) { const w = byeDoor(); if (w) return `${w.name}在門口等你`; }   // v21.57：老了來道別的熟面孔，點這格就請他進來
  if (now - ME.t0 < ME_WALK) return ME.bed ? '回後面房間睡覺' : '起床，回事務所';
  return ME.bed ? '在後面房間睡覺' : '在事務所看委託'; }
const MEINK = '#3f2631';
const meR = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const meRM = (g, n, x, yb) => { if (!ART.room || !ART.room[n]) return; const c = rideCanvas(n, 'room'); g.drawImage(c, Math.round(x), Math.round(yb) - c.height); };
// 門（外框兩格粗）：open＝開著（裡面黑、門板靠邊）
function meDoor(g, x, open){ meR(g, x - 2, 12, 22, 38, MEINK);
  if (open) { meR(g, x, 14, 18, 36, '#1d1a2e'); meR(g, x, 14, 6, 36, '#8a5a3c'); meR(g, x + 6, 14, 2, 36, MEINK); return; }
  meR(g, x, 14, 18, 36, '#a86c44'); meR(g, x + 2, 16, 14, 14, '#bd7a4e'); meR(g, x + 2, 32, 14, 16, '#bd7a4e'); meR(g, x + 13, 31, 3, 3, '#f7c94a'); }
function meZz(g, x, y, now){ const k = Math.floor(now / 250) % 3; g.fillStyle = '#cfd8ff'; g.font = '8px Cubic11, sans-serif'; g.fillText('z', x, y + 8 - k); if (k) { g.font = '10px Cubic11, sans-serif'; g.fillText('Z', x + 6, y + 2 - k); } }
function meKnock(g, now){ if (Math.floor(now / 350) % 2 === 0) { g.fillStyle = '#f7c94a'; g.font = '9px Cubic11, sans-serif'; g.fillText('叩叩', 26, 26); }
  meR(g, 53, 16, 5, 12, MEINK); meR(g, 54, 17, 3, 7, '#f7c94a'); meR(g, 54, 25, 3, 2, '#f7c94a'); }
const meLie = (g, me, now) => { drawSprite(g, me, 60, 37, true, now, { moving:false, noEmo:true }); meRM(g, 'blk_rent', 62, 42); };
const meOut = () => S.agOut && !(LFE && LFE.k === 'first');   // v23.13：談案子談到一半回門口接新人，這格就畫空的桌子
function meCard(now){ const c = $('meSc'); if (!c || offline) return; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, 180, 62);
  const q = S.q, v = q ? qWho(q) : null, vis = v && !v.hero && v.p;
  if (q !== QV.q) { QV.q = q; QV.t0 = now; }
  const wz = meWith(), bed = meNight() && !S.agOut && !wz; if (ME.bed === null) ME.bed = bed; else if (bed !== ME.bed) { ME.bed = bed; ME.t0 = now; }   // 換狀態時走一段（遊戲一開就在床上的話不用走）
  const t = meText(now), te = $('meT2'); if (te && te.textContent !== t) te.textContent = t;
  let fx = null;   // 蓋在夜色上面的字（Zz、叩叩）
  try {
    if (meOut() && !vis && typeof agAnim === 'function') { if (!ME.ag) { ME.ag = document.createElement('canvas'); ME.ag.width = 100; ME.ag.height = 54; }   // v21.00：你出門時，左上這格畫原本右下小窗那段（走出事務所、搭車、進公會坐下來談）
      if (agAnim(ME.ag)) { g.save(); g.translate(-2, 62 - 54 * 1.82 + 6); g.scale(1.82, 1.82); g.drawImage(ME.ag, 0, 0); g.restore(); return; } }
    if (meOut() && !vis) { g.fillStyle = '#a8d8f0'; g.fillRect(0, 0, 180, 40); g.fillStyle = '#7cbf5a'; g.fillRect(0, 36, 180, 8); g.fillStyle = '#c8a878'; g.fillRect(0, 44, 180, 18);
      g.save(); g.translate(90, 56); g.scale(1.8, 1.8); drawSprite(g, bossP(), 0, 0, false, now, { moving:true, noEmo:true }); g.restore(); return; }
    if (typeof cbMe === 'function' && cbMe() && !(wz && !vis)) { g.save(); g.translate(-2, 62 - 54 * 1.82 + 6); g.scale(1.82, 1.82); fx = cbMeCard(g, now, vis, v, ME.bed, now - ME.t0 < ME_WALK ? (now - ME.t0) / ME_WALK : -1); { const bd = capBedIn(H()) && !vis ? 'cap0B' : ME.bed && now - ME.t0 >= ME_WALK ? (fx === 'zz' ? 'cap0Z' : 'cap0B') : 'cap0'; if (rmDark(bd === 'cap0Z')) rmLit(g, bd, now); } g.restore(); if (fx) { g.save(); g.translate(-2, 62 - 54 * 1.82 + 6); g.scale(1.82, 1.82); meZz(g, 74, 16, now); g.restore(); } return; }   // §A2-5-1：你住在王都分部
    g.save(); g.translate(-2, 62 - 54 * 1.82 + 6); g.scale(1.82, 1.82);
    const me = bossP(), wk = now - ME.t0 < ME_WALK ? (now - ME.t0) / ME_WALK : -1;
    if (wk >= 0) {   // 走去後面房間／早上走回桌子：事務所右邊開一扇門
      meRM(g, 'my_office', 0, 54); meR(g, 82, 12, 22, 38, MEINK); meR(g, 84, 14, 18, 36, '#1d1a2e'); meR(g, 84, 14, 6, 36, '#8a5a3c');
      const x = ME.bed ? 52 + 44 * wk : 96 - 44 * wk; drawSprite(g, me, x, 50, false, now, { moving:wk < 1, left:!ME.bed, noEmo:true }); }
    else if (ME.bed) {   // 後面的小房間
      g.drawImage(rmCv('me'), 0, 0); meRM(g, 'bed_rent', 50, 48); meRM(g, 'stool', 34, 48);
      const knock = vis && now - QV.t0 < QI_KNOCK; meDoor(g, 6, vis && !knock);
      if (vis && !knock) { drawSprite(g, v.p, 14, 50, false, now, { moving:false, noEmo:true }); drawSprite(g, me, 34, 50, false, now, { moving:false, left:true, noEmo:true }); }
      else { meLie(g, me, now); fx = knock ? 'knock' : 'zz'; } }
    else { meRM(g, 'my_office', 0, 54); if (typeof elvShelf === 'function') elvShelf(g);   // §J4-6：前代帶來的小東西放在書櫃上
      if ((wz && !vis) || (typeof LFE !== 'undefined' && LFE && typeof LFE_ME !== 'undefined' && LFE_ME[LFE.k] && lfeMe() && !S.q)) {}   // 陪他出去了、你在人生大事現場（v22.07）：桌子空著
      else if (vis) { const k = Math.min(1, (now - QV.t0) / 1000), x = 14 + 26 * k; drawSprite(g, v.p, x, 50, false, now, { moving:k < 1, left:false, noEmo:true }); drawSprite(g, me, 62, 50, false, now, { moving:false, left:true, noEmo:true }); }
      else if (byeDoor()) { drawSprite(g, byeDoor(), 14, 50, false, now, { moving:false, noEmo:true }); drawSprite(g, me, 52, 50, false, now, { moving:false, left:true, noEmo:true }); meR(g, 22, 22, 12, 13, MEINK); meR(g, 24, 24, 8, 9, '#ffd23f'); meR(g, 26, 25, 4, 1, MEINK); meR(g, 29, 26, 1, 2, MEINK); meR(g, 27, 28, 2, 1, MEINK); meR(g, 27, 31, 2, 1, MEINK); }
      else drawSprite(g, me, 52, 50, false, now, { moving:false, noEmo:true }); }
    const inRm = ME.bed && wk < 0; if (inRm && rmDark(fx === 'zz')) rmLit(g, fx === 'zz' ? 'meZ' : 'me', now);   // 後面的小房間：燈的四周亮
    g.restore();
    if (!inRm && rNight()) { g.fillStyle = 'rgba(20,24,60,.28)'; g.fillRect(0, 0, 180, 62); }
    if (fx) { g.save(); g.translate(-2, 62 - 54 * 1.82 + 6); g.scale(1.82, 1.82); if (fx === 'knock') meKnock(g, now); else meZz(g, 74, 16, now); g.restore(); }
  } catch (e) { g.restore && g.restore(); } }

// ---------------- 位置：說話框、他的狀態列 ----------------
let ACT_UP = null;
function actPlace(){ const r = $('actRow'); if (!r) return; const up = !!(typeof sheetT !== 'undefined' && sheetT);
  if (up !== ACT_UP) { ACT_UP = up; r._zp = null; /* v21.02（開發者 12/8 右下角勇者動態跑到訊息列下面）：搬動後要重新量位置，不然以為算過了就跳過、掉回最底下 */ if (up) { $('tcol').appendChild(r); r.classList.remove('br'); r.style.bottom = ''; } else { $('app').appendChild(r); r.classList.add('br'); } } }
// v21.00（開發者 12/8 用 Safari：狀態列掉到訊息列後面、屋內畫面被訊息列擋住）：整個介面有縮放（zoom），Safari 和 Chrome 對縮放後的上下位置算法不一樣，
//   原本用「距離 ÷ 縮放」算，在 Safari 上會偏掉 → 改成實際量：放在 0 和 100 各量一次，算出要放多少才會讓邊剛好對到 target（畫面座標）
function zPlace(el, prop, target){ const tg = Math.round(target), key = tg + '|' + innerWidth + 'x' + innerHeight + '|' + el.className; if (el._zp === key) return; el._zp = key;
  const edge = () => { const q = el.getBoundingClientRect(); return prop === 'bottom' ? q.bottom : q.top; };
  el.style[prop] = '0px'; const e0 = edge(); el.style[prop] = '100px'; const e1 = edge(), k = (prop === 'bottom' ? e0 - e1 : e1 - e0) / 100 || 1;
  el.style[prop] = Math.round((prop === 'bottom' ? e0 - tg : tg - e0) / k) + 'px'; }
function meetTop(now){
  try { meCard(now); meRow(); } catch (e) {}
  try { meetTopBub(); } catch (e) {}
  try { actPlace(); const ap = $('app').getBoundingClientRect(), z = UIZ || 1, r = $('actRow');
    if (!ACT_UP && r) { const ch = $('chat').getBoundingClientRect(); zPlace(r, 'bottom', ch.top - 8 * z); r.hidden = $('app').classList.contains('chatx'); }
    const bx = $('qbox'); if (bx && !bx.hidden) { const tb = $('tcard').getBoundingClientRect(); zPlace(bx, 'top', tb.bottom + 8 * z);
      const off = ($('evp') && $('evp').classList.contains('on')) || $('app').classList.contains('chatx'); bx.style.visibility = off ? 'hidden' : ''; }
  } catch (e) {} }
// 屋內大畫面可以用的上下界（畫面座標 360 寬）：上面避開經紀人列和說話框，下面避開他的狀態列和訊息列
function fullBox(){ let top = 8, bot = SH - 8;
  try { const r = cv.getBoundingClientRect(), u = 360 / r.width;
    ['tcol', 'qbox'].forEach(id => { const e = $(id); if (!e || e.hidden || e.style.visibility === 'hidden') return; const q = e.getBoundingClientRect(); if (q.height) top = Math.max(top, (q.bottom - r.top) * u + 6); });
    [ACT_UP ? '' : 'actRow', 'chat'].forEach(id => { const e = id && $(id); if (!e || e.hidden || !e.getClientRects().length) return; const q = e.getBoundingClientRect(); if (q.height && q.top > r.top + 100) bot = Math.min(bot, (q.top - r.top) * u - 6); }); } catch (e) {}
  return { top, bot }; }
// §K2-6 v23.14（細跑第 19 條，方絢 12/23 選「都固定不動」）：屋裡大畫面的上下界。原本用 fullBox 量當下的說話框和訊息列，訊息變長變短、跳出問題，房子就跟著上下跳
//   現在照固定的大小留位置：上面留經紀人列，下面留三行訊息加他的狀態列；問題框蓋在屋頂那邊，不推房子。選單開著（面板佔掉半個畫面）時照舊量
let HOUSE_PB = 0; const HOUSE_LOW = 150;   // 訊息列（平常三行）＋狀態列＋間隔，畫面上的點數
function houseBox(){ if (ACT_UP) return fullBox(); try { const r = cv.getBoundingClientRect(), u = 360 / r.width, z = UIZ || 1, t = $('tcard').getBoundingClientRect(), a = $('app').getBoundingClientRect(); if (!$('app').classList.contains('chatx')) HOUSE_PB = Math.max(0, parseFloat(getComputedStyle($('chat')).paddingBottom) - 4 || 0);   // 手機底部橫條的高度；紀錄打開時量不到，用平常那個
    const mw = $('meWin'), lo = mw ? Math.max(0, 68 * z - mw.getBoundingClientRect().height) : 0;   // §K2-7-1：小窗收起來時照打開的高度算，房子不跟著上下跳
    return { top:Math.max(8, t.height ? (t.bottom + lo - r.top) * u + 6 : 152 * z), bot:Math.min(SH - 8, (a.bottom - r.top - (HOUSE_LOW + HOUSE_PB) * z) * u - 6) }; } catch (e) { return fullBox(); } }
