// §A1 §A1-4 §Z8　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · main.js：存檔、主迴圈、開始遊戲（要最後載入）
// 這幾個檔案共用同一個全域範圍，要照 index.html 裡的順序載入
'use strict';
// ================= 存檔 =================
const VW_OLD = 1473, GX_OLD = 1395;   // v21.89 以前村子的寬度、村口的位置
function fixHero(h){
  if (!h.hex) h.hex = rollHex(h.trait, h.trait2); if (!h.des) h.des = rollDes(h.goal);
  if (!h.desK) { const km = (typeof S !== 'undefined' && S ? S.day : 0) - (h.born || 0); h.desK = [0, 1].map(i => km >= DES_REVEAL[i] || i < (h.desEarly || 0) ? 1 : 0); }   // v19.34：舊存檔已經露出的照算
  if (!h.wv) { if (h.x > 1727) h.x += 100; if (h.tx > 1727) h.tx += 100; [['y'], ['ty']].forEach(([k]) => { if (h[k] > 150) { const c = clamp(Math.floor((h[k] - 82) / 110), 0, 3); h[k] = 142 + c * 74; } }); h.wv = 61; if (h.x > 1827) h.x += 100; if (h.tx > 1827) h.tx += 100; h.wv = 64; }   // v19.59～61：野外每層變矮（110→74）、草原加寬 100，舊存檔的位置跟著挪
  if (h.wv === 61) { if (h.x > 1827) h.x += 100; if (h.tx > 1827) h.tx += 100; h.wv = 64; }   // v19.64：草原再加寬 100
  if (h.wv === 64) { const mapX = x => { let o0 = VW_OLD + 24, n0 = VW_OLD + 24; for (let i = 0; i < WSEG.length; i++) { const ow = WSEG_OLD64[i], nw = WSEG_OLD71[i] /* §A2-寬：那時候的寬度 */; if (x < o0 + ow + 14) return x < o0 ? x : n0 + Math.min(x - o0, nw); o0 += ow + 14; n0 += nw + 14; } return x - o0 + n0; }; h.x = mapX(h.x); h.tx = mapX(h.tx); h.wv = 65; }   // v19.65：路線加寬，舊存檔位置跟著挪
  if (h.wv === 65) { if (h.x > 1941) h.x += 200; if (h.tx > 1941) h.tx += 200; h.wv = 67; }   // v19.67：草原再加寬 200
  if (h.wv === 67) { if (h.x > 2595) h.x += 340; if (h.tx > 2595) h.tx += 340; h.wv = 70; }
  if (h.wv === 70) { const e = CAP.x0 - (WSEG[0][2] - WSEG_OLD71[0]) - (WSEG[1][2] - WSEG_OLD71[1]) + 494 /* §A2-寬：那時候王都的位置 */, mv = x => x > e ? x + 320 : x; h.x = mv(h.x); h.tx = mv(h.tx); if (h.campX != null) h.campX = mv(h.campX); [h.dlv, h.dlv2].forEach(d => { if (!d) return; if (d.x != null) d.x = mv(d.x); (d.tr || []).forEach(p => { p[0] = mv(p[0]); }); }); h.target = null; h.fighting = false; h.gSpot = null; h.leg = null; h.wv = 71; }   // §A2-5 12/22：王都 480 → 800，荒地以後往右挪 320
  if (h.x != null && h.tx != null) { if (typeof wallKeep === 'function') wallKeep(h); /* §A2-5-界：先收牆再擺王都高度 */ capStand(h); }   // §A2-5 12/26：舊存檔停在王都的，一打開就站到石板路上
  // v19.70：王都加寬 340
  h.mem = h.mem || []; h.charms = h.charms || [];
  if (!h.kidWish) h.kidWish = h.goal === 'family' ? 'want' : h.goal === 'dink' ? 'no' : pickKid();
  if (!GOALS[h.goal]) h.goal = V3MAP[h.goal] || pickGoal(h.trait);
  if (!h.said || !GOALS[h.said]) h.said = h.goal;
  if (h.honest == null) h.honest = 60; if (h.overconf == null) h.overconf = 1.05;
  h.sentHome = h.sentHome || 0; h.burn = h.burn || 0; h.stab = h.stab || 0; h.clues = h.clues || 0;
  h.zonesSeen = h.zonesSeen || []; while (h.zonesSeen.length < 7) h.zonesSeen.push(0);
  if (h.horse && !h.horse.name && typeof HORSE_NAMES !== 'undefined') h.horse = Object.assign({ bond:0, by:'self', born:h.horse.since || 0 }, h.horse, { name:pick(HORSE_NAMES), col:pick(HORSE_COLS) });   // v18.19：自己買的馬沒有名字（舊存檔）
  h.st = Object.assign({ self:0, forced:0, dgr:0, work:0, days:0, moodSum:0, heard:0, ignored:0, cared:0 }, h.st || {});
}
// §F3-洞-級 舊存檔（12/29 以前金錢、經驗副本照區域算）換成只看級數：頭目維持原本那麼強，級數照原本算在哪一區往上加（方絢 12/29「依建議」）。讀檔時做一次，記 D.lv1
//   放在這裡不放 duntix.js：讀檔（boot）比 duntix.js 早跑。只換贏過的：現在的級數、最高紀錄、掃蕩紀錄、打到一半那趟記的級數；要追的前輩紀錄有就加。
//   區用存檔裡記的（hz、掃蕩紀錄、gz），不看戰力；掃蕩紀錄和人生紀錄只認這一代的（上一代的不算這一位贏過）
const DK_ADD = [0, 0, 17, 30, 42, 46, 58];   // 原本算在哪一區（1 森林…6 魔王城）加幾級：ln(那區第一層 ÷ 森林第一層) ÷ ln(1.05)
function dkMig(D, gen = 1){ if (!D || D.lv1) return; D.lv1 = 1; const n = v => typeof v === 'number' && v > 0 ? v : 0, zc = v => Math.max(1, Math.min(6, Math.floor(v))), lg = D.lg || {};
  for (const k of [1, 2]) { const W = k === 1 ? 'gw' : 'xw', q = (D.sw || {})[k], tp = D.tp || {}, pt = D.pt || {}, z = zc(n(D.hz && D.hz[k]) || n(q && q.z) || (k === 1 ? n(D.gz) : 0) || 1), a = DK_ADD[z],
      won = n(D[W]) || n(tp[k]) || q && q.g === gen || lg[`${gen}-${k}-0`];
    if (q) { q.w = n(q.w) + DK_ADD[zc(n(q.z) || z)]; delete q.z; }
    if (n(pt[k])) pt[k] += a;
    if (!won || !a) continue; D[W] = n(D[W]) + a; if (n(tp[k])) tp[k] += a;
    const R = D.run; if (R && R.k === k && typeof R.w === 'number') R.w += a; }
  delete D.gz; delete D.hz; }
// §F3-洞-級（方絢 12/31 選乙「全部回第 1 級重打」）：級距拉大（每級強兩成）以前的級數不能沿用，金錢、經驗副本的級數、這一位和前輩的最高紀錄、掃蕩紀錄都歸零；一定排在 dkMig 後面（它會照 D.lg 把級數加回去）
//   金錢、經驗副本打到一半的那一趟取消：血、藥水、魔力、治癒次數、丟出去的金錢鏢先還他這關開始時的樣子（跟 dungeon.js dunRest 一樣），券不還。套裝副本不動。有東西被歸零才記 lv2n，進遊戲後說一聲（dungeon.js dunTick）
function dkMig2(o){ const D = o.dun; if (!D || D.lv2) return; D.lv1 = D.lv2 = 1; delete D.gz; delete D.hz; const pos = v => typeof v === 'number' && v > 0, R = D.run; let hit = pos(D.gw) || pos(D.xw);
  for (const k of [1, 2]) for (const f of ['tp', 'pt', 'sw']) if (D[f] && D[f][k] != null) { hit = true; delete D[f][k]; }
  D.gw = D.xw = 0;
  if (R && (R.k === 1 || R.k === 2)) { const h = o.hero; if (h && !R.rs && (D.gen == null || D.gen === (o.gen || 1)) /* 剛換勇者、舊的那一趟還沒清：不還到別人身上 */) { if (typeof R.hp === 'number') h.hp = R.hp; if (R.pots) Object.assign(h, R.pots); if (R.mp != null) h.mpv = R.mp; if (R.hl && h.sk && h.skDay === R.hl.w) h.sk.heal = R.hl.n; /* 同一週才還治癒次數 */ if (R.mg > 0) D.lv2g = R.mg; /* 金錢鏢的錢要記帳，進遊戲後才還（dungeon.js dunTick） */ } if (!R.rs) { D.sp = (D.sp || 0) + 1; D.lv2t = 1; } /* 方絢 12/31 選甲：更新取消的那一趟，票還他（還成可以留著的那種，哪一天、哪個副本都能用） */ D.run = null; hit = true; }
  if (hit) D.lv2n = 1; }
