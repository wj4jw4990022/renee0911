// §K2-13　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · checkin.js：每日打卡——每週 7 塊田、每月一條路（方絢 12/31「那就像簽到打卡一樣比較好」「再大方一點」「分成每週打卡跟每月打卡呢？」「開始改」）
//   事件順序表、草圖、查到的事：專案資料夾 討論/打卡禮物_1231/。取代離線種田的收穫（§A1-4 時間停住）
//   一天＝現實早上 6 點換（scroll5.js shDay）；每月＝現實月份，1 號早上 6 點換。日期只認「這一次真的對到的網路時間」（下面 TRU），不看手機時間
//   按一次打卡：每週走一格、每月多一天，同一瞬間記下、給東西、存檔，動畫只是演出
//   S.cin＝{ d 上次打卡是哪一天, w 這一週打了幾格（0～7，下次打卡看到 7 就從頭）, m 記的是哪個月（年×12＋月）, mn 這個月來了幾天, n 一共打過幾次,
//           k 上次打卡時遊戲裡是第幾週、k0 再上一次（趣事看這段時間有沒有難過的事）, bt 欠一件趣事, tu 看過第一次那一頁, x 哪一天按 ✕ 不打, hold 倉庫滿了先放田邊的箱子 [{ t, z }], bxh 講過半小時經驗券放哪 }
'use strict';
// ================= 要調數值，只改這裡（方絢 12/31 定） =================
// 一格：[種類, …]。mat＝現在開到最遠那區做藥水的素材、pot＝藥水（哪種, 大小）、chest＝寶箱（0 木 1 銀 2 金，都附 1 把鑰匙）、scr＝強化卷軸（0 初階 1 中階）、bxh＝半小時經驗券
const CIN_WK = [{ k:'mat', n:3 }, { k:'pot', p:'h', i:0, n:3 }, { k:'chest', t:0, n:1 }, { k:'pot', p:'s', i:0, n:3 }, { k:'scr', i:0, n:2 }, { k:'bxh', n:1 }, { k:'chest', t:1, n:1 }];
const CIN_MO = [{ d:5, r:{ k:'pot', p:'h', i:0, n:5 } }, { d:10, r:{ k:'scr', i:0, n:3 } }, { d:15, r:{ k:'pot', p:'h', i:1, n:3 } }, { d:20, r:{ k:'scr', i:1, n:2 } }, { d:25, r:{ k:'chest', t:2, n:1 } }];
const CIN_FROM = 2;   // 遊戲裡第 3 個月才開（S.day 從 0 算）
const CIN_BT = 3;   // 每打卡 3 次講 1 件趣事
const CIN_PRI = 8000;   // 公告、信、藥水那幾樣現在跳得出來時，最多讓它們 8 秒

// ================= 現在到底幾點：只認這一次對到的網路時間 =================
// TRU＝{ s 對到那一刻的網路時間, p 那一刻的 performance.now }；之後用 performance.now 往後推（它不跟著手機時間跳，只會比真的慢，不會快）
// 不能看 SRV_OFF != null：對時失敗時舊的差值不會清掉，關網路把手機日期往後調就能多拿
let TRU = null, TRU_BUSY = null, TRU_TRY = -1e9;
const realNow = () => TRU ? TRU.s + (performance.now() - TRU.p) : null;
function truSync(){ if (TRU_BUSY) return TRU_BUSY; TRU_TRY = performance.now();
  TRU_BUSY = (async () => { let ok = false; try { ok = await gemChk(); } catch (e) {} if (ok) TRU = { s:tNow(), p:performance.now() }; TRU_BUSY = null; return ok; })(); return TRU_BUSY; }
// 定時看：沒對過、對了超過 30 分鐘、或手上的時間看起來已經換日但對到的還沒 → 再對一次（最快 30 秒一次，沒網路不試）
function truKeep(){ const p = performance.now(); if (TRU_BUSY || p - TRU_TRY < 30000 || navigator.onLine === false) return;
  const r = realNow(); if (r == null || p - TRU.p > 18e5 || shDay(tNow()) !== shDay(r)) truSync(); }
document.addEventListener('visibilitychange', () => { if (!document.hidden) { TRU_TRY = -1e9; try { truKeep(); } catch (e) {} } });   // 切回來馬上重對一次
window.addEventListener('online', () => { TRU_TRY = -1e9; });
const cinMk = t => { const d = new Date(shMs(t)); return d.getUTCFullYear() * 12 + d.getUTCMonth(); };   // 哪個月：跟「哪一天」同一個算法（先減 6 小時），1 號早上 6 點才換月

// ================= 存檔、條件 =================
const cin = () => { const C = S.cin = S.cin || {}; if (C.w == null) C.w = 0; if (C.mn == null) C.mn = 0; if (!Array.isArray(C.hold)) C.hold = []; return C; };
const cinHero = () => { const h = S && S.hero; return !!h && !S.needPick && !S.pick && !['dead', 'retired', 'left', 'dying'].includes(h.act); };   // 有勇者在
const cinOpenOk = () => !!S && (S.day || 0) >= CIN_FROM;   // 第 3 個月起（自己看遊戲裡的月份）
const cinOn = () => cinOpenOk() && !!(S.cin && S.cin.tu);   // 選單的小圖示：看過第一次那一頁才有
// 他不能來的那幾天（方絢 12/31 選甲）：躺床、住院、坐牢、回老家、失聯、露營過夜、罷工 → 卡照開、東西照給，田邊只放籃子和字條
const cinAway = h => !h || !!h.jl /* 坐牢 */ || h.act === 'bed' || (h.bedDays || 0) > 0 || h.act === 'strike' || h.act === 'camp' || (typeof cbFar === 'function' && cbFar(h)) /* 人在王都或更遠（方絢 12/31「1，好」） */ || heroHidden(h);
const cinBed = h => !!h && (h.act === 'bed' || (h.bedDays || 0) > 0);
// 今天打過了沒：t＝對到的時間（沒對到就用手上的，只拿來顯示，不拿來給東西）
const cinDone = (t = realNow() ?? tNow()) => { const C = cin(); return C.d != null && shDay(t) <= C.d; };
const cinDue = () => { const r = realNow(); return r != null && cinOpenOk() && cinHero() && !cinDone(r); };   // 對到時間、今天還沒打、有勇者在