function migrate(o){
  if (o.tourBet) { o.gold = (o.gold || 0) + o.tourBet; o.betBack = o.tourBet; } delete o.tourBet;   // §名-2（方絢 12/24）：大會不押注了，押過的錢退回（紀錄在 events10.js 補一行）
  { const rb = q => q && (q.key === 'raceBet' || q.key === 'raceAmt'), q = rb(o.q) ? o.q : o.bq && rb(o.bq.q) ? o.bq.q : (o.qq || []).find(rb); if (q) { o.raceGo = { mode:q.data && q.data.mode }; if (rb(o.q)) o.q = null; if (o.bq && rb(o.bq.q)) o.bq = null; if (o.qq) o.qq = o.qq.filter(x => !rb(x)); } }   // §I5-3：停在「要下注嗎？」的，收起來直接開始跑
  { const dc = q => q && q.key === 'daily' && q.data && q.data.id === 'dice'; if (dc(o.q)) o.q = null; if (o.bq && dc(o.bq.q)) o.bq = null; if (Array.isArray(o.qq)) o.qq = o.qq.filter(q => !dc(q)); }   // §I2-10i：擲骰子那題拿掉了，剛好停在那題就收掉
  try { if (o.dun) dkMig(o.dun, o.gen || 1); } catch (e) { console.error(e); }   // §F3-洞-級（方絢 12/29）：金錢、經驗副本只看級數，舊存檔照原本算在哪一區換一次（上面 dkMig）
  try { dkMig2(o); } catch (e) { console.error(e); }   // §F3-洞-級（方絢 12/31）：級距拉大，舊級數全部回第 1 級（上面 dkMig2）
  try { crookMig(o); } catch (e) { console.error(e); }   // §惡-7-4 舊存檔的惡行、入獄、改過接到新故事（ui.js）
  if (o.q && o.q.key === 'lzOT') o.q = null; if (Array.isArray(o.qq)) o.qq = o.qq.filter(q => !q || q.key !== 'lzOT');   // §I2-3g：加班那題拿掉了，舊存檔剛好停在那題就安靜收掉
  [o.hero, ...(o.wall || [])].forEach(x => x && Array.isArray(x.log) && x.log.forEach(e => { if (e && typeof e.t === 'string') e.t = e.t.replace('舊傷突然復發，舊傷復發', '舊傷突然復發'); }));   // v23.14：舊存檔裡講兩次的那句
  { const p = o.pinCell; if (p && p.mat && /^\d_\d$/.test(p.k || '') && matTier(...matZI(p.k)) === 3) o.pinCell = null; }   // §製-3 12/26：打造不再用第 4 層強敵的素材，舊存檔正被叫去打那種的就收掉，不讓他白跑
  if (o.hero) { delete o.hero.bubble; delete o.hero.bq; }   // v17.27：舊存檔裡卡住的泡泡清掉
  { const cur = o.hero && o.hero.mission; if (o.agTasks) o.agTasks = o.agTasks.filter(t => !t.exam || (cur && cur.id === t.id)); if (o.queue) o.queue = o.queue.filter(t => !t.exam); }   // v22.46：升格考核改成開通新的一層／一區就算過，舊的考核任務收掉（正在打的那件打完照算）
  { const fix = x => { if (!x) return; if (x.cls === 'monk') x.cls = 'warrior'; if (x.cls === 'priest') x.cls = 'mage'; };   // v17：拿掉武僧、牧師
    fix(o.hero); (o.cands || []).forEach(fix); }
  if (o.wk == null) { o.wk = 0;   // v21.28：舊存檔從第 1 週開始；一輪一次的記號清掉、正在做的任務和每層打倒數換算成「週」的算法
    try { const h0 = o.hero; if (h0) { if (h0.mission && h0.mission.d0 != null) h0.mission.d0 = h0.mission.d0 * 4; ['nightHunt', 'lateWake', 'dayHunt', 'lastDrink', 'lastMeal', 'dayPick', 'lzWant', 'lzNext', 'lzAm', 'nightOrd', 'dayOut'].forEach(k => { delete h0[k]; }); }
      ['lz', 'dq', 'evening', 'welcome', 'tourShow', 'huntDay', 'thank', 'chR', 'pinCell', 'carry'].forEach(k => { delete o[k]; });
      Object.keys(o.cellK || {}).forEach(k => { o.cellK[k] = o.cellK[k] * 4; }); } catch (e) { console.error(e); } }
  if (!o.wk2) { o.wk2 = 1;   // v21.47：村民生病、施工、徵人從「第幾個月」換成「第幾週」
    try { (o.npcs || []).forEach(n => { if (n.sick) n.sick = n.sick * 4; }); if (o.build && o.build.until != null) o.build.until = o.build.until * 4; if (o.hireAt) o.hireAt = o.hireAt * 4; if (o.hireUntil) o.hireUntil = o.hireUntil * 4; } catch (e) { console.error(e); } }
  if (!o.ck2) { o.ck2 = 1; Object.keys(o.cellK || {}).forEach(k => { o.cellK[k] = Math.ceil(o.cellK[k] * (k[0] === '0' ? 32 / 52 : .5)); });
    const h0 = o.hero || {}; [h0.mission, h0.offMis && h0.offMis.o, ...(o.queue || []), ...(o.agTasks || [])].forEach(m => { if (m && m.lv && m.lv.ck == null) m.lv.ck = m.lv.kills || 0; }); }   // §任-4 v23.09：打倒 1 隻只算 1 隻，需要的隻數草原 52 → 32、其他減半，舊進度照同樣比例（進位，不倒退）
  if (typeof BOSS2 !== 'undefined') [...(o.offers || []), ...(o.queue || []), o.hero && o.hero.mission, o.hero && o.hero.offMis && o.hero.offMis.o, ...(o.wantQ || []).map(x => x && x.o)].forEach(m => { if (m && m.boss2 && m.D !== BOSS2.D) { m.D = BOSS2.D; m.xD = BOSS2.xD; } });   // §C3-難：舊存檔掛著、排著、正在做的深淵魔王，建議戰力換成新的（只是畫面上寫的和他肯不肯去，魔王的血不看這個）
  o.v = o.v === 3 ? 3 : 2; o.fame = o.fame || 0; if (o.rep == null) o.rep = 60; o.agDone = o.agDone || 0; o.queue = o.queue || []; o.agTasks = o.agTasks || []; if (o.agDay == null) o.agDay = -99; if (o.loan > 0) o.dkMig = 1; delete o.loan; delete o.debtSit; delete o.crisDue; delete o.crisAt; [o.q].forEach(q => { if (q && ['crisis', 'uwDebt'].includes(q.key)) o.q = null; }); if (o.qq) o.qq = o.qq.filter(q => !['crisis', 'uwDebt'].includes(q.key)); if (o.poach && o.poach.k === 'owe') o.poach = null; if (o.debtDays > 2 && !o.dkQ) o.debtDays = 2;   /* §G2-缺 高利貸、四選一拿掉：借的錢直接結清（dark.js 說一聲） */ o.debtDays = o.debtDays || 0 /* 方絢 12/23：原本每次打開遊戲都從 0 重算，常關掉的人永遠等不到周轉不靈那題 */; o.office = Object.assign({ gym:0, lounge:0, intel:0 }, o.office || {});
  if (!o.of5) { o.of5 = 1; const f = o.office;   // v22.16（開發者 12/15 事務所建築討論）：醫務室拿掉改成捐錢給診所（同一級）；廚房、酒窖、休息室併進交誼廳（取高的）
    if (o.build && ['clinic', 'kitchen', 'cellar', 'rest'].includes(o.build.k)) { f[o.build.k] = o.build.to; o.build = null; }   // 施工到一半的直接算蓋好
    o.clinicLv = Math.max(o.clinicLv || 0, f.clinic || 0); f.lounge = Math.max(f.lounge || 0, f.kitchen || 0, f.cellar || 0, f.rest || 0);
    ['clinic', 'kitchen', 'cellar', 'rest'].forEach(k => delete f[k]); }
  if (o.hero) delete o.hero.careP;   /* 以前談條件「重傷客戶付」：拿掉了 */ try { jobMig(o.hero); [...(o.wall || []), ...(o.npcs || [])].forEach(jobMigN); if (o.hero) rageMark(o.hero); if (!o.jbq) { o.jbq = 1; const jq = q => q && q.key === 'job'; if (jq(o.q)) o.q = null; if (o.bq && jq(o.bq.q)) o.bq = null; if (Array.isArray(o.qq)) o.qq = o.qq.filter(q => !jq(q)); } /* 停在舊的三選一那題：收掉，等他有空照新的兩條路重問 */ } catch (e) { console.error(e); }   // §B1-舊（方絢 12/31）：轉職四次、八條路（skillbook.js jobMig）
  o.rivals = o.rivals || RIVAL_AG.map(n => ({ n, fame:0 })); if (!o.npcs) o.npcs = makeNpcs(); nmMigrate(o);
  o.npcs.forEach(x => { if (!x.hex) x.hex = rollHex(); });
  o.npcs.forEach(x => { if (x.age == null) x.age = AGE0[x.id] ?? (x.role === 'villager' ? ri(19, 28) : 30); if (x.pw == null) x.pw = PW0[x.id] ?? ((NPC_POOL.find(p => p[1] === x.name) || [])[3] || .1); });
  CAST().forEach(c => { if (!o.npcs.find(x => x.id === c.id)) o.npcs.push(mkNpc(c, c.id === 'rival2' ? 10 : ri(5, 20))); });
  o.news = o.news || [];
  if (o.exam == null) o.exam = 0;
  ['artists', 'rel', 'swapCd', 'aPool', 'aPoolDay', 'draft', 'draftY', 'loveBan', 'relEvNext'].forEach(k => delete o[k]);   // v21.04（開發者 12/9）：旗下藝人刪除，舊存檔的藝人資料拿掉
  if (!o.npcs.find(x => x.id === 'marco')) o.npcs.push({ id:'marco', title:'旅行商人', name:'阿可', sex:'m', role:'merchant', dark:1, aff:10, alive:true, age:41, pw:0, hex:{ H:5, E:50, X:80, A:30, C:50, O:60 } });
  const h = o.hero; h.mem = h.mem || []; h.charms = h.charms || []; if (typeof treMig === 'function') treMig(o);   /* §E2-1（方絢 1/1）：身上帶的寶物搬回寶物庫、補送守門的寶物（office9.js） */ if (h.socialCd == null) h.socialCd = 3; h.boost = h.boost || 0; if (!h.wv && o.sv) h.wv = 70;   /* v21.89：新版才建的勇者位置本來就是新的，不用再照舊存檔挪 */ fixHero(h);
  { const [w0, g0] = o.vw || [VW_OLD, GX_OLD];   // v21.89：村子變窄，野外整段往左移，存檔裡的位置跟著挪（以後村子寬度再改也會自己挪）
    if (w0 !== VW || g0 !== GX) { const mv = x => x == null ? x : x <= g0 + 1.5 ? Math.max(20, x - g0 + GX) : Math.max(GX + 2, x - w0 + VW);
      [h, ...(o.cands || [])].forEach(c => { if (c) ['x', 'tx', 'campX'].forEach(k => { if (c[k] != null) c[k] = mv(c[k]); }); });   // 等著接班的新勇者、營地的帳篷也要挪
      [h.dlv, h.dlv2, o.mt && o.mt.lost, o.raidMark].forEach(d => { if (!d) return; if (d.x != null) d.x = mv(d.x); if (Array.isArray(d.tr)) d.tr.forEach(p => { p[0] = mv(p[0]); }); });   // 12/16（村子重排變寬）：正帶著走的人、魔物闖村留下的壞攤子也跟著挪
      h.target = null; h.fighting = false; h.gSpot = null; }   // 正要打的怪、正要採的點：位置是舊的，重找
    o.vw = [VW, GX]; }
  if (h.wv === 71) {   // §A2-寬（方絢 1/1）：野外每一區加寬，舊存檔的位置跟著挪：每一區靠左的（大門、據點、安全區）不動，再往右的跟著右邊一起挪
    const mv = x => { if (x == null || x <= GX + 1.5) return x; let o0 = VW + 24; for (let i = 0; i < WSEG.length; i++) { const [t, z, nw] = WSEG[i], ow = WSEG_OLD71[i], n0 = t === 'z' ? ZONES[z].rect0[0] : CAP.x0; if (x < o0 + ow + 14 || i === WSEG.length - 1) { const d = x - o0; return n0 + (t === 'z' && d > wideLead(z) - n0 ? d + nw - ow : d); } o0 += ow + 14; } return x; };
    const mvMis = m => { if (!m) return; const L = m.lv; if (L) { ['cx', 'ax', 'vx'].forEach(k => { if (L[k] != null) L[k] = mv(L[k]); }); (L.sp || []).forEach(p => { if (p && p.x != null) p.x = mv(p.x); }); if (Array.isArray(L.mx)) L.mx = L.mx.map(mv);   /* 演到一半的怪也跟著挪 */ } if (m.tent && m.tent.x != null) m.tent.x = mv(m.tent.x); };
    [h, ...(o.cands || [])].forEach(c => { if (c) ['x', 'tx', 'campX'].forEach(k => { if (c[k] != null) c[k] = mv(c[k]); }); });
    [h.dlv, h.dlv2, o.mt && o.mt.lost].forEach(d => { if (!d) return; if (d.x != null) d.x = mv(d.x); if (Array.isArray(d.tr)) d.tr.forEach(p => { p[0] = mv(p[0]); }); });
    mvMis(h.mission); mvMis(h.offMis && h.offMis.o); delete o.pk;   /* 成群的怪照新地圖重排 */
    if (h.campOut && h.campZ >= 0 && typeof campXY === 'function') { const nx = campXY(h.campZ, h.campC || 0)[0], at = h.campX != null && Math.abs(h.x - h.campX) < 24; if (at) h.x = h.tx = nx; h.campX = nx; }   /* 正在外面紮營：帳篷照新的藤蔓位置擺，不壓在藤蔓上 */
    if (h.x > GX + 1.5 && routeOf(h.x) >= 0) { const c = layY(h.y), y0 = WY0 + c * DH, y1 = WY1 + c * DH; if (h.y < y0 || h.y > y1) { h.y = clamp(h.y, y0, y1); h.ty = clamp(h.ty, WY0 + layY(h.ty) * DH, WY1 + layY(h.ty) * DH); } }   /* 存檔時正爬在藤蔓上：藤蔓挪了，先站回路面 */
    h.target = null; h.fighting = false; h.gSpot = null; h.leg = null; h.wv = 72; }
  if (h.wv === 72) {   // §C3-繩（方絢 1/2）：荒地、魔王城最下面那條繩索往左挪了 240，正爬在舊的那條上就先站回路面；帳篷搭在舊位置的跟著挪
    const z = h.x > GX + 1.5 ? routeOf(h.x) : -1; if (z === 2 || z === 6) { const c = layY(h.y); if (c >= 2 && Math.abs(h.x - (ZONES[z].rect0[2] - 130)) < 4) { h.y = clamp(h.y, WY0 + c * DH, WY1 + c * DH); h.leg = null; } }
    if (h.campOut && wBoss(h.campZ, h.campC || 0)) { const nx = campXY(h.campZ, 3)[0]; if (h.campX != null && Math.abs(h.x - h.campX) < 24) h.x = h.tx = nx; else if (h.act === 'camp') h.tx = nx; h.campX = nx; }
    h.wv = 73; }
  if (h.act === 'hunt' && h.zone >= 0 && ZONES[h.zone] && h.tx != null && inCap(h.tx)) { h.tx = edgeX(h.zone, h.tx); h.ty = WY0 + 4 + (h.cell || 0) * DH; h.leg = null; }   // §A2-5-界-1：存檔時正好退到王都大街上打怪的，打開後走回打怪的那一區（人在王都時怪都收起來，不補這行他會站到收工）
  if (!o.cl15) { o.cl15 = 1; if (o.clinicLv > 0) { o.clBack = Math.min(5, o.clinicLv); o.clinicLv = o.clBack * 3; } }   // §H3-2（方絢 12/26）：診所 5 級改 15 級，捐過的等級 ×3，效果、外觀都一樣（紀錄在 office5.js 補一行）
  if (!o.sm30) { o.sm30 = 1; if (o.smithLv > 0) { o.smBack = Math.min(15, o.smithLv); o.smithLv = o.smBack * 2; } }   // §E3-3（方絢 12/26）：鐵匠鋪 15 級改 30 級，捐過的等級 ×2，機率、顏色都一樣（紀錄在 office5.js 補一行）
  scrOld(o);   // §E1-5a：舊卷軸換成五種的寫法（scroll5.js）
  (o.cands || []).forEach(fixHero); if (typeof famOld === 'function') famOld(o); if (typeof ngOld === 'function') ngOld(o);   // §I2-5b
  return o;
}
let noSave = false;
// v7.2：三層保護——瀏覽器存檔、瀏覽器內的備份、你帳號底下的雲端存檔
const BK_KEY = 'guyongzhe_backup';
// v17.96：離線補跑用伺服器時間（網頁回應的 Date），改手機時間不能快轉；連不到伺服器最多補 OFF_MAX_NOCLK 個月，時間往回調也不會重算
let SRV_OFF = null;
// §F4-話 v23.13（方絢 12/23，細跑：還在野外卻說「回來了」）：做完委託的感想。原本固定晚上 7 點才說
//   還在外面（接著做下一件、打怪、紮營）→ 牌子收掉後在原地說，不說「回來」；正往村子走 → 等走進村口、東西進完倉庫才說。一句只說一次
function eveSay(h, hr){ const E = S.evening; if (offline || !E.lines || !E.lines.length || dk() - E.day > 1 || (E.hid != null && E.hid !== h.gen)) { S.evening = null; return; }
  if (E.early && (E.day !== dk() || hr >= 17.5 || h.act === 'home' || h.act === 'idle')) { S.evening = null; return; }   /* §夜-3a：「時間還早」要用說出口那一刻的時間看 */
  if ((E.day === dk() && hr < E.at - (TURN && TURN.ph === 'say' && !TURN.sd && heroMapRaw(h) === 'vil' && gvWait().length ? .4 : 0) /* §F4-序：有人等著道謝，時鐘幾乎停住，差一點點的先說 */) || RES || GWIN || LFE || S.q) return; const out = heroMapRaw(h) !== 'vil';
  if (E.early ? false : out ? h.act === 'home' || h.leg || h.hw || h.act === 'idle' || h.act === 'rest' : V.lastRaw !== 'vil' || V.exiting || V.x == null || (TURN ? TURN.ph !== 'say' : bagFxOn()) /* §F4-序：先說話，圖示才跳 */ || carryOn() || sleeping() || performance.now() - (V.inAt || 0) < (gvWait().length ? 900 : 1500) /* §F4-序：有人等著道謝，早一點開口 */) return;
  let t = E.lines.shift(); const back = /回來了|活著回來/; if (out && back.test(t)) { for (let i = 0; i < 20 && back.test(t); i++) t = L('missionWin'); if (back.test(t)) t = '搞定～比想像中簡單'; }
  if (E.early) { BUB.q = []; if (BUB.cur && !BUB.cur.pin) BUB.cur = null; }   /* 前面沒講完的先收掉，不然這句排到太晚 */
  say(t); if (TURN && !out) TURN.sd = 1; E.day = dk(); E.at = hr + .15; }
const uiHold = () => (typeof apHold === 'function' && apHold()) /* §K3-1-4 他頭上冒「！」等你：時間停住 */ || (typeof lswHold === 'function' && lswHold()) /* §K-順-8-2 卡頓自動測試：時間停住 */ || (typeof cpyHold === 'function' && cpyHold()) /* §I2-11「存檔離開」：時間停住 */ || hsHold() /* §I5-2：趕路畫面演的時候時間停住，演完一次算掉 */ || (typeof carHold === 'function' && carHold()) /* §K4-店：馬車開進草原、等你點攤子 */ || !!document.getElementById('tmenu') || !!document.querySelector('#mission.on .flipc') /* v22.70：翻頁卡開著時間停住 */ || (typeof tutHold === 'function' && tutHold());   // v22.58：新手第一個月黃框出來時鐘停住（tut1.js）   // v21.42：互動選單開著
const tNow = () => Date.now() + (SRV_OFF ?? 0);
async function syncClock(){
  try { const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 3000);
    const r = await fetch(location.pathname + '?clk=' + Date.now(), { method:'HEAD', cache:'no-store', signal:ac.signal }); clearTimeout(tm);
    const d = r.headers.get('Date'), t = d && Date.parse(d); if (t) SRV_OFF = t + 500 - Date.now(); } catch (e) {} }
const GAME_VER = '21.28';
// v21.28（清單 8 存檔保護）：請瀏覽器不要自己清掉這個網站的資料；每隔 14 天（現實）提醒一次匯出備份
try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) {}
function exportNag(){ try { const k = 'guyongzhe_expnag', t = +localStorage.getItem(k) || 0; if (!t) { localStorage.setItem(k, Date.now()); return; } if (Date.now() - t < 14 * 864e5 || !S || S.day < 6) return; localStorage.setItem(k, Date.now()); ev('', '存檔', '好一陣子沒備份了：到「設定 › 搬家 › 匯出」把存檔那串文字存起來，換手機、清瀏覽器都不怕'); } catch (e) {} }
setTimeout(exportNag, 60000);
function save(){ if (S && S.hero && !S.hero.wv) S.hero.wv = 73;   /* §A2-5：新勇者的位置本來就是新的，讀檔不用再挪 */
  if (noSave) return; S.vw = [VW, GX]; if (OFFP) S.lastSave = OFFP.base;   /* 還有一段沒補算：離開的時間先不動，這時重開也補得回來 */ else { S.lastSave = tNow(); S.maxSeen = Math.max(S.maxSeen || 0, S.lastSave); } S.sv = GAME_VER;   // v21.28（清單 8）：存檔記是哪一版存的
  const js = JSON.stringify(S);
  try { localStorage.setItem(SAVE_KEY, js); } catch (e) {}
  try { const bk = JSON.parse(localStorage.getItem(BK_KEY) || 'null'); if (!bk || S.day - (bk.day || 0) >= 12 || bk.gen !== S.gen) localStorage.setItem(BK_KEY, JSON.stringify({ day:S.day, gen:S.gen, at:Date.now(), js })); } catch (e) {}
  cloudSave(js);
}
// §K1 §I2-9（方絢 1/1 新選單）：更新前的舊存檔，第一次讀進來時做一次。新開的局有 m10v，不會進來
function m10Mig(o){ if (o.m10v) return o; o.m10v = 1; if (!o.needPick) o.m10o = 1;   // 第一次打開選單講一句「搬到紀錄了」
  if (o.featNw) o.featNw = o.featNw.filter(x => x !== 6);   // 「回憶」不再另外介紹，那個「新」清掉
  const h = o.hero, SG = '跟你簽約，開始當勇者'; if (h && !o.needPick) { h.log = h.log || []; if (!h.log.some(x => x && x.t === SG)) h.log.unshift({ d:h.joined ?? h.born ?? 0, age:h.age0 ?? h.age, t:SG }); }
  (o.wall || []).forEach(w => { if (!w) return; if (w.mo == null && w.to != null && w.from != null) w.mo = w.to - w.from; const i = (w.log || []).findIndex(x => x && x.t === '在村子裡過世');   // 過世那行搬到「離開以後」
    if (i >= 0) { const e = (o.npcs || []).find(n => n.id === 'elder' + w.gen); w.log.splice(i, 1); w.aft = (w.aft || []).concat(w.regret ? [{ d:e && e.diedAt, t:'沒有見到最後一面' }] : [], { d:e && e.diedAt, t:'在村子裡過世' }); } delete w.regret; }); return o; }
function parseSave(js){ try { const o = JSON.parse(js); if (o && (o.v === 1 || o.v === 2 || o.v === 3) && o.hero) return m10Mig(legFix(migrate(o))); } catch (e) {} return null; }
// v21.02（開發者 12/9「時間一直流動，但畫面卡住了」）：路上停下來的時間（stop、encT、tp）是用 performance.now 記的、又跟著存檔；
//   重新整理後時鐘從 0 算，存下來的時間變成很久以後 → 勇者停在怪前面不動。讀檔時把正在走的那段路清掉（下一格會重新開始走）
function legFix(o){ if (o && o.hero && o.hero.leg) o.hero.leg = null; return o; }
function load(){
  let raw = null; try { raw = localStorage.getItem(SAVE_KEY); } catch (e) {}
  const o = raw && parseSave(raw); if (o) return o;
  if (raw) { try { localStorage.setItem('guyongzhe_broken_' + Date.now(), raw); } catch (e) {} }   // 讀不了的存檔先留一份，不直接蓋掉
  try { const bk = JSON.parse(localStorage.getItem(BK_KEY) || 'null'); const b = bk && parseSave(bk.js); if (b) { setTimeout(() => toast('主存檔讀不到，已從備份還原'), 800); return b; } } catch (e) {}
  return null;
}
// ================= v17.98：推播通知（離線補算滿了、每天提醒） =================
const pushOK = () => !!PUSH_URL && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const pushStandalone = () => !!(window.matchMedia && matchMedia('(display-mode: standalone)').matches || navigator.standalone);
const u8 = s => { const b = atob((s + '==='.slice((s.length + 3) % 4)).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(b, c => c.charCodeAt(0)); };
async function pushSub(){ try { const r = await navigator.serviceWorker.ready; return await r.pushManager.getSubscription(); } catch (e) { return null; } }
async function pushSync(away){
  if (!pref.push || !pushOK()) return; const sub = await pushSub(); if (!sub) return;
  const h = S && S.hero, alive = h && !['dead', 'retired', 'left'].includes(h.act);
  const body = JSON.stringify({ sub:sub.toJSON(), name:h ? h.name : '勇者', ok:typeof cpyFine === 'function' && cpyFine() ? 1 : 0 /* §I2-11 他真的沒事，才報平安 */, tz:-new Date().getTimezoneOffset(), daily:pref.daily ?? '20:00',
    capAt:!OFF_STOP /* §A1-4 時間停住：不會再有「他自己過了 1 個月」 */ && away && alive && !S.paused ? Date.now() + OFF_MAX_DAYS * OFF_MIN_PER_DAY * 60000 : null });
  try { await fetch(PUSH_URL + '/sub', { method:'POST', body, keepalive:true, headers:{ 'Content-Type':'text/plain' } }); } catch (e) {} }
async function pushEnable(){
  if (!pushOK()) return '這台裝置不支援通知';
  if (/iPhone|iPad/.test(navigator.userAgent) && !pushStandalone()) return 'iPhone 要從主畫面的 App 打開才能開通知';
  if (await Notification.requestPermission() !== 'granted') return '沒有允許通知（可以到手機的設定裡打開）';
  try { const r = await navigator.serviceWorker.ready, k = (await (await fetch(PUSH_URL + '/vapid')).json()).key;
    let sub = await r.pushManager.getSubscription(); if (!sub) sub = await r.pushManager.subscribe({ userVisibleOnly:true, applicationServerKey:u8(k) });
    prefSet('push', 1); await pushSync(false); return ''; } catch (e) { return '開通知失敗：' + (e.message || e); } }
async function pushDisable(){ const sub = await pushSub(); prefSet('push', 0);
  if (sub) { try { await fetch(PUSH_URL + '/sub', { method:'POST', body:JSON.stringify({ sub:sub.toJSON(), off:1 }), headers:{ 'Content-Type':'text/plain' } }); } catch (e) {} try { await sub.unsubscribe(); } catch (e) {} } }
// §A1-4（第二階段試跑第 1 條，方絢 12/22「修」）：補算前先等每個檔案都載入完。main.js 後面還有 event_more.js 等檔案，網路慢時原本會先補算，碰到還沒載入的函式就停在一半。
//   多等 250 毫秒：lifev、care、trip 等檔案每 200 毫秒看一次、把自己接到 catchUp 上，等它們都接好
let OFFP = null;   // 等著補算的那一段（只在記憶裡）：base＝離開的時間、nb＝離開時是不是新手期（等的時候剛好跨進第 3 個月也不補）、boot＝剛打開遊戲
// 等的時候跳出小卡：等小卡關掉再補，不會整段跳過；自動跳的卡（featTick、t1NextTick）看到 OFFP 也先等
function offWait(base, boot){ if (OFFP || base == null) return; OFFP = { base, nb:offNewbie(), boot }; Promise.all([syncClock(), allIn()]).then(offGo); }
function offGo(){ const P = OFFP; if (!P) return; if (!S || $('end').classList.contains('on') || $('dying').classList.contains('on')) { OFFP = null; return; }
  if ($('mission').classList.contains('on')) { setTimeout(offGo, 500); return; }
  try { if (V.look && V.look.car) V.look = null; /* §K4-店：正看著商隊時離開也一樣先收掉 */ ROADV = null; /* §I5-2 12/22：趕路畫面演到一半離開很久，先收掉，不然時間停住、整段離線都沒算 */ if (typeof taEnd === 'function') taEnd(); if (typeof hmEnd === 'function' && hmOn()) hmEnd(); } catch (e) { console.error(e); }   // 合成一版 12/22：等的那幾秒剛好開演的性格動作、回憶先收掉，不然補完好幾週又把他拉回野外
  try { catchUp(P.base); } finally { OFFP = null; } save(); renderFeed(); renderAll(); }
const allIn = () => document.readyState === 'complete' ? Promise.resolve() : new Promise(r => { const go = () => setTimeout(r, 250); if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go, { once:true }); else go(); });
document.addEventListener('visibilitychange', () => { pushSync(document.hidden); if (document.hidden) { roadEnd(); /* §I5-2：切走時趕路直接算到了 */ save(); cloudSave(JSON.stringify(S), true); }
  else if (S && !OFFP && !S.paused && !$('end').classList.contains('on') && !$('dying').classList.contains('on') && !$('mission').classList.contains('on')) offWait(S.lastSave); });