// ================= 禮物 =================
const cinZ = () => clamp(topZ(), 0, 6);
const cinImg = r => r.k === 'mat' ? matSrcURL(farmKey()) : r.k === 'pot' ? matSrcURL(potKey(r.p, r.i)) : r.k === 'scr' ? matSrcURL('s' + r.i) : r.k === 'bxh' ? (MAT_IMG.bxh || MAT_IMG.bx) : chestURL(r.t, cinZ());
const cinName = r => r.k === 'mat' ? matName(farmKey()) : r.k === 'pot' ? potName(r.p, r.i) : r.k === 'scr' ? SCR_N[r.i] : r.k === 'bxh' ? BXH.n : CHEST[r.t].n;
const cinTxt = r => `${cinName(r)} ${r.n} ${r.k === 'mat' ? '份' : r.k === 'pot' ? '瓶' : r.k === 'chest' ? '個' : '張'}${r.k === 'chest' ? '、鑰匙 1 把' : ''}`;
// 給東西。素材、卷軸直接進倉庫、不看格子（跟開寶箱開到的同一條路，ware.js openChest2 addM）；藥水進藥水櫃；寶箱滿 20 個先放田邊（方絢 12/31 選甲）
function cinGive(r){ const C = cin(); let held = 0;
  if (r.k === 'mat' || r.k === 'scr') { const k = r.k === 'mat' ? farmKey() : 's' + r.i; S.mat = S.mat || {}; S.mat[k] = (S.mat[k] || 0) + r.n; }
  else if (r.k === 'pot') { const k = potKey(r.p, r.i); potBox()[k] = (potBox()[k] || 0) + r.n; }
  else if (r.k === 'bxh') { S.gt = S.gt || {}; S.gt.bxh = (S.gt.bxh || 0) + r.n; if (!MAT_IMG.bxh) MAT_IMG.bxh = MAT_IMG.bx; }
  else if (r.k === 'chest') { S.ware = S.ware || []; const z = cinZ(); for (let i = 0; i < r.n; i++) { if (S.ware.length >= WARE_MAX) { C.hold.push({ t:r.t, z }); held++; } else S.ware.push({ id:Date.now() % 1e9 + ri(0, 9999), t:r.t, z }); } gainKey(1); }
  return held; }
// 放在田邊的箱子：倉庫有空位就送進來
function cinHoldTick(){ const C = S.cin; if (!C || !C.hold || !C.hold.length || (S.ware || []).length >= WARE_MAX) return; const c = C.hold.shift(); S.ware = S.ware || []; S.ware.push({ id:Date.now() % 1e9 + ri(0, 9999), t:c.t, z:c.z });
  ev('good', '打卡', `放在田邊的${CHEST[c.t].n}送進倉庫了`); save(); if (sheetT) renderSheet(); }

// 打卡成功：記下、給東西、存檔，同一瞬間做完。回傳演出要用的（哪一格、每月到站的、有沒有箱子放田邊）
function cinDo(r){ const C = cin(), h = H(), td = shDay(r), mk = cinMk(r), away = cinAway(h), bed = cinBed(h);
  C.d = td; delete C.x; if (C.w >= 7) C.w = 0; const slot = C.w++;
  if (C.m == null || mk > C.m) { C.m = mk; C.mn = 0; }   // 只認比記的更後面的月才歸零（時區往回調不會歸零）
  C.mn++; C.n = (C.n || 0) + 1; C.k0 = C.k != null ? C.k : dk(); C.k = dk(); if (C.n % CIN_BT === 0) C.bt = 1;
  const wr = CIN_WK[slot], mo = CIN_MO.find(x => x.d === C.mn), give = r => { try { return cinGive(r); } catch (e) { console.error(e); return 0; } }, hw = give(wr), hm = mo ? give(mo.r) : 0, held = hw + hm;
  const who = away ? (bed ? '他託人去田裡採的' : '他出門前先採好放在田邊') : '他採給你';
  ev('good', '打卡', `打卡第 ${slot + 1} 天：${who}${away ? '：' : ''}${cinTxt(wr)}${held ? '（倉庫的寶箱滿了，箱子先放田邊）' : ''}`);
  if (mo) ev('good', '打卡', `${cinMoN(mk)} 月打卡來了 ${C.mn} 天：${cinTxt(mo.r)}`);
  const bx = (wr.k === 'bxh' || (mo && mo.r.k === 'bxh')) && !C.bxh; if (bx) C.bxh = 1;
  save(); cinBadge(); if (typeof updBadges === 'function') try { updBadges(h); } catch (e) {} if (typeof renderTop === 'function') try { renderTop(); } catch (e) {}
  return { slot, wr, mo, held, hw, hm, away, bed, bx, mk }; }
const cinMoN = mk => (mk % 12) + 1;