// 雲端存檔：存在你帳號底下（data/users/你的 id/save），只有你自己讀得到
const cloud = { ref:null, state:'connecting', at:0, busy:false, pending:null, lastJs:'', remote:null, timer:null };
function cloudSave(js, now){
  if (!cloud.ref || noSave) return;
  cloud.pending = js;
  if (cloud.busy) return;
  const wait = now ? 0 : Math.max(0, 45000 - (Date.now() - cloud.at));
  clearTimeout(cloud.timer);
  cloud.timer = setTimeout(async () => {
    const body = cloud.pending; cloud.pending = null;
    if (!body || body === cloud.lastJs || !cloud.ref) return;
    cloud.busy = true;
    try { await cloud.ref.set({ js:body, at:Date.now(), day:S.day, gen:S.gen, name:H().name }); cloud.lastJs = body; cloud.at = Date.now(); cloud.state = 'ok'; }
    catch (e) { cloud.state = e && (e.code === 'quota_exceeded' || e.code === 'invalid_argument' || e.code === 'revoked') ? 'off' : cloud.state; }
    cloud.busy = false;
    if (cloud.pending) cloudSave(cloud.pending);
    if (sheetT === 'set') renderSheet();
  }, wait);
}
function cloudRestore(js){ const o = parseSave(js); if (!o) { toast('雲端存檔讀不到'); return; } noSave = true; try { localStorage.setItem(SAVE_KEY, JSON.stringify(o)); } catch (e) {} toast('已載入雲端存檔'); setTimeout(() => location.reload(), 600); }
async function cloudInit(){
  try {
    if (!window.claude || !window.claude.use) { cloud.state = 'off'; return; }
    const db = await window.claude.use('db'), user = await window.claude.use('user');
    if (!db || !user) { cloud.state = 'off'; return; }
    const id = await user.id(); if (!id) { cloud.state = 'off'; return; }
    cloud.ref = db.doc('data/users/' + id + '/save');
    const snap = await cloud.ref.get();
    const r = snap.exists ? snap.data() : null;
    cloud.state = 'ok';
    if (r && r.js && ((r.at || 0) < WIPE_AT || isOldSave(parseSave(r.js)))) {   // v17.24：清除日以前的雲端存檔才算舊紀錄，先收進「清除前的進度」再蓋
      archSet(r.js, 'cloud'); try { await db.doc('data/users/' + id + '/save_arch').set({ ...r, archivedAt:Date.now(), wipe:WIPE_ID }); } catch (e) {}
      cloud.remote = null; if (wipeNow) toast('舊紀錄已清除，重新開始（設定 › 存檔可以找回）'); }
    else if (r && r.js) {
      cloud.remote = r; cloud.at = r.at || 0;
      const fresh = S.day <= 2 && S.gen === 1 && !S.wall.length;   // 這台裝置是全新開局
      let wasReset = false; try { wasReset = localStorage.getItem('guyongzhe_reset') === '1'; localStorage.removeItem('guyongzhe_reset'); } catch (e) {}   // v14.5：剛按過重新開始，就不要把雲端舊進度載回來
      if (fresh && !wasReset && (r.day > S.day || r.gen > 1)) { cloudRestore(r.js); return; }
      if ((r.at || 0) > (S.lastSave || 0) + 5 * 60000 && (r.gen !== S.gen || r.day !== S.day)) { renderAlerts.k = null; renderAlerts(); }
    }
    cloudSave(JSON.stringify(S), true);
  } catch (e) { cloud.state = 'off'; }
  if (sheetT === 'set') renderSheet();
}

// v18.10：提早收工後要不要當天接著做下一件：時段任務趕得上開始才去；出村的任務中午前才出發（原本 15 點還出發去森林，走到就得回頭）
const qFits = (it, hr) => { const k = it && it.kind !== 'rest' ? mKind(it) : null; return k === 'slot' || k === 'night' ? hr < mWin(it)[0] - .5 : typeof vilBar === 'function' && vilBar(H(), it) ? false : hr < 12 || it && it.qt && hr < 16 && !inVil(H()) /* §F1-3：人還在野外，4 點前直接接著做下一件 */ || (typeof otChain === 'function' && otChain(H(), it, hr)); };   // v22.42：加班的晚上做完一件，接著出下一件
// v21.92（開發者 12/14「修」）：村子裡的工作（代言、見面會、夜班）要等他真的走回村子才開始；原本人還在森林，一接就直接出現在村口。走回來已經趕不上的，留到下週
const qInVil = it => !!it && it.kind !== 'rest' && !it.cap /* §A2-5-2：大劇院的案子在王都做 */ && ['slot', 'night'].includes(mKind(it));
function qGoTick(h, hr){ if (!h.qGo) return; if (h.qGo !== dk() || !['idle', 'home'].includes(h.act) || h.mission || h.bedDays > 0) { h.qGo = 0; return; }
  if (!inVil(h) || h.leg) return; h.qGo = 0; if (!S.queue.length) return; const w = S.queue.find(qInVil); if (!runQueue(hr)) ev('', '委託', `${h.name}走回村子已經太晚，「${(w || S.queue[0]).n}」下週再去`); }