// ================= 選單最上面的小圖示、紅點 =================
// 圖：外框粗邊 2 格（跟信箱同一個畫法）
const CIN_ART = (() => { const OL = '#3f2631', rows = ['....yy.yy....', '...yyyyyyy...', '....ygygy....', '.....ggg.....', '..gg..g..gg..', '.gGgg.g.ggGg.', '..ggggggggg..', '....ggggg....', '......g......', 'bbbbbbbbbbbbb', 'bdbbbdbbbdbbb', 'bbbbbbbbbbbbb'], pal = { y:'#f8c844', g:'#5bb05a', G:'#bfe6a8', b:'#9a6640', d:'#6a4228' };
  const h = rows.length, w = rows[0].length, c = document.createElement('canvas'); c.width = w + 4; c.height = h + 4; const g = c.getContext('2d'), P = []; rows.forEach((r, y) => [...r].forEach((k, x) => { if (pal[k]) P.push([x + 2, y + 2, pal[k]]); })); g.fillStyle = OL;
  P.forEach(([x, y]) => { for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (Math.abs(a) + Math.abs(b) <= 3) g.fillRect(x + a, y + b, 1, 1); }); P.forEach(([x, y, k]) => { g.fillStyle = k; g.fillRect(x, y, 1, 1); }); return [c.width, c.height, c.toDataURL()]; })();
ART.ui['打卡'] = CIN_ART;
MB.cin = { g:5, n:'打卡', ic:'打卡', tabs:[], fn:() => { closeSheet(); cinOpen(0); } }; MB_BD.cin = 'cin';
// 紅點：今天還沒打、對得到時間、有勇者在才亮（沒網路、等新勇者時點進去也打不了，不亮）
function cinBadge(){ if (!S || !S.hero) return; const n = cinOn() && cinDue() ? 1 : 0, o = BDG.cin; if (o && o[0] === n) return; BDG.cin = [n, '']; menuBadge(); if (sheetT === 'menu') renderSheet(); }

// ================= 他說的話（照說話的樣子） =================
const CIN_L = { day:{ just:'老闆，今天採到的，給你。', vain:'剛好長出來而已啦！……給你，拿去。', big:'老闆！！今天的長出來了！！拿去！！', lazy:'採好了……彎腰好累。給你。', timid:'老、老闆……今天的，我輕輕採的，給你。', cheery:'今天的長得好漂亮，我跟它說謝謝了。給你！' },
  end:{ just:'這週的都採完了，這個最大的給你。', vain:'才不是特地留給你的……最大的這個，拿去啦。', big:'這週全部採完！！最大的在這裡！！', lazy:'一週採完了……最大的這個給你，我要去躺了。', timid:'這、這週的都採完了……最大的這個，請收下。', cheery:'一整週都採完了！最大的這個當然是你的！' } };
const cinLine = (h, k) => v6(CIN_L[k], h) || CIN_L[k].just;

// ================= 小卡 =================
let CIO = null;   // 開著的打卡卡：{ au 自己跳的, st 0 還沒按／1 連線中／2 演出／3 等收下／4 講趣事, R 這次打卡的結果, t0, tale }
const CIN_W = 172, CIN_H = 64, CIN_GY = 30, CIN_PW = 22, CIN_PG = 2, CIN_X0 = 3;
const cinPX = i => CIN_X0 + i * (CIN_PW + CIN_PG) + CIN_PW / 2;
const cinHelp = () => '每天按一次，每週和每月都算。漏了一天不會重來，下次接著打下一格；七格打完重新種。每月照現實的月份算，1 號早上 6 點重新走，25 天走到金箱。一天從現實的早上 6 點算。要連上網路。';
const cinCell = (r, i, cls) => `<div class="cinc${cls ? ' ' + cls : ''}"><small>第${i + 1}天</small><img src="${cinImg(r)}" alt="" draggable="false">${r.k === 'chest' ? `<img class="k" src="${MAT_IMG.key}" alt="" draggable="false">` : ''}<b>×${r.n}</b></div>`;
// 卡上要畫成什麼樣：dn＝這一週打勾到第幾格、td＝今天亮哪一格（-1 沒有）、mn＝這個月來了幾天、mk＝哪個月
function cinLook(){ const C = cin(), t = realNow() ?? tNow(), done = cinDone(t), mk = cinMk(t), mn = C.m != null && mk > C.m ? 0 : C.mn, fresh = !done && C.w >= 7;
  return { done, dn:fresh ? 0 : C.w, td:done ? -1 : fresh ? 0 : C.w, mn, mk:C.m != null && mk < C.m ? C.m : mk, fresh, last:done && C.w >= 7 }; }
let CIN_ME = null;   // 路上的小人：他不拿武器站著的樣子，只切有畫到的那一塊
function cinMe(){ const h = H(), key = (h.id || h.name) + '|' + (h.cls || '') + '|' + (h.lv || 0); if (CIN_ME && CIN_ME.k === key) return CIN_ME;
  const c = kenCanvas(h, 'idle', 0, 'normal', false), g = c.getContext('2d'), d = g.getImageData(0, 0, c.width, c.height).data; let x0 = 1e3, y0 = 1e3, x1 = 0, y1 = 0;
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 0) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const o = document.createElement('canvas'); o.width = Math.max(1, x1 - x0 + 1); o.height = Math.max(1, y1 - y0 + 1); o.getContext('2d').drawImage(c, -x0, -y0); return CIN_ME = { k:key, u:o.toDataURL(), w:o.width, h:o.height }; }
function cinRoad(mn){ const me = cinMe(), f = Math.min(1, mn / 25);
  return `<div class="cinrd"><div class="ln"><i style="width:${f * 100}%"></i></div>${CIN_MO.map((m, i) => `<div class="nd${mn >= m.d ? ' ok' : ''}${i === CIN_MO.length - 1 ? ' end' : ''}" style="left:calc(${m.d / 25} * (100% - 30px))"><span class="o"><img src="${cinImg(m.r)}" alt="" draggable="false">${m.r.k === 'chest' ? `<img class="k" src="${MAT_IMG.key}" alt="" draggable="false">` : ''}</span><small>${m.d} 天</small><b>×${m.r.n}</b></div>`).join('')}<img class="me" src="${me.u}" width="${me.w * 2}" height="${me.h * 2}" alt="" draggable="false" style="left:calc(${f} * (100% - 30px))"></div>`; }