// ================= 迴圈 =================
let offline = false, stepAcc = 0, last = performance.now();
function simulate(dt){
  const h = H(); if (((typeof TA !== 'undefined' && TA) || (typeof hmOn === 'function' && hmOn())) && !offline) return;   // §D4-4、§D4-5：性格動作、受重傷後的回憶演到一半，同一格剩下的時間不往前算
  if (S.paused || uiHold() || ['dead', 'retired', 'left', 'dying'].includes(h.act)) return;   // v21.42（建議 144，開發者 12/11 選甲）：互動選單開著時時間先停，不然白天想約、選完已經晚上
  S.t += dt; stepAcc += dt; roadTick(dt);
  if (typeof hidTick === 'function' && !offline) hidTick();   // v20.56：隱藏事件
  if (typeof gateBubNoon === 'function' && !offline) gateBubNoon(h);   // v22.69（試跑 v22.68）：出任務中，中午再問一次守門
  if (typeof mealTick === 'function') mealTick(h);   // v18.24：吃飯、洗澡的效果（離線也算）
  // §D4-2 12/20：受傷走回來（h.hw）：進了診所、不躺了就收；離線補跑時直接回村（照舊）
  if (h.hw && (h.act !== 'bed' || (offline && (!(typeof capBedOn === 'function' && capBedOn(h)) || dk() > h.hw.d /* §I2-5c：離線過了一週，早就走到分部躺下了 */)) || (heroMap(h) === 'vil' && V.inside === bedPlace(h)))) { if (offline && h.act === 'bed' && !inVil(h)) { h.x = GX; h.y = GY; } delete h.hw; }
  // 移動
  if (!offline) {
    if (typeof otTick === 'function') otTick(h, hourOf());   // v22.42（檢查員）：17:30 先決定要不要加班，再看住小屋、算收工，不然同一刻先說「明天繼續」又說「加班」
    stayTick(h, hourOf()); if (typeof mcTick === 'function') mcTick(h, hourOf());   // v22.48：委託紮營（mcamp.js）   // v21.91：要放在決定往哪走之前，不然會先踏出回村的第一步
    if (h.act === 'bed') bedGo(h);   // §D4-2e：躺床的人一定往床走
    const hm = heroMap(h);
    if (hm !== h.lastMap) h.lastMap = hm;   // v17.11：同一條路，不再瞬移
    const sp = (hm !== 'vil' || h.act === 'hunt' || h.act === 'home' || h.act === 'mission' ? 34 : 18) * (hm === 'wild' ? WILD_K : 1) * (typeof lgWalk === 'function' ? lgWalk(h) : 1) /* §I2-3i 散步 */ * (hasP(h, 'lame') ? [.7, .85, .95][h.aid || 0] : 1) * (h.hw ? HW_SPD[h.hw.k] || .6 : 1) * pkMul(h) /* §C1-群 衝過去 */ * (dt);   /* §D4-2 12/20：受傷一跛一跛走回來，比較慢 */   // 12/16（開發者「勇者打完任務後，為什麼移動速度會變慢？」→「改」）：在野外不管在做什麼都用正常速度   // 12/15（開發者「在野外的移動速度再快 1.2 倍」）：野外走路 ×1.2（村子裡不變；同行的人跟著他的腳印走，一起變快）
    grsTick(dt); pkTick(dt); if (H() !== h || S.paused || TA) return;   // §C1-群、§D4-逃：怪的動作、逃跑（pack.js）
    wallKeep(h);   // §A2-5-界：地底要站的位置不超出那一區的牆（要在 capStand 之前：牆外的位置會被當成王都）
    capStand(h);   // §A2-5：人在王都就站在石板路上（wild.js）
    const dx = h.tx - h.x, dy = h.ty - h.y, d = Math.hypot(dx, dy);
    if (sleeping()) { if (typeof capBedOn === 'function' && capBedOn(h)) { h.tx = cbDoorX(); h.ty = CB_Y(); } else { h.tx = GX; h.ty = GY; } }
    else if (h.act === 'hunt' && hourOf() < Math.max(h.lateWake === dk() ? 9 : huntWake(h), h.dlyHang === dk() ? 11 : huntWake(h)) && !h.campOut && h.postWake !== dk() /* §A2-5-1：住據點、分部的早上從那裡出發，不閃回村口 */) { h.x = GX; h.y = GY; }   /* v21.17：熬夜打怪的隔天睡到 9 點 */   /* v21.05：在營地醒來的不回村子 */
    if (h.msgQ && !h.fighting && !offline && typeof talkDeliver === 'function') talkDeliver(h);   // v21.02（I2-互 ③）：打怪時傳的訊息，打完這場才回
    if (h.act === 'hunt' && h.postWake !== dk() && hourOf() < Math.max(h.lateWake === dk() ? 9 : huntWake(h), h.dlyHang === dk() ? 11 : huntWake(h))) h.leg = null; else if (!pkHold(h) && !qClimOn(h)) legTick(h, d);   // v17.12：遠路照交通工具的速度走；v17.107：7 點出門前不算路程（狀態寫「準備出門」，預計到達時間才準）
    if (V.exiting && performance.now() < V.exiting) { /* 畫面上還在村子裡走向村口，先不出發 */ }
    else if (qClimOn(h)) { /* §演-9-1：扶手繩修好了，站著看登山客走過去 */ }
    else if (pkHold(h)) { /* §C1-群：路上站定打、逃跑時停下來喝藥 */ }
    else if (h.leg && h.leg.stop > performance.now()) { /* v17.45：路上碰到旅人、商人，停下講兩句 */ }
    else if (h.hw && hwPause(performance.now())) { /* §D4-2：一跛一跛走幾步，停下來喘一口氣 */ }
    else if (d > 1) { const L = h.leg, s2 = (L ? Math.max(sp, L.spd * dt) : sp) / (typeof wideSlow === 'function' ? wideSlow(h, performance.now()) : 1) /* §A2-寬：野外走路時時鐘放慢幾倍，腳步就除回幾倍，畫面上一樣快 */, w = typeof wildWay === 'function' ? wildWay(h) : null;   // v19.4：換格子先走到藤蔓再爬
      h._wayX = w ? w[0] : null;   // v21.95（開發者 12/15 錄影「勇者是倒退走路的」）：中途先走去藤蔓、出口時，記下現在真正走向哪裡，畫他時臉朝這邊
      if (w) { const ex = w[0] - h.x, ey = w[1] - h.y, ed = Math.hypot(ex, ey) || 1; h.x += ex / ed * Math.min(ed, s2); h.y += ey / ed * Math.min(ed, s2); } else if (!L && hm !== 'vil' && Math.abs(dy) > 1 && Math.abs(dx) > 1) { if (dy > 0) h.y += Math.sign(dy) * Math.min(Math.abs(dy), s2); else h.x += Math.sign(dx) * Math.min(Math.abs(dx), s2); }   // v20.37（開發者「從據點走出來，斜斜的走到目的地」）：野外先走下路面再橫著走；回據點先橫著走到門口再上去
      else { h.x += dx / d * Math.min(d, s2); h.y += dy / d * Math.min(d, s2); } }
    else if ((h.act === 'idle' || h.act === 'rest' || h.act === 'train') && !sleeping()) { if (Math.random() < dt * .4) { h.tx = clamp(h.x + rand(-30, 30), GX - 300, GX); h.ty = GY; } }
    if (h.act === 'hunt' && h.target && (h.target.amb && h.target.amb.ph === 'run' || mimOpen())) { h.tx = h.x; h.ty = h.y; }   // v21.23：偷襲的怪衝過來時，他停下來看；§E2 箱子露出牙齒那 1.4 秒也是，弓手法師看清楚了才退開
    else if (h.act === 'hunt' && h.target && !h.pkf) { const sd = h.x > h.target.x ? 1 : -1, g0 = monHalf(zoneMon(h.target.z)) * (h.target.amb ? 2 : h.target.gate ? GATE_K : 1) + 13,   /* v22.46：守門畫大 2 倍 */ far = g0 + rgFar(h);   /* v21.23：偷襲的怪畫大兩倍，站遠一點 */
      if (!RANGED(h)) h.tx = h.target.x + sd * g0;
      else if (h.target.fresh) h.tx = h.target.x + sd * far;   // v18.17 遠程：新的一隻 → 先退（或走）到遠一點的地方再射
      else h.tx = Math.abs(h.x - h.target.x) <= far + 4 && Math.abs(h.x - h.target.x) >= g0 - 2 ? h.x : h.target.x + sd * (Math.abs(h.x - h.target.x) < g0 - 2 ? g0 : far);   // 射出第一下之後站著不動，等怪衝過來
      h.tx = edgeX(h.target.z, h.tx);   // §A2-5-界-1：退到這一區的邊就停，不退進王都
      h.ty = h.target.y + 4; }   // v17.34：站在怪物靠勇者的那一側，中間留一點空，不重疊（不會穿過怪物）
    if (h.act === 'mission' && h.mission && !heroHidden(h)) {
      const m = h.mission, sp0 = MSPOT[m.ag], ph = mPhase(h);
      if (['prep', 'back', 'home', 'free', 'nout'].includes(ph)) { h.tx = GX; h.ty = GY; }   // v17.7：在村子／收工回村
      else if (ph === 'go' && m.defW) { h.tx = dfX(); h.ty = WY1 - 3; }   /* §D6-4：直接走到柵欄前面，不走過頭 */
      else if (ph === 'go' && m.z >= 0 && ZONES[m.z]) { const R = ZONES[m.z].rect, g = typeof wvGo === 'function' ? wvGo(m) : null; /* §演-8：護送先走到篷車等他的地方 */ h.tx = g ? g[0] : (R[0] + R[2]) / 2; h.ty = g ? g[1] : (R[1] + R[3]) / 2; }   // 往任務地點走
      else if (ph === 'camp') { const T = typeof mcTent === 'function' && mcTent(h), c = T ? [T.x - 9, T.y - 1] : campPos(m.z);   /* v22.48：帳篷搭在收工的地方 */ h.tx = c[0] + 9; h.ty = c[1] + 1; }
      else if (sp0) { h.tx = GX; h.ty = GY; }   // v18.7：村子裡的事務所任務，勇者在村子畫面裡走（V），世界座標留在村口；原本走向舊座標，狀態一直寫「走路回村子，預計 1:24 到」
      else if (m.z >= 0 && typeof msnGoal === 'function' && msnGoal(h)) { const g = msnGoal(h); h.tx = g[0]; h.ty = g[1]; }   // v22.06：碰到迷路的旅人先帶上   // v22.05：救到人＝帶他走到大門；看到寶箱＝先過去撿
      else if (m.z >= 0 && typeof otMealPh === 'function' && otMealPh(h)) { h.tx = h.x; h.ty = h.y; }   // v22.42：加班時在野外坐下吃晚餐，不走動
      else if (m.z >= 0) { const g = scnGoal(h);   // v17.6：照任務演出走位、出手
        if (g) { h.tx = g[0]; h.ty = g[1]; }   // v17.37：出手照演出的回合，不再亂閃
        else { const RZ = ZONES[m.z].rect; if (Math.hypot(h.tx - h.x, h.ty - h.y) < 3 && Math.random() < dt * .6) { h.tx = rand(RZ[0] + 20, RZ[2] - 20); h.ty = rand(RZ[1] + 20, RZ[3] - 20); } if (Math.random() < dt * .8) h.flash = .6; } }
    }
    pkAim(h);   // §D4-逃
    if (heroHidden(h)) h.alpha = Math.max(0, h.alpha - dt);
    else if (h.alpha < 1) h.alpha = Math.min(1, h.alpha + dt);
    if (h.flash > 0) h.flash = Math.max(0, h.flash - dt);
  } else { if (h.act === 'bed') bedGo(h); wallKeep(h); /* §A2-5-界 */ h.x = h.tx; h.y = h.ty; }
  const hr = hourOf();
  { const o = h.mission, L = o && o.lv; if (h.act === 'mission' && L && L.qr) { const r = L.qr; delete L.qr; qRetreat(h, o, r); return; }   /* §F1-3-退 */
    if (h.act === 'mission' && L && L.endWait && !L.done && !lvDying(L) && !qStand(h)) lvEnd(o, true);   /* v22.39：最後一隻的死亡動畫跑完才算完成（收工時間之後也照樣收尾） */   // v18.11：當場打的任務：打完（成功、受傷、撤退）就當場收工；最後一天收工還沒打完延長一天，再打不完就失敗
    if (!offline && L && !L.done && hr >= mEnd(o) && !(typeof otOn === 'function' && otOn(h)) /* 加班中還沒收工，照常演完 */) skDusk(h, o);   // §F4-找 §F4-查
    if (!offline && h.act === 'mission' && L && !L.done && !L.endWait && (typeof withPerson === 'function' ? withPerson(o) : scnType(o) === 'escort') && mKind(o) && (hr >= mEnd(o) || L.ot)) {   // v18.38：護送類時間到不收工，打到打完或失敗；v22.05（開發者 12/15）：救援、守衛伐木工人也一樣，有別人在就做到完
      if (!L.ot) { L.ot = 1; say(typeof otSay === 'function' ? otSay(o) : pickS(['還沒送到，不能丟下不管', '天黑了也要送到！', '再撐一下，快到了'])); } if (h.actDays < 2) h.actDays = 2; }
    else if (!offline && h.act === 'mission' && L && !L.done && !L.endWait && !wqLead(o) /* §演-7：牽著牛羊，走到大門才收工 */ && h.actDays <= 1 && mKind(o) && hr >= mEnd(o) && !(typeof otOn === 'function' && otOn(h))) {   /* v22.42：加班中不算收工，收工了才照原本算明天繼續 */
      const tk = tmKind(o);   // v18.52：限時→時間到直接失敗；不限時→明天接著打
      if (tk === 'timed') lvEnd(o, false, { why:'time' });
      else if (tk === 'open') { h.actDays = 2; if (L.otD !== dk()) { L.otD = dk(); say(o.stay ? '還沒打完……明天繼續' : pickS(['還沒打完……明天繼續', '今天先到這，明天再來'])); } }
      else if (!L.ext) { L.ext = 1; h.actDays = 2; say(pickS(['還沒打完……明天再拚一天', '今天打不完，明天繼續'])); } else lvEnd(o, false, { why:'time' }); } }
  if (!offline && h.act === 'mission' && h.mission && ((h.mission.lv && h.mission.lv.done && !escortHold(h) && !stHold(h) /* §故-2-3-演：現場那段先問完 */) || (!h.mission.lv && h.actDays <= 1 && mKind(h.mission) && hr >= mEnd(h.mission)))) { if (h.ot && h.ot.d === dk() && !h.ot.stop && h.mission.lv && h.mission.win && hr >= 17.5) h.ot.n = (h.ot.n || 0) + 1;   /* v22.42：加班時做完的件數 */ const oDone = h.mission; resolveMission(); if (oDone) vilMark(h, oDone);   /* §夜-3d：村裡的工作做完，晚收工的那天出村接著做（vilWatch） */ const rs = !otDays(h) && hr >= 12 && S.queue.length && S.queue[0].kind === 'rest' && !qRestLater(S.queue[0]);   /* §夜-3a：下一格排了休息（答應放他假），下午就收工 */ if (rs) {} else if (H() === h && h.act === 'idle' && h.bedDays <= 0 && !h.dlv && !h.dlv2 /* v22.06：帶著旅人先送到大門再出下一件 */ && !h.offMis /* 合成一版 12/22：有一件先放著的，下週先接回那件（跟 goNow 一樣） */ && S.queue.length && runQueue(hr) && vilWent(h) /* v22.35：照他自己挑的，趕得上的才去（原本只看第一件） */) { if (hr >= 12 && hr < 17.5 && h.act === 'mission' && !oDone.boss && !oDone.boss2 && !oDone.story /* 魔王、故事的感想照說 */) earlySay(['時間還早，接著做下一件！', '還早，下一件也去做一做', '好，換下一件！']); } else if (H() === h && !['dead', 'retired', 'left', 'dying'].includes(h.act) && !qDunWait() && !qNoHunt() /* §F3-序-洞：你排到最前面的副本、守門在等，或這週排了副本：不在附近打怪耗血，收工回村 */) { if (!earlyHunt(h, oDone, hr)) vilEsc(h, oDone, hr); }   /* §夜-3a：沒有下一件，還早就在附近打怪 */ save(); renderAll(); if (['dead', 'retired', 'left', 'dying'].includes(H().act)) return; }   // v17.7；v17.20：提早做完又不累，當天接著出發做下一件
  if (!offline) qGoTick(h, hr);
  if (!offline) qEveTick(h);   // §F3-序-洞：排進副本的那一週不打怪
  if (!offline) vilWatch(h, hr);   // §夜-3d：在村裡做完工作的，談完事情、吃完飯再出村
  if (typeof otTick === 'function') otTick(h, hr);   // v22.42：加班趕委託（ot.js）；做完一件、接下一件之後再看一次
  qjTick(dt);   // §F1-3：撿東西、別件完成、順手做的（quest.js）
  if (!offline && typeof dlvTick === 'function') dlvTick(h, dt);   // v22.05：跟在他後面的人（救到的人、迷路的旅人）
  if (S.tourShow) tourTick(hr);
  staTick(h, hr, dt);   // v17.94：體力照時數
  { const K = sbOf(h), F = h.act === 'mission' && !PKP ? typeof SCN !== 'undefined' && SCN && SCN.mobs || [] : mons; K.ex = (K.ex || 0) + dt; sbTick(K, dt, h, K.ex > 1.6); sbFoeTick(F, dt); if (h.target && !F.includes(h.target)) sbFoeTick([h.target], dt); }   // §D2-本：招式的冷卻、持續、怒氣和怪身上的冰，跟遊戲時間一起走；ex＝離上次交手幾秒，超過 1.6 秒算沒在打，怒氣慢慢退
  if (typeof hpMpTick === 'function') hpMpTick(h, hr, dt);   // v18.44：血量、魔力照時間慢慢回
  gjTick(h, hr); lzTick(h, hr); dayOutTick(h, hr); chaseTick(h, hr, performance.now());   // v18.7：夜間任務的白天
  if (typeof bizTick === 'function') bizTick();
  if (typeof officeTick === 'function') officeTick();
  if (typeof ev10Tick === 'function') ev10Tick();   // v19.11：挖角、前代晚年、防衛戰、重播   // v19.10：施工、助理、採集工、情報   // v19.9：跑業務回來、搶客人、採購單
  if (!offline && typeof lifeHour === 'function') lifeHour(h, hr);   // v17.102：每天一件小事、半天、相簿   // v17.87：收工後的休閒；v17.90：抓小偷
  if (S.evening) eveSay(h, hr);
  if ((mPhase(h) === 'camp' || h.act === 'post') && hr >= 18.5 && hr < 23 /* v22.42（檢查員）：加班到半夜才到小屋，小攤不開 */ && postIn(h) && h.postBuy !== dk() && typeof postStall === 'function') { h.postBuy = dk(); postStall(h); }   // v19.16：據點小攤
  if (!offline && mPhase(h) === 'camp' && hr >= 19.5 && hr < 22 && !(h.mission && h.mission.nite) && (!postZ(h) || postIn(h)) && !(typeof mcTent === 'function' && mcTent(h)) /* v22.48：帳篷那晚 mcamp.js 自己說 */ && h.campMsg !== dk()) { h.campMsg = dk(); if (chance(.6)) say(campLine(h)); }
  if (S.tev && hr >= S.tev.at) { const e = TEV.find(x => x.k === S.tev.k); S.tev = null; if (e && !offline && e.cond(h)) { try { e.fire(h); } catch (err) { console.error(err); } renderAll(); } }
  huntMark(h); misBanner(h, hr);
  if (hr >= 19.8 && hr < 20.6 && typeof nightTry === 'function') nightTry(h);   // v21.17 夜-1
  if (typeof nightHunting === 'function' && nightHunting(h) && hr >= (h.nightTo || 26) && !GWIN /* 勝利畫面演完再收工 */) nightMore(h);
  if (h.raidN && (offline || !RAID)) campRaidEnd(h);
  if (h.act === 'camp' && hr >= 23 && h.raidDay !== dk() && (offline || campAt(h)) /* 還沒走到帳篷就先等 */) { h.raidDay = dk(); campRaid(h); }   // v21.05（野-3）：半夜偶爾有怪摸到營地
  if (typeof bagVil === 'function') bagVil(h);   // §E1-2-1：走進村口，身上的素材和寶箱就放進倉庫（loot.js）
  gateHomeTick(h, hr);
  if (h.act === 'hunt' && hr >= 17.5 && !(typeof EL_DOWN !== 'undefined' && EL_DOWN && EL_DOWN.all) /* §夜-3-5：昏倒在地上，躺完才擡走 */ && !(typeof otHunt === 'function' && otHunt(h)) /* §夜-3：你設了晚收工，做到那個時間才收工 */ && !pkBusy() /* §C1-群：手上這一群先打完 */ && !GWIN /* 勝利畫面演完再收工 */ && !(typeof dunWinWait === 'function' && dunWinWait(h)) /* §F3-洞：打贏草原守門那天，坑洞開完再收工 */ && !(h.nightHunt === dk() && hr >= 19.5)) { if (!offline && h.target && h.target.gate) gateLost(h, h.target, 'dusk'); if (!offline && EL_DOWN) eliteUp(); if (H() !== h || h.act !== 'hunt') return; if (!offline && h.target && h.target.roam && h.fighting) eliteDusk(h, h.target);   /* §C2-難：打到天黑還沒分出勝負，寫一句再收工 */ huntBanner(h); if (h.dlv) goHome(); /* v22.05：帶著迷路的旅人：不住據點、不紮營，直接往回走（會經過大門） */ else if (typeof postStayOk === 'function' && postStayOk(h)) postStay(h); else if (typeof campWant === 'function' && campWant(h)) campStart(h); else { goHome(); if (!offline && chance(.25) && !(h.ot && h.ot.d === dk()) /* 晚收工剛說過收工那句 */) say(voLine('off')); } }   // v19.18：太累、受傷、太遠就住據點   // v17.10：照通勤作息，17:30 收工
  const STp = STEP / (H().aspdC || 1);   // v18.14：攻速快，出手間隔短
  // §D1-5-6 衝到怪面前就出第一下（下面這段；方絢 1/1 選「到了就打，後面跟著提早」）：他衝到怪面前了，這一格就出第一下（原本要等下一拍）；之後的拍子從這一下重新算
  if (!offline && typeof FGT !== 'undefined' && FGT.arr) { const a = FGT.arr, g = H(); FGT.arr = null;
    if (g.act === 'hunt' && g.fighting && g.target === a) {
      if (a.gp == null) { if (a.fresh && stepAcc < STp) stepAcc = STp; }
      else {   // §D1-5-6-群（方絢 1/1「補 但不試跑」；只讀程式推算）：森林以後成群的怪，要他真正的位置走到打得到的地方才出手（pack.js pkReach），畫面上他早就衝到了、真正的位置還在後面慢慢走，所以站在怪旁邊等（最長約 2.8 秒）。
        // 畫面上衝到的那一刻，真正的位置直接跟上畫面（畫在哪裡不變，不會跳），這一格就出第一下；還不能跟上（路過、逃跑、跛腳、位置對不上）就先不記，下一格再看
        const off = FGT.off, can = pkOwn(g) && !g.fl && !g.hw && !g.pkf && Math.abs(off) < 170 && Math.abs(g.ty - g.y) < 3 && Math.abs(g.x + off - g.tx) < 6;
        const run = can ? mons.filter(m => m.gp != null && m.ps === 2 && m !== a) : [];   // 先記下「原本就在追」的怪，再叫醒；剛被叫醒的上一格還畫在原位，不能跟著挪（會瞬間閃到他身邊）
        if (can && pkHost(a.z, a.c || 0) && a.ps !== 1 && a.ps !== 2 && !PK_Q0) pkWake(a, a.ps === 0 ? 1 : 0);   // 會主動打人的層：他衝到面前，那一群當場發現他（冒「！」、第一次的教學照跳），不用等真正的位置走進 60 格
        if (can) {
          run.forEach(m => { m.x += off; });   // 旁邊在追的怪原本就跟著畫出來的他站（pack.js 畫的時候加 FGT.off），一起跟上才不會往回閃
          g.x = g.tx; FGT.off = 0; FGT.hx = g.x; if (typeof PK_X !== 'undefined') PK_X = g.x;   /* pack.js 量他走多快：這一下不算 */ if (stepAcc < STp) stepAcc = STp; }
        else FGT.arrM = null; } } }
  while (stepAcc >= STp) { stepAcc -= STp; if ((hr >= 7 && hr < 18.5 && !(H().act === 'mission' && H().mission && H().mission.nite)) || (H().act === 'mission' && H().mission && H().mission.nite && hr >= 20 && hr < mWin(H().mission)[1]) || escortOT(H()) || (typeof otOn === 'function' && (otOn(H()) || otHunt(H()))) || pkBusy() /* 天黑在路上被追也打得還手 */ || (H().nightHunt === dk() && H().act === 'hunt' && hr >= 20 && hr < (H().nightTo || 26))) step();   /* v18.41：護送加班到晚上也照樣交手 */ if (H().credit) { stepAcc += STp * H().credit; H().credit = 0; } if (H().act === 'dying' || S.paused) return; }   // v18.2：打倒怪時沒揮完的，下一次交手提早開始
  if (S.t >= DAY_SEC) {
    S.t = 0; MTURN = !offline && monEnd() ? mtCard() ? 2 : 1 : 0; try { try { dayEnd(); } catch (e) { if (offline) throw e; frameErr(e); }   /* §Z8-1：換週算到一半跳錯：照樣往下一週走，不把同一週（薪酬、房租）再算一次 */ if (typeof eliteTick === 'function') eliteTick();   /* v22.46：遊蕩精英每週抽 */ if (typeof statWeek === 'function') statWeek();   /* v21.31：後台數據，每週記一行 */
    if (['dead', 'retired', 'left', 'dying'].includes(H().act)) return;
    S.wk = wkOf() + 1; if (S.wk >= WK) { S.wk = 0; S.day++; }   /* v21.28：四週一個月 */ dayStart(); if (typeof featWeek === 'function') try { featWeek(dk() - 1); } catch (e) { console.error(e); }   /* §K0-1-3：這週沒開到新東西就往前一樣，離線也算 */ if (wkOf() === 0 && typeof monthTurn === 'function') try { monthTurn(); } catch (e) { console.error(e); }   /* 月結卡 */ if (typeof lootDay === 'function') lootDay(); planTimed(); if (typeof tmGiveUpAsk === 'function') tmGiveUpAsk();   /* v18.52 */ } finally { mtEnd(); } if (!offline) { save(); renderAll(); }
  }
}
// v17.101：有事慢、沒事快。畫面上有演出時時鐘放慢到 1/3，讓動畫演完；問你問題時時鐘停住（等你回答或 15 秒到）
const SLOW_MUL = 1 / 3, TRAIN_FAST = 3, FIXED_FAST = 5;   // v18.28 開發者：畫面固定時一個月約 20 秒（輕傷約 30 秒）
// v18.29 開發者：護送打完之後，等篷車走到終點才收工（不會丟下篷車就跑；最多等 20 秒）
function escortHold(h){ const o = h.mission, L = o && o.lv; { const d = typeof dlvHold === 'function' ? dlvHold(h) : null; if (d != null) return d; } { const d = dfHold(h); if (d != null) return d; } /* §D6-4 */   // v22.05（開發者 12/15）：救到人之後帶他走到村子大門／王都，送到才收工
  if (L && L.done && typeof SCN !== 'undefined' && SCN && !SCN.off && SCN.t === 'rescue') { L.holdT = L.holdT || performance.now(); const w = performance.now() - L.holdT; return o.win ? w < 15000 && !SCN.vicHome : !(o.res && o.res.nd) && w < (SCN.saved ? 5000 : 2500); }   // v18.32：救援成功等人質走回入口；失敗停 2.5 秒
  if (L && L.done && !o.win && typeof SCN !== 'undefined' && SCN && !SCN.off && SCN.t === 'escort' && SCN.cart && !(o.res && o.res.nd)) { L.holdT = L.holdT || performance.now(); const w = performance.now() - L.holdT; return w < 6000 && (w < 500 || SCN.cartMv); }   // 撤退：護著篷車往回跑一段（最多 6 秒）
  if (L && L.done && o.win && typeof SCN !== 'undefined' && SCN && !SCN.off && SCN.t === 'escort' && SCN.cart && (SCN.cart[0] >= SCN.p1[0] - 1 || (SCN.stall || 0) > 1.5)) { SCN.fadeT = SCN.fadeT || performance.now(); return performance.now() - SCN.fadeT < 900; }   // v22.39（開發者規則：不省動畫）：篷車到終點後慢慢淡出（0.9 秒）再收工，不再一下子消失
  if (!L || !L.done || !o.win || typeof SCN === 'undefined' || !SCN || SCN.off || SCN.t !== 'escort' || !SCN.cart || SCN.cart[0] >= SCN.p1[0] - 1 || (SCN.stall || 0) > 1.5) return false;
  L.holdT = L.holdT || performance.now(); return performance.now() - L.holdT < 20000; }