function cinPaint(){ const M = CIO; if (!M || !$('cinW')) return; const L = M.look = cinLook(), C = cin();
  $('cinW').innerHTML = CIN_WK.map((r, i) => cinCell(r, i, i < L.dn ? 'dn' : i === L.td ? 'now' : '')).join('');
  $('cinWs').textContent = L.done ? (L.last ? '七天都打完了' : `打到第 ${L.dn} 天`) : `第 ${L.td + 1} 天`;
  $('cinMt').textContent = `${cinMoN(L.mk)} 月打卡`; const nx = CIN_MO.find(m => m.d > L.mn);
  $('cinMs').textContent = `來了 ${L.mn} 天${nx ? `・再 ${nx.d - L.mn} 天拿下一個` : ''}`;
  { const rd = $('cinRd'), me = rd.querySelector('.me'); if (!me) rd.innerHTML = cinRoad(L.mn); else { const f = Math.min(1, L.mn / 25); me.style.left = `calc(${f} * (100% - 30px))`; rd.querySelector('.ln i').style.width = f * 100 + '%'; rd.querySelectorAll('.nd').forEach((e, i) => { const ok = L.mn >= CIN_MO[i].d; if (ok && !e.classList.contains('ok')) { e.classList.add('ok'); if (M.st >= 2) e.classList.add('hop'); } else if (!ok) e.classList.remove('ok', 'hop'); }); } }   // 只改位置，小人才會走過去（整塊重寫就不會動）
  if (C.hold.length && !$('cinGot').innerHTML) $('cinGot').innerHTML = `<div class="pb ns cing h"><span>田邊還放著 ${C.hold.length} 個箱子，倉庫的寶箱有空位就送來</span></div>`;
  cinBtn(); }
function cinBtn(){ const M = CIO, b = $('cinB'); if (!M || !b || M.st) return; const L = M.look;
  if (!cinHero()) { b.disabled = true; b.textContent = '等新勇者來'; }
  else if (L.done) { b.disabled = true; b.textContent = L.last ? '明天田重新種' : '明天早上 6 點再來'; }
  else if (navigator.onLine === false) { b.disabled = true; b.textContent = '連上網路才能打卡'; }
  else if (M.off) { b.disabled = false; b.textContent = '連不上網路，再按一次'; }
  else { b.disabled = false; b.textContent = '打卡'; } }
function cinOpen(au){ if (!S || !S.hero || !cinOpenOk()) return; if (!cin().tu) return cinFirst(au);
  CIO = { au, st:0, t0:performance.now() }; const M = CIO;
  openPop(`<div class="cin"><div class="cinr"><span class="cintg">這一週</span><i id="cinWs"></i></div>
    <canvas id="cinCv" class="cincv" width="${CIN_W}" height="${CIN_H}" aria-hidden="true"></canvas><canvas id="cinBt" class="cinbt" width="92" height="58" aria-hidden="true" hidden></canvas>
    <div class="pb ns cinsay f16" id="cinSay" hidden></div><div class="cinw" id="cinW"></div><div id="cinGot"></div>
    <div class="cinr" id="cinMr"><span class="cintg g" id="cinMt"></span><i id="cinMs"></i></div><div id="cinRd"></div>
    <button class="smb cinb" id="cinB">打卡</button></div>`, '每日打卡', '打卡', true, 1);
  { const tg = $('mBox').querySelector('.mh .mtag'); if (tg) tg.insertAdjacentHTML('afterend', `<span class="cinq"${TIPA('問號', '每日打卡', cinHelp())}>${IC('問號', 2)}</span>`); }
  cinPaint(); if (M.look.fresh) M.till = performance.now();   // 隔了一天、七格重新種：卡一打開演翻土
  const shut = () => { if (CIO !== M) return; cinShut(1); }; $('popX').onclick = shut; $('mission').onclick = null;   // 點旁邊不關
  $('cinB').onclick = () => cinPress(M); if (!TRU) truSync().then(() => { if (CIO === M && !M.st) cinPaint(); }); cinLoop(M); }
// 關掉：還沒打就按 ✕ → 今天不再自己跳（選單的小圖示可以再打開）；演到一半按 ✕ 跟「收下」一樣（東西早就進帳了）
function cinShut(x){ const M = CIO; if (!M) return; CIO = null; if (M.st === 1) { /* 連線中按 ✕：當作沒按 */ }
  if (x && M.st < 2 && !cinDone()) { const r = realNow(); if (r != null) { cin().x = shDay(r); save(); } }
  if ($('cinCv') || $('cinBt')) closeMission(); document.querySelectorAll('.cinfly').forEach(e => e.remove()); popMark(); cinBadge(); if (sheetT) renderSheet(); if (M.R && M.st >= 2 && !M.flew) { M.flew = 1; cinWareFly(M.R); } }