function slowMul(){

  if (offline || !S) return 1;
  try {
    const h = H(), now = performance.now(); if (!h) return 1;
    if (S.q || mtStop() /* §J5-序 */) return 0;
    if (typeof LGH !== 'undefined' && LGH && !offline && performance.now() - LGH.rt < 12000 /* 畫面被整頁蓋住、沒人收它的時候，不會一直慢下去 */) return .05;   // §I2-3i-釣 他在池塘邊採止血草的那 4 秒多，時鐘幾乎停住，演完才接著走（比照早上拿藥水）   // 排在「問你問題就停住」後面（檢查員 12/31）
    if (dfEnding(h)) return .05;   // §D6-4：守村打完，演完結果才往下走
    { const g = typeof taSlow === 'function' ? taSlow() : null; if (g != null) return g; }   // §D4-4：性格動作演的時候時鐘停住
    { const g = typeof gwSlow === 'function' ? gwSlow() : null; if (g != null) return g; }   // v22.48：打倒守門那一下頓格 0.3 秒，演完前放慢
    { const g = typeof hmSlow === 'function' ? hmSlow() : null; if (g != null) return g; }
    { const g = typeof cwSlow === 'function' ? cwSlow() : null; if (g != null) return g; }   // §K4-店-看：他站在商隊前面等你、夥計遞東西那幾秒（carwant.js）   // §D4-5：受重傷後的回憶演的時候時鐘停住
    if (typeof meetHold === 'function' && meetHold()) return 0;   // v20.85：記者、新人來找他說話時，他停下來
    const vs = heroMap(h) === 'vil' && !heroHidden(h) && !V.inside && V.x != null && V.mv ? V.slow || 1 : 1;   // v21.64：村子裡走路要放慢多少（特訓、養傷、大會也要算，不然走過去就是大半天）
    if (qwOn()) return .05;   // §I2-3l：他停下來低頭說「想退休」，時鐘幾乎停住
    if (h.act === 'train') return (twOn(h) ? twHold(h) ? 0 : 1 /* §K4-1a 照顧頁的特訓：看他好好練一天，不快轉 */ : TRAIN_FAST) * vs;
    if ((h.act === 'bed' && !h.hw) || heroHidden(h)) return (typeof tripOn === 'function' && tripOn() ? 1 /* §F3-洞-先問：他在分部等你回答，不快轉 */ : typeof MC_W !== 'undefined' && MC_W ? 1 /* 89-21：月結卡等著跳，先照平常速度走 */ : bsWalking() ? 1 /* §D4-2d 你正走去看他、走回來：不快轉，看得到你走 */ : FIXED_FAST) * vs;   /* §D4-2 12/20：受傷正在走回來，不快轉（走完進了診所才快轉） */   // v18.26 開發者：住院、回老家、失蹤、私事、臥底……畫面固定時快轉   // v18.8 開發者：特訓一個月約 40 秒（1 倍速）
    if (mimOpen() || EL_DOWN || (elOn('mis') && !eliteNear(h))) return SLOW_MUL;   // 寶箱怪露出真面目、被精英怪打倒在地、委託中精英怪衝過來
    if (hfxOn(h, now, .9 / TEMPO) || scnFxOn(h, now, .9 / TEMPO)) return SLOW_MUL;   // v18.40：交手變兩倍，慢動作減半（一天的長度不變；動畫本身照原速）   // 打怪交手、任務演出（v18.12：一次交手只揮 1 下，慢動作 0.9 秒就夠，一天的長度和原本差不多）
    if (typeof otMealPh === 'function' && otMealPh(h)) return SLOW_MUL;
    if (typeof routineNow === 'function' && routineNow(h) === 'lunch') return SLOW_MUL;   // v23.04（同上）：野外吃便當放慢，飯糰送到嘴邊看得到   // v22.42：加班在野外生火吃晚餐，放慢讓動畫演完
    if (CH) return SLOW_MUL;   // 抓小偷
    if (tourRound() >= 0) return SLOW_MUL * vs;   // 武鬥大會
    if (arenaMode(h) || plazaMode(h)) return SLOW_MUL;   // 鬥技場、廣場舞台
    if (heroMap(h) === 'vil' && !V.inside && V.x != null && V.mv && !V.exiting && hourOf() >= 16) return SLOW_MUL * vs;   // v21.05（開發者 12/9「等待勇者在村子裡走路很趕，經常還沒走到家門口，就已經深夜了」→ 依建議甲）：傍晚以後他在村子裡走路時時鐘放慢，走到門口才恢復
    if (typeof gpMornAt === 'function' && (gpMornAt() || gpMornShop())) return .05;   // §D3-3a：早上在櫃子前拿藥水，時鐘幾乎停住（動畫照真實秒數，快轉也不會吃掉半天）
    if (typeof armHold === 'function' && armHold(h)) return .05;   // §I2-10：比腕力分出勝負，甩完手、吃完燉肉再往下走
    if (gateSign(h)) return .05;   // §F3-守：等「委託完成！」看板收掉再去打守門
    if (gmStay()) return .05;   // §F3-發-長：公會長來認識他，停下來聽
    if (turnStay()) return .05;   // §F4-序：有人在村口迎接，他站著聽
    if (typeof cpyAskStay === 'function' && cpyAskStay()) return .05;   // §I2-11：傍晚他站著等你點「？」，晚餐不會被站掉
    if (RN.wait) return .05;   // §I4-10-雨-1：下雨天走出村口前停下來收傘、戴帽兜
    if (typeof trkStay === 'function' && trkStay()) return .05;   // §I2-3k：站在稻草人前試新招
    if (bqStayOn()) return .05;   // §I2-7 v23.14：早上他站著等你點「？」
    if (gpMornStay() || dareStay() /* §D2-敢：在門口問你要不要去 */) return .05;   // §D3-3b：早上在事務所門口問藥水錢、等小弟送來
    if (vs < 1) return vs;   // v21.64：村子裡走路跟野外一樣慢，時鐘跟著放慢，到的鐘點不變
    if (errAt(h) || gjAt(h)) return SLOW_MUL;   /* v22.24：在鐵匠鋪看鐵匠敲也放慢 */   // v21.74：在商店門口挑東西，時鐘也放慢，看得到他挑、提著紙袋
    if (lzNow(h) && S.lz.k === 'boss' && !S.lz.done && heroMap(h) === 'vil') return SLOW_MUL;   // §I2-7 v23.04（方絢 12/21 選「只有你約的那頓放慢」，Duet v23.03 第 1、4 局：約吃飯一下就過了）：跟你約的那晚，進了酒館也放慢，看得到一起吃
    if (lzNow(h) && !S.lz.dm && heroMap(h) === 'vil' && !V.inside) return SLOW_MUL;   // v18.8：夜間任務白天的休閒不放慢（原本整個白天 1/3 速）   // 收工後的休閒（人在外面時）
    { const L = h.leg; if (L && L.big && L.spd > 0 && !(L.stop > now) && (L.mode === 'walk' || (L.mode === 'coach' && !(h.x >= COACH_A() - 2 && h.x <= COACH_B() + 2)))) { const cap = 34 * WILD_K * 1.2 * (typeof lgWalk === 'function' ? lgWalk(h) : 1) /* §I2-3i 散步 */; if (L.spd > cap) return Math.max(.15, cap / L.spd); } }   // v20.74（開發者 12/7「去王都、回村子不要像跑步一樣快步走，走路速度跟野外一樣，頂多快一點」）：走路的那段最快是野外的 1.2 倍，時間跟著放慢（到的鐘點不變）（12/15 野外走路變快 1.2 倍，這裡跟著用新的野外速度）
  } catch (e) {}
  return 1;
}
// v22.35（開發者 12/16「為什麼玩遊戲手機這麼燙」→ 依建議前三項）：
//   ①畫面一秒最多畫 30 次（原本跟著螢幕一秒 60 次，新手機 120 次）；時鐘、走路、打怪照樣每 1/60 秒算一次，快慢和以前一樣，動畫一個都沒拿掉
//   ②整頁蓋住地圖的時候（大事、瀕死、結局）地圖先不畫，關掉就接著畫
//   ③不會動的背景先畫好存起來：map.js bgCache
const FPS_MS = 1000 / 30; let drawAt = -1e9, FRAME_N = 0;   // FRAME_N：畫了幾格（「？」泡泡、新手教學的框跟著同一拍更新，bubq.js、tut.js）
const mapCovered = () => typeof dunOn === 'function' && dunOn() || ['evp', 'dying', 'end'].some(id => { const e = $(id); return e && e.classList.contains('on'); });
// §Z8-1（方絢 12/27「這個畫面卡住不動」）：一格裡哪一段跳錯，只跳過那一段，下一格照樣走（原本一跳錯就再也不畫，畫面、時間全停，只能重開）。
// 同一種錯只報一次，不洗版；用 setTimeout 丟出去，試跑工具（tools/sim/run.js、AI 試跑）照樣收得到
// §節-1-1（1/2）：前 10 種錯也寫進卡頓紀錄（LAG.ses.errs，lag.js），後台「複製卡頓紀錄」帶得出來，才找得到手機上是哪裡出錯
const FRAME_ERR = new Set(), ERR_L = []; let DRAW_BAD = 0;
function frameErr(e){ const k = (String(e) + '\n' + String(e && e.stack || '')).slice(0, 400); if (FRAME_ERR.has(k) || FRAME_ERR.size > 50) return; FRAME_ERR.add(k); if (ERR_L.length < 10) ERR_L.push({ at:Date.now(), t:k }); setTimeout(() => { throw e; }, 0); }
// §K-順-4（方絢 12/28「勇者不在的區域 幀數降低」）：鏡頭在看他不在的那一區（點小地圖看別棟、看自己、手指滑到別區）時，大地圖一秒畫 15 次；他在的區照樣 30 次。
//   手指正在滑、鏡頭還在移動、正在演出時照樣 30 次，才不會一頓一頓；時鐘、走路照算，動畫一個都沒拿掉。左上那格小窗在 feel2.js
const FAR_MS = 1000 / 15, FARV = { d:-1e9, m:-1e9, x:0, y:0, z:0 };
const heroScene = () => { const h = H(); return sceneOf(h.x, heroMap(h) === 'vil')[2]; };
function farSkip(now){ const L = V.look, F = FARV;
  if (cam.x !== F.x || cam.y !== F.y || cam.z !== F.z) { if (Math.abs(cam.x - F.x) + Math.abs(cam.y - F.y) > .05 || Math.abs(cam.z - F.z) > .002) F.m = now; F.x = cam.x; F.y = cam.y; F.z = cam.z; }
  if (!L && V.pan == null || L && (L.car || L.rf || L.hi || L.ld || L.cb || L.pit) /* 坐車、傳送、故事、下馬、分部、看地洞：演出 */ || CBS || TS || TF_STK !== false || TF_COACH /* 馬車壞在半路 */ || V.drag || cam.snap || DR || LFE || SCN || ROADV || GWIN || TRIP || typeof DEV !== 'undefined' && DEV || offline || !H() || now - F.m < 500 || !cam.side || cam.side === heroScene()) { F.d = now; return false; }
  if (now - F.d < FAR_MS - 6) { if (cv.isConnected) try { meetTop(now); } catch (e) { frameErr(e); } return true; }   // 左上你那格照自己的次數畫，不跟著少
  F.d = now; return false; }