// 按「打卡」：先再對一次時間 → 重讀手機裡存的上次打卡日 → 記下、給東西、存檔 → 演
async function cinPress(M){ const b = $('cinB'); if (CIO !== M || M.st || !b || b.disabled) return; M.st = 1; b.disabled = true; b.textContent = '連線中……'; const S0 = S; let ok = false; TRU_BUSY = null; try { ok = await truSync(); } catch (e) {}
  if (S !== S0 || CIO !== M || !b.isConnected || document.hidden) { if (CIO === M) { M.st = 0; cinPaint(); } return; }   // 等的時候按 ✕、切走：當作沒按
  M.st = 0; if (!ok) { M.off = 1; cinPaint(); toast('連不上網路，等一下再試'); return; }   // 不鎖住：鈕留著可以再按（手機顯示有網路、只是那一下沒連到時，等不到「連上線」的通知）
  M.off = 0; try { const o = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'), c = o && o.cin; if (c && c.d != null && (cin().d == null || c.d > cin().d) && (o.gen || 1) === (S.gen || 1)) S.cin = Object.assign(cin(), c); } catch (e) {}   // 另一個分頁先打過了：照那邊記的
  const r = realNow(); if (r == null || !cinHero() || cinDone(r)) { cinPaint(); return; }
  M.R = cinDo(r); M.st = 2; M.t0 = performance.now(); M.fx = 0; b.style.visibility = 'hidden'; if (typeof SFX === 'function') try { SFX('stamp'); } catch (e) {} }
// 演到他採下來那一刻：格子打勾、他說一句、黃色小條、路上的小人往前走
function cinShow(M){ const R = M.R, h = H(), b = $('cinB'); if (!R || !b) return; cinPaint();
  if (!R.away) { const s = $('cinSay'); s.hidden = false; s.textContent = `${h.name}：「${cinLine(h, R.slot === 6 ? 'end' : 'day')}」`; }
  const row = (r, sub) => `<div class="pb ns cing"><span class="ci"><img src="${cinImg(r)}" alt="" draggable="false">${r.k === 'chest' ? `<img class="k" src="${MAT_IMG.key}" alt="" draggable="false">` : ''}</span><span><b>${esc(cinTxt(r))}</b><small>${sub}</small></span></div>`;
  const ware = featOn('ware'), where = (r, hd) => r.k === 'chest' && hd ? '倉庫的寶箱滿了，先放田邊，有空位就送來' : !ware ? '收好了' : r.k === 'pot' ? '放進藥水櫃了' : r.k === 'bxh' ? (R.bx ? `放在倉庫的票券頁，用了 ${BXH.min} 分鐘經驗多五成` : '放在倉庫的票券頁') : '放進倉庫了';
  const pre = R.away ? (R.bed ? '他託人去田裡採的・' : '他出門前先採好放在田邊・') : '';
  $('cinGot').innerHTML = row(R.wr, pre + (R.slot === 6 ? '明天田重新種・' : '') + where(R.wr, R.hw)) + (R.mo ? row(R.mo.r, `${cinMoN(R.mk)} 月打卡來了 ${R.mo.d} 天・${where(R.mo.r, R.hm)}`) : '');
  cinFly(M); if (typeof SFX === 'function') try { SFX('pick_mat'); } catch (e) {}
  M.st = 3; M.at = performance.now(); b.style.visibility = ''; b.disabled = false; b.textContent = '收下';
  b.onclick = () => { if (CIO !== M || performance.now() - M.at < 400) return; const it = cinTalePick(H()); if (it) cinTale(M, it); else cinShut(0); };
  $('popX').onclick = () => { if (CIO === M) cinShut(0); }; }
// 今天的禮物從他手上（他不在就從籃子）飛到今天那一格，那一格才打勾
function cinFly(M){ const R = M.R, cv = $('cinCv'), box = $('mBox'), cell = $('cinW') && $('cinW').children[R.slot]; if (!cv || !box || !cell || (typeof pref !== 'undefined' && !pref.fx)) return;
  const cr = cv.getBoundingClientRect(), tr = cell.getBoundingClientRect(), k = cr.width / CIN_W, right = R.slot < 5, hx = cinPX(R.slot) + (right ? 26 : -26), x0 = cr.left + hx * k, y0 = cr.top + (CIN_GY - 8) * k, e = document.createElement('img');
  e.src = cinImg(R.wr); e.className = 'cinfly'; e.alt = ''; e.style.left = x0 + 'px'; e.style.top = y0 + 'px'; document.body.appendChild(e); cell.classList.add('wait');
  requestAnimationFrame(() => requestAnimationFrame(() => { e.style.left = tr.left + tr.width / 2 + 'px'; e.style.top = tr.top + tr.height / 2 + 'px'; }));
  setTimeout(() => { e.remove(); if (cell.isConnected) { cell.classList.remove('wait'); cell.classList.add('stamp'); } }, 520); }
// 收下以後：東西飛進倉庫（商店買東西的那個飛法，scroll5.js shFly）；倉庫那顆還沒開、寶箱先放田邊的不飛
function cinWareFly(R){ if (!R || !featOn('ware') || typeof shFly !== 'function') return; const k = r => r.k === 'mat' ? farmKey() : r.k === 'scr' ? 's' + r.i : r.k === 'pot' ? potKey(r.p, r.i) : r.k === 'bxh' ? 'bxh' : null, a = k(R.wr); try { if (a) shFly(a, R.wr.n, 2); } catch (e) {} }

// ---------- 田的畫面（172×64，放大兩倍）：用趣事那套畫法（hidart.js haSpr 外框兩格、backtale.js btHero） ----------
const CIN_P = {
  bud:[['.g..g.', 'gg.gg.', '.ggg..', '..g...', '..g...'], { g:'#6cc04a' }],
  crop:[['...yy...', '..yyyy..', '..yooy..', '...yy...', '.g.gg...', 'ggggg.g.', '.ggggggg', '..ggggg.', 'g..gg...', 'ggggg...', '.ggg....', '..gg....', '..gg....'], { y:'#f8c844', o:'#f08a2a', g:'#5cb83a' }],
  herb:[['..yy..', '.yooy.', '..yy..', '.gggg.', 'gg.ggg', '..g...'], { y:'#f8c844', o:'#f08a2a', g:'#5cb83a' }],
  stub:[['g..g', 'g.gg', 'gggg'], { g:'#3b7f3c' }],
  seed:[['.ss.', 'ssss'], { s:'#c9a070' }],
  note:[['wwwwwww', 'wkkkkkw', 'wwwwwww', 'wkkkwww', 'wwwwwww', '...p...', '...p...', '...p...'], { w:'#fff8e6', k:'#b98c58', p:'#8f5a3c' }] };
const cinS = k => haSpr('cin_' + k, CIN_P[k][0], CIN_P[k][1]);
const CIN_CH = {}; const cinChest = (t, z) => { const k = t + '_' + z; let im = CIN_CH[k]; if (!im) { im = CIN_CH[k] = new Image(); try { im.src = chestURL(t, z); } catch (e) {} } return im.complete && im.naturalWidth ? im : null; };
const cin2 = (g, c, x, yb, a) => { if (!c) return; if (a != null) g.globalAlpha = Math.max(0, Math.min(1, a)); g.drawImage(c, Math.round(x - c.width), Math.round(yb - c.height * 2), c.width * 2, c.height * 2); g.globalAlpha = 1; };   // 人和作物在這格畫面裡放大兩倍（跟草圖一樣大）
function cinDraw(g, M, now){ const W = CIN_W, gy = CIN_GY, py = gy + 16, L = M.look || cinLook(), R = M.R, el = M.st >= 2 ? now - M.t0 : -1, h = H(); g.imageSmoothingEnabled = false;
  haSky(g, W, gy, ['#8fd0f0', '#a0d8f2', '#b4e0f4', '#c8e8f6']); haClouds(g, W, now, '#eef8ff'); haHills(g, W, gy, '#5a9a4e'); haGround(g, W, CIN_H, gy, '#6aaa52', '#84c066');
  for (let x = 4; x < W; x += 16) { haR(g, x - 2, gy - 13, 7, 15, HA_INK); haR(g, x, gy - 11, 3, 11, '#b07a48'); haR(g, x + 5, gy - 9, 9, 6, HA_INK); haR(g, x + 3, gy - 7, 13, 2, '#b07a48'); }
  const slot = R ? R.slot : L.td, away = R ? R.away : cinAway(h), tillA = M.till ? now - M.till : 1e9, base = py + 9, grown = [];
  for (let i = 0; i < 7; i++) { const x = CIN_X0 + i * (CIN_PW + CIN_PG), cx = cinPX(i); haR(g, x, py, CIN_PW, 16, HA_INK); haR(g, x + 2, py + 2, CIN_PW - 4, 12, '#9a6640'); haR(g, x + 2, py + 2, CIN_PW - 4, 2, '#b07a50'); for (let k = 0; k < 2; k++) haR(g, x + 4, py + 7 + k * 4, CIN_PW - 8, 1, '#7a4c30');
    let st = i < (R ? R.slot : L.dn) ? 'stub' : i === slot ? 'bud' : 'seed'; if (R && i === slot) st = el < 350 ? 'bud' : el < 1700 ? 'grow' : 'stub';
    if (tillA < 700 && st !== 'bud') { const p = Math.floor(tillA / 120) % 2; haR(g, cx - 6 + p * 2, py + 2 - Math.floor(tillA / 140), 3, 3, '#c9a070'); haR(g, cx + 3 - p, py - Math.floor(tillA / 110), 3, 3, '#b08a60'); st = tillA < 350 ? 'stub' : 'seed'; }
    if (st === 'seed') haPut(g, cinS('seed'), cx, base + 1);
    else if (st === 'stub') cin2(g, cinS('stub'), cx, base + 2);
    else grown.push([st, cx]); }
  const right = slot >= 0 && slot < 5, hx = slot < 0 ? 0 : cinPX(slot) + (right ? 26 : -26), hy = py + 2, picked = el >= 1700;
  const crops = () => grown.forEach(([st, cx]) => { if (st === 'bud') cin2(g, cinS('bud'), cx + (el >= 0 ? (Math.floor(el / 70) % 2 ? 1 : -1) : 0), base + 2 - (el < 0 && Math.floor(now / 600) % 2 ? 1 : 0));
    else { const c = cinS('crop'), u = Math.min(1, (el - 350) / 800), hh = Math.max(4, Math.round(c.height * (1 - (1 - u) * (1 - u)))), a = el > 1500 ? 1 - (el - 1500) / 200 : 1; g.globalAlpha = Math.max(0, a); g.drawImage(c, 0, 0, c.width, hh, Math.round(cx - c.width), base + 2 - hh * 2, c.width * 2, hh * 2); g.globalAlpha = 1; if (u >= 1 && el < 1500) haSpark(g, cx + 10, base - 24, now, 4); } });
  if (slot < 0 || slot > 6 || !cinHero()) return;   // 等新勇者來的那幾天：田邊不畫人
  if (away) {   // 他不在：田邊只放籃子和字條，作物長好自己落進籃子
    const bx = hx, by = py + 3; cin2(g, cinS('note'), bx + (right ? 10 : -10), by - 4); if (typeof btS === 'function') cin2(g, btS('basket'), bx, by); crops();
    if (R && el >= 1500) { const u = Math.min(1, (el - 1500) / 400), sx = cinPX(slot), x = sx + (bx - sx) * u, y = base - 12 - Math.sin(Math.PI * u) * 14 + u * 4; cin2(g, cinS('herb'), x, y); if (u >= 1) haSpark(g, bx, by - 22, now, 4); }
    return; }
  const crouch = el >= 1150 && el < 1700, o = { left:right, kind:crouch ? 'crouch' : 'idle', expr:picked ? 'happy' : 'normal', dy:crouch ? Math.floor(el / 180) % 2 : 0, arm:picked ? 'up' : 0 };
  if (typeof btHero === 'function') { g.save(); g.translate(hx, hy); g.scale(2, 2); btHero(g, 0, 0, o, {}); g.restore(); }
  crops();
  if (picked) { const u = Math.min(1, (el - 1700) / 250), hop = Math.round(Math.sin(Math.PI * u) * 3); cin2(g, cinS('herb'), hx, hy - 30 - hop);
    if (R.slot === 6) { const im = cinChest(1, cinZ()), cu = Math.min(1, (el - 1900) / 300); if (im && cu > 0) { const s = 32, cxx = hx + (right ? 34 : -34), yy = hy + 4 - Math.round(Math.sin(Math.PI * cu) * 6); g.drawImage(im, Math.round(cxx - s / 2), yy - s, s, s); haSpark(g, cxx, yy - 36, now, 5); } }
    else { if (typeof btS === 'function') cin2(g, btS('basket'), hx + (right ? 26 : -26), hy + 4); if (el < 3200) haSpark(g, hx + (right ? 10 : -10), hy - 40, now, 4); } } }
function cinLoop(M){ let lt = 0; const f = t => { const c = $('cinCv'); if (CIO !== M || !c) return; requestAnimationFrame(f); if (t - lt < 32) return; if (lt && t - lt > 1000 && M.st === 2) M.t0 += t - lt;   /* 切走再回來：停在那一步接著演 */ lt = t;
    try { if (M.st === 4) { if (M.tale && $('cinBt')) btDraw($('cinBt'), M.tale.id, Math.max(0, t - M.tt)); return; } cinDraw(c.getContext('2d'), M, t); if (M.st === 2 && !M.fx && t - M.t0 >= 1700) { M.fx = 1; cinShow(M); } } catch (e) { CIO === M && console.error(e); lt = t + 4000; if (M.st === 2 && !M.fx) { M.fx = 1; try { cinShow(M); } catch (e2) {} } } }; requestAnimationFrame(f); }

// ================= 他順口講一件趣事（方絢 12/31：每打卡 3 次講 1 件；原本離線回來才講的那 11 件，backtale.js） =================
// 欠著（S.cin.bt）才講；他不在、受傷生病、擔心家裡、上次打卡以來有難過的事 → 先欠著，下次打卡收下時再看。季節照遊戲裡現在的月份
function cinTalePick(h){ const C = cin(); if (!C.bt || typeof BT === 'undefined' || typeof BT_SC === 'undefined' || typeof btDraw !== 'function' || typeof HA_BG === 'undefined') return null;
  if (cinAway(h) || (typeof famMood === 'function' && famMood(h))) return null; const since = C.k0 != null ? C.k0 : dk();
  if (S.msgs.some(m => (m.w != null ? m.w >= since : m.d >= Math.floor(since / WK)) && (BT_SAD.test(m.g) || BT_SADT.test(m.t || '')))) return null;
  if ((S.news || []).some(n => n.d >= Math.floor(since / WK) && BT_SADT.test(n.t || ''))) return null;
  const s1 = btSea(S.day), L = BT.filter(x => (!x.sea || x.sea === s1) && x.no !== s1 && (!x.c || x.c()) && BT_SC[x.id]); if (!L.length) return null;
  const seen = Array.isArray(h.btSeen) ? h.btSeen : []; let P = L.filter(x => !seen.includes(x.id) && x.id !== S.btLast);
  if (!P.length) { h.btSeen = seen.filter(id => !L.some(x => x.id === id)); P = L.filter(x => x.id !== S.btLast); if (!P.length) P = L; }
  return pick(P); }
function cinTale(M, it){ const h = H(), C = cin(), b = $('cinB'); C.bt = 0; h.btSeen = (h.btSeen || []).filter(id => id !== it.id).concat(it.id); S.btLast = it.id; save();   // 開演就算講過：看到一半重開不重講
  M.st = 4; M.tale = it; M.tt = performance.now(); ['cinCv', 'cinW', 'cinGot', 'cinMr', 'cinRd'].forEach(k => { const e = $(k); if (e) e.hidden = true; }); $('cinBt').hidden = false; $('cinWs').textContent = '';
  { const tg = $('mBox').querySelector('.cinr .cintg'); if (tg) tg.textContent = `${pron(h)}講了一件事`; }
  const s = $('cinSay'); s.hidden = false; s.textContent = `${h.name}：「${(h.trust < 35 ? '……對了，' : '') + (v6(it.L, h) || it.L.just)}」`;
  b.textContent = '繼續'; M.at = performance.now(); const end = () => { if (CIO !== M || performance.now() - M.at < 400) return; cinShut(0); }; b.onclick = end; $('popX').onclick = end; }

// ================= 第一次：一頁教學（排進新東西的隊，佔那一週的位子） =================
function cinFirst(au){ const C = cin(); C.tu = 1; popMark(); S.featDay = S.featWk = dk(); save();   // 先記再跳：跳到一半重開不會再跳一次
  ev('good', '新功能', '選單最上面多了打卡');
  flipCard(IC('打卡', 5), '每日打卡', ['他在村子邊種了一小塊田。\n每天來按一下打卡，\n他採給你。'], () => { POP_AT = 0; /* 按「知道了」或 ✕ 都算看過，馬上接打卡卡 */ cinBadge(); if (S && S.hero) cinOpen(au); }); }

// ================= 什麼時候自己跳出來 =================
let CIN_AT = 0, CIN_WAIT = 0, CIN_PASS = 0, CIN_P0 = 0;   // CIN_P0：今天第一次碰到要讓的東西是什麼時候（只讓一次 8 秒，不會每次被打斷就重算）
// 打卡卡正等著跳：別的會自己跳的卡（新功能、森林荒地、商隊、可以待多久）先讓它（ui.js popBusy、stay.js cpyBusy）。CIN_PASS＝公告那邊正在看自己能不能跳，不擋它
const cinWaitPop = () => !!CIN_WAIT && !CIN_PASS;
// 排在打卡前面的（現在真的跳得出來才算）：過世的信、要寄回家的信、早上拿藥水和要藥水錢、公告
function cinPri(h){ try { const hr = hourOf(); return !!((typeof gpMornAsk === 'function' && gpMornAsk(h)) || ((S.byeL || []).length && heroMapRaw(h) === 'vil') || (h.ltrDue && hr <= 20.5 && hr >= 6.2) || (S.bqBed || []).length && h.act !== 'bed' || S.tourRep || (typeof mlPopDue === 'function' && mlPopDue())); } catch (e) { return false; } }
function cinTick(){ const now = performance.now(); if (!S || !S.hero || offline || OFFP) { CIN_WAIT = 0; return; } try { truKeep(); cinHoldTick(); cinBadge(); } catch (e) { console.error(e); }
  if (CIO) { if (!$('cinCv') && !$('cinBt')) CIO = null; else if (!CIO.st) cinBtn(); CIN_WAIT = 0; CIN_AT = now; return; }
  const C = cin(), r = realNow(), h = H(); if (!cinDue() || C.x === shDay(r) || !h) { CIN_WAIT = 0; CIN_AT = now; CIN_P0 = 0; return; }
  const T = S.tut; let pb = false; CIN_PASS = 1; try { pb = typeof popBusy === 'function' && popBusy(); } catch (e) {} CIN_PASS = 0;   // 共用的「現在先別跳卡」（守門、結果剛跳出來、趕路、公會長在說話…）；自己舉的牌不算
  if (pb || (typeof defLive === 'function' && defLive()) /* 守村現場 */ || (V.look && V.look.car) || (typeof AB_ON !== 'undefined' && AB_ON) || document.hidden || S.paused || S.q || S.bq || (typeof DR !== 'undefined' && DR) || (typeof LFE !== 'undefined' && LFE) || (typeof popHold === 'function' && popHold()) || (typeof uiOpen === 'function' && uiOpen()) || performance.now() - UI_SHUT < 6000
    || (T && T.on && (T.line || T.fk)) /* 他正在講教學那一句、正在帶路；掛著沒做的黃框不等 */ || (T && T.on && T.m1 && !T.wh && S.day >= 2 && S.day <= 3) /* 「接下來會碰到的事」還沒看 */
    || S.mcW === S.day || (typeof MC_W !== 'undefined' && MC_W) || (typeof mcOpen === 'function' && mcOpen()) /* 月結卡還沒看完 */ || BUB.cur || BUB.q.length
    || (typeof GWIN !== 'undefined' && GWIN) || (typeof turnBusy === 'function' && turnBusy()) || (typeof gateFight === 'function' && gateFight()) || (typeof hsHold === 'function' && hsHold()) || (typeof CW_A !== 'undefined' && CW_A)
    || (typeof CBS !== 'undefined' && CBS) || (typeof TS !== 'undefined' && TS) || (typeof RAID !== 'undefined' && RAID) || (typeof VRAID !== 'undefined' && VRAID) || S.tourShow || (typeof mtHold === 'function' && mtHold()) || (typeof dunOn === 'function' && dunOn())
    || (S.agOut && S.agOut.go) /* 你出門跑業務 */ || document.getElementById('opCv') || document.querySelector('#mission.on, #pop.on, #thea, #end.on, #dying.on, #evp.on') || $('app').classList.contains('drama')) { CIN_WAIT = 0; CIN_AT = now; return; }
  if (cinPri(h)) { if (!CIN_P0) CIN_P0 = now; if (now - CIN_P0 < CIN_PRI) { CIN_WAIT = 0; return; } }   // 前面那幾樣排著：今天只讓一次、最多 8 秒（這 8 秒不擋別人，也照算在空 6 秒裡）
  if (!C.tu && (S.featWk === dk() || S.featHd === dk() || hourOf() < 7 || hourOf() >= 21 || (wkOf() === 0 && hourOf() < 10) || (S.featNew && !S.featQ) /* 舊存檔先補開那一批 */)) { CIN_WAIT = 0; CIN_AT = now; return; }   // 第一次那一頁照新功能卡的規矩排隊：這週已經跳過別張就下週，半夜、月初早上不跳；排隊的時候不擋別的卡
  CIN_WAIT = 1; if (now < 6000 || now - CIN_AT < 6000 || now - POP_AT < 6000) return;
  CIN_WAIT = 0; popMark(); cinOpen(1); }
setInterval(() => { try { cinTick(); } catch (e) { console.error(e); } }, 500);
// 切走：還沒按的卡留著；演出停在那一步，回來接著演（cinLoop）
if (typeof PG_HELP !== 'undefined') PG_HELP['cin'] = [['問號', '每日打卡', cinHelp()]];