function frame(now){
  if (document.readyState === 'loading') { last = now; requestAnimationFrame(frame); return; }   // 後面的檔案還沒載完（網路慢）：先不走時間、不畫，不然用到還沒有的函式會整個停住（v23.10 檢查員）
  if (now - drawAt < FPS_MS - 4) { requestAnimationFrame(frame); return; }   // 60 次的螢幕隔一格畫一次、120 次的隔三格（留 4 毫秒誤差）
  requestAnimationFrame(frame);   // §Z8-1：下一格先排好，這一格哪裡跳錯都不會整個停住
  drawAt = now; FRAME_N++;
  const dt = Math.min(.1, (now - last) / 1000); last = now;
  try {
  const busy = typeof dunOn === 'function' && dunOn() /* §F3-洞 整頁演出時遊戲時鐘停住 */ || !!document.getElementById('opCv') /* §K總-11 開場動畫蓋著時遊戲先停住 */ || $('mission').classList.contains('on') || $('end').classList.contains('on') || $('dying').classList.contains('on') || $('evp').classList.contains('on');
  const mk = menuMul();   // v17.23：看選單時時間放慢（或暫停），不會一抬頭就錯過事
  const n = (mk < 1 || gateLive() || defLive() /* §D6-3 */ || typeof dunLive === 'function' && dunLive() /* §F3-洞 */ ? 1 : S.speed) * (isAsleep() ? 3 : 1);   /* v22.52（法師試跑：×10 時打守門一下就過去，沒看到）：打守門、勝利畫面演完前照 ×1 跑 */ G_MUL = !busy && mk > 0 && !S.paused && !uiHold() ? n * mk : 0;   // v17.93：村子裡走路跟著遊戲速度
  const sm0 = Math.min(slowMul(), gdStay() || opStay() /* §F3-發-據 路過據點聽他說 */ ? 0 : Infinity /* §F3-發-金 你在車站聽金老闆說話；平常要回無限大，回 1 會把躺床、特訓的快轉壓掉 */, bqSlow(), typeof llSlow === 'function' ? llSlow() : Infinity /* §I7-12 路上停下來聊天 */);   // v17.101：有事慢（演出 1/3 速）、問你問題時時鐘停住
  const sm = sm0 * (sm0 > 0 && sm0 < Infinity && !offline && S && H() && typeof wideSlow === 'function' ? wideSlow(H(), performance.now()) : 1);   // §A2-寬（方絢 1/1 選甲）：野外加寬後，他在野外走路時時鐘放慢（不管前面哪一條回的都再乘），多出來的路不多花遊戲時間；腳步在 simulate 除回去
  if (sm === 0) G_MUL = 0;   // v20.79（開發者 12/7「跳出對話選項＝他在跟你說話，應該停下手邊的動作等你回答」）：問你問題時，時鐘停住、他也站住不走（原本只停時鐘，村子裡的路還在走）
  if (!busy && mk > 0 && sm > 0) { const sub = Math.max(1, Math.min(6, Math.round(dt * 60))); for (let i = 0; i < n; i++) for (let j = 0; j < sub; j++) simulate(dt * mk * sm / sub); }   // v17.16：睡著時約 3 倍速   // v22.35：一格畫 1/30 秒，時鐘還是一次算 1/60 秒（分兩次算），跟以前一樣細
  } catch (e) { frameErr(e); try { const h = H(); if (h && h.act === 'mission' && !h.mission) goHome(); } catch (x) { frameErr(x); } }   // 結算到一半跳錯、手上已經沒有委託：回村，不呆站
  if (cv.style.visibility && !(typeof DGN !== 'undefined' && DGN.on && $('thea'))) { cv.style.visibility = ''; if (cv._px) cv._px.style.visibility = ''; }   // §K-順-6 保險：副本那頁不見了，大地圖一定放回來（dunplay.js mapHide）
  try { if (!mapCovered() && !farSkip(now)) { if (DRAW_BAD) { DRAW_BAD = 0; cv.width = cv.width; if (cv._px) cv._px.rs(); }   /* 上一格畫到一半跳錯：畫布的位移、裁切還停在一半，先整個清乾淨再畫 */ DRAW_BAD = 1; drawMap(now); DRAW_BAD = 0; } } catch (e) { frameErr(e); }
  try { if (Math.floor(now / 500) !== Math.floor((now - dt * 1000) / 500)) renderTop(); } catch (e) { frameErr(e); }
}
function catchUp(base){
  const now = tNow(), ok = SRV_OFF != null; let from = base ?? S.lastSave ?? now;
  if (offNewbie()) { S.lastSave = now; S.maxSeen = Math.max(S.maxSeen || 0, now); return; }   // §A1-4 離線-1 v23.08（開發者 12/21「前兩個月離線的話，並不會快轉」）：新手期（第 1～2 個月，有教學和選「不用教」的都算）離開遊戲，回來不補算時間、從離開那一刻接著走
  if (!ok) from = Math.max(from, S.maxSeen || 0);
  const mins = (now - from) / 60000;
  const days = Math.min((ok ? OFF_MAX_DAYS : OFF_MAX_NOCLK) * WK, Math.floor(mins / (OFF_MIN_PER_DAY / WK)));   // v21.28：離線上限照月算（OFF_MAX_DAYS，現在 1 個月），一個月補四輪
  const h = H(); if (days < 1 || ['dead', 'retired', 'left', 'dying'].includes(h.act)) return;
  try { if (typeof STP !== 'undefined') STP.close(); } catch (e) { console.error(e); }   // §故-2-3-演：演到一半離開很久，先收掉，回來再演
  try { if (typeof dunOff === 'function') dunOff(); } catch (e) { console.error(e); }   // §F3-洞：坑洞下到一半離開很久，先收好、送他回村
  try { if (typeof mwFix === 'function') mwFix(h); } catch (e) { console.error(e); }   // §B4-3-做：舊存檔的心願先照新規則轉好，才補算離線的那幾週
  const g0 = S.gold, lv0 = h.lv, snap = snapOf(); offline = true; S.featOff = 0; S.offSp = {}; S.offIn = {}; S.offFin = {};
  try { if (h.act === 'mission' && wqOff(h)) {} /* §演-7：正帶著人，剩下的路直接算完 */ else if (h.act === 'mission' && h.mission && (h.mission.story || h.mission.defW /* §D6-4 */) && h.mission.lv && h.mission.lv.done) resolveMission(); /* §故-2-3-演：打完停在現場時離線：算做完，回來由他開口補問 */ else if (h.act === 'mission' && h.mission && isFight(h.mission)) offMisHold(h); else if (h.act === 'mission' && h.mission && h.mission.myDuel && typeof mwOffHold === 'function') mwOffHold(h); /* §B4-3-戰：你排的戰帖離線不打，收回排程等你回來 */ else if (h.act === 'hunt') goHome(); } catch (e) { console.error(e); }   // v21.41（第七、八輪試跑錯 Y）：關掉時正在打怪／打委託的那一週，也不接著打（原本離線卡會寫「打倒 13 隻」）
  const wasPaused = S.paused; S.paused = false; let err = null;
  // v18.51（12/1 21:15 開發者錄影「一樣沒有打」）：離線補算中途出錯時，原本 offline 一直卡在 true，回來後任務不會當場打（mStep 只在線上跑）、換日不存檔……改成一定還原，並把錯誤寫在動態裡
  try { for (let d = 0; d < days; d++) { for (let t = 0; t < DAY_SEC; t += 1) { simulate(1); if (['dead', 'retired', 'left', 'dying'].includes(H().act)) break; } } }
  catch (e) { err = e; console.error(e); }
  finally { offline = false; S.paused = wasPaused; if (S.featOff) S.featHd = dk();   /* §K0-1-3：回來那週不再跳介紹卡 */ try { const hh = H(), m = hh && hh.offMis; S.offHeld = null; if (m && hh.act !== 'bed' && offMisBack(hh, 1)) S.offHeld = m.o.id; } catch (e) { console.error(e); } }   // v21.32（清單 118）：放下的委託接回來
  if (err) sys(`（離線補算到一半出了錯，先算到這裡。請截圖給開發：${String((err && (err.message + ' @' + String(err.stack || '').split('\n')[1])) || err).slice(0, 120)}）`);
  try { const hh = H(); if (hh && !['dead', 'retired', 'left', 'dying'].includes(hh.act) && inVil(hh) && heroMapRaw(hh) === 'vil' && !heroHidden(hh)) bagHome(true); } catch (e) { console.error(e); }   // §E1-2-1：離線回來時他人已經在村子，東西先放好，頭上不補跳
  const fw = (S.farmN || 0) - (snap.farmN || 0), cr = (S.cropN || 0) - (snap.cropN || 0);   // v21.37：離線種田；農作物是藥水素材，已經放進倉庫
  sys(`你離線的這段時間（約 ${days >= WK ? Math.round(days / WK) + ' 個月' : days + ' 週'}）`);
  ev('good', '日記', `「老闆，你不在的時候我${h.jl ? '都待在牢裡，' : h.act === 'visit' ? `${visTxt(h)}，${h.tripMe ? '等你回來，' : ''}${visWk(h)}，` : bedTxt(h) ? `${bedTxt(h)}，` : fw > 0 || h.lv > lv0 || (h.kills || 0) > (snap.kills || 0) || S.gold >= g0 ? '' : '照常過日子，'}${fw > 0 ? `在田裡種了 ${fw} 週，${cr > 0 ? `收了 ${cr} 份${matName(S.cropK || farmKey())}，` : ''}` : ''}${h.lv > lv0 ? `升到了 Lv${h.lv}，` : ''}${(h.kills || 0) - (snap.kills || 0) > 0 ? `打倒了 ${fmt((h.kills || 0) - (snap.kills || 0))} 隻，` : ''}${(h.jl || h.act === 'visit' || bedTxt(h)) && S.gold - g0 >= 0 ? S.gold > g0 ? `事務所多了 ${fmt(S.gold - g0)} 金。` : '事務所的錢沒有變。' : S.gold - g0 >= 0 ? `幫你賺了 ${fmt(S.gold - g0)} 金。` : `事務所少了 ${fmt(g0 - S.gold)} 金，開銷比賺的多。`}${S.msgs.some(m => (m.w != null && snap.k != null ? m.w >= snap.k : m.d >= snap.day) && /^(累倒|過勞|重傷|意外|生病|病情惡化)$/.test(m.g)) ? bedTxt(h) ? '還要再躺一陣子。' : '中間受了點傷，現在沒事了。' : typeof famMood === 'function' && (famMood(h) || h.famLater || famGrief(h) || (famWid(h) || {}).d >= snap.day) ? '' : bedTxt(h) ? '' : h.mood < 40 ? '最近有點悶。' : S.gold - g0 >= 0 ? '一切都好！' : '其他都還好。'}」`);   // v21.36（第六輪試跑錯 G）：這段時間倒下或受傷過，不說「一切都好」   // v21.28：賠錢時不再說「賺了 -120 金，一切都好」
  try { showSummary(snap); } catch (e) { console.error(e); }
}

// ================= 開始 =================
// 一次性清除：照小方的要求，把舊紀錄全部清掉（每台裝置第一次打開這版時執行一次）
// v17.24（B4）清除前先把進度收進「清除前的進度」（設定 › 存檔可以找回），顯示偏好不清；
//   只算 WIPE_AT 以前的存檔：全新裝置、或清除之後才存的雲端進度都不會被當成舊紀錄丟掉。
//   ⚠ 要再清一次：WIPE_ID 和 WIPE_AT 一起改，WIPE_AT 設成「這個時間以前的存檔才清」。
const WIPE_ID = 'w20261205v1911', WIPE_AT = Date.parse('2026-12-06T07:00:00+08:00');   // v19.0（12/5 開發者「存檔可以刪」）：每一批改版都清一次，舊進度收進「清除前的進度」   // v18：新戰鬥系統，舊存檔（v 不是 3）全部歸 0（收進「清除前的進度」當備份）
const isOldSave = o => !o || o.v !== 3 || (o.lastSave || 0) < WIPE_AT;
const ARCH_KEY = 'guyongzhe_arch';
let wipeNow = false;
const archSet = (js, from) => { try { const o = parseSave(js); if (!o) return; const a = JSON.parse(localStorage.getItem(ARCH_KEY) || 'null');
  if (a && a.id === WIPE_ID && (a.lastSave || 0) >= (o.lastSave || 0)) return;   // 已經收過比較新的就不蓋
  localStorage.setItem(ARCH_KEY, JSON.stringify({ id:WIPE_ID, at:Date.now(), from, lastSave:o.lastSave || 0, gen:o.gen, day:o.day, name:(o.hero && o.hero.name) || '', js })); } catch (e) {} };
function wipeOnce(){
  try { if (localStorage.getItem('guyongzhe_wipe') === WIPE_ID) return;
    let old = localStorage.getItem(SAVE_KEY); if (!parseSave(old || '')) { try { old = (JSON.parse(localStorage.getItem(BK_KEY) || 'null') || {}).js || null; } catch (e) { old = null; } }
    const o = old && parseSave(old);
    if (o && isOldSave(o)) { archSet(old, 'local');
      try { const al = localStorage.getItem('gy_album'); if (al) localStorage.setItem('gy_album_old', al); } catch (e) {}
      Object.keys(localStorage).filter(k => (k.startsWith('guyongzhe_') || k.startsWith('gy_')) && ![ARCH_KEY, PREF_KEY, 'gy_album_old'].includes(k)).forEach(k => localStorage.removeItem(k));
      wipeNow = true; }
    localStorage.setItem('guyongzhe_wipe', WIPE_ID); } catch (e) {}
}
function archRestore(){ let a = null; try { a = JSON.parse(localStorage.getItem(ARCH_KEY) || 'null'); } catch (e) {} if (!a || !parseSave(a.js)) { toast('找不到清除前的進度'); return; }
  if (isOldSave(parseSave(a.js))) { toast('那是舊版本的進度，新版的戰鬥系統不能接著玩'); return; }   // v18
  try { localStorage.setItem(BK_KEY, JSON.stringify({ day:S.day, gen:S.gen, at:Date.now(), js:JSON.stringify(S) })); } catch (e) {}   // 現在這一局先放進備份
  noSave = true; try { localStorage.setItem(SAVE_KEY, JSON.stringify(parseSave(a.js))); localStorage.setItem('guyongzhe_reset', '1'); } catch (e) {}
  toast('已找回清除前的進度'); setTimeout(() => location.reload(), 600); }
// §A1-4 時間停住：舊存檔第一次打開。上一版離線卡還開著就關掉的，卡上「他想接的委託」放回委託板（考核那種不放），不然永遠拿不回來又佔著名字；
//   S.stopT：0／沒有＝還沒看過說明小卡（第 3 個月以後的舊存檔，stopCardTick 排隊跳一次）、1＝不用跳（新開的局、還在新手前兩個月的）或看過了
function stopMig(){ if (!S) return; if ((S.wantQ || []).length) { S.wantQ.forEach(x => { if (x && x.o && !x.o.exam) (x.ag ? (S.agTasks = S.agTasks || []) : (S.offers = S.offers || [])).push(x.o); }); } S.wantQ = [];
  const h = S.hero; if (h && h.offRest) h.offRest = 0; S.featOff = 0;
  if (S.stopT == null) S.stopT = (S.gen || 1) === 1 && (S.day || 0) < 2 ? 1 : 0; }
function boot(){
  wipeOnce();
  const s = load();
  initMons();
  let reDie = false;
  if (s) { S = s; S.paused = false; try { bqOld(); } catch (e) { console.error(e); }   /* §節-1-1：答過卻沒收掉的「？」 */ if (typeof s5Goods === 'function') try { s5Goods(); } catch (e) { console.error(e); }   /* §E1-5c：已經擺出來的高階卷軸、方塊換成別的貨 */ famOf(S.hero); famTidy(S);   /* §B7 舊存檔沒有家人紀錄的，先從他的一生推出來 */ if (typeof gateMig === 'function') gateMig(); try { qSeason(); } catch (e) {} try { Object.keys(S.mat || {}).forEach(k => { let ok = false; try { ok = !!matName(k) && isFinite(matPrice(k)); } catch (e) {} if (!ok) delete S.mat[k]; }); } catch (e) {}   /* v21.08：舊版留下、現在認不得的素材（例如 o0、h0）會讓「賣東西」壞掉 → 讀檔時清掉 */ if (S.pick || S.needPick) { S.paused = true; setTimeout(() => startPick(), 50); }   /* v18：選勇者選到一半關掉 */
    if (H().act === 'dying') { reDie = true; S.paused = true; dyingLeft = Math.max(3, H().dyingLeft ?? 15); }   // v17.96：瀕死時關掉重開，還是回到瀕死畫面、倒數接著算（原本直接改成重傷＝必定活下來）
    else { offWait(S.lastSave, 1); }
    try { stopMig(); } catch (e) { console.error(e); } }
  else {
    newGame(); S.stopT = 1; S.hero = newHero(); S.needPick = 1; if (typeof gateMig === 'function') gateMig(); refreshOffers();
    S.paused = true; setTimeout(() => startPick(), 50);   // v18：一開始自己選勇者（四種職業各一位、最基本數值）
  }
  const h = H(); if (['dead', 'retired', 'left'].includes(h.act)) { openEnd(); }
  try { renderFeed(); renderAll(); } catch (e) { console.warn(e); addEventListener('load', () => { try { renderFeed(); renderAll(); } catch (x) { console.error(x); } }); }   // 上面的字可能要用到還沒載入的檔（故事委託、採集做到一半）：不能讓整個遊戲停住，載完再畫一次
  if (reDie) openDying();
  requestAnimationFrame(t => { last = t; requestAnimationFrame(frame); });
}
// v17.21：雙點擊、雙指都不縮放畫面
document.addEventListener('dblclick', e => e.preventDefault(), { passive:false });
['gesturestart', 'gesturechange'].forEach(k => document.addEventListener(k, e => e.preventDefault(), { passive:false }));
boot();
cloudInit();
