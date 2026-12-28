// §B5-3-1 §K4-1　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 狀態頁寫出他的心情原因（方絢 12/22「可以」；規劃、草圖在專案資料夾 狀態頁心情原因/）
// 遊戲原本只記心情、壓力的總分，不知道是什麼事造成的。這裡在事情發生時多記一筆（whyAdd），
// 狀態頁打開時挑影響最大的那一件寫一行：不好的可以點，帶你去幫他；好的只是讓你知道；他沒跟你說過的只寫「他沒有說」

// ---------- 記下是什麼事 ----------
const WHY_WK = 4;   // 記四週，越久以前越淡，滿四週就不寫
// 舊存檔、剛來的勇者：從哪一週開始記的（前四週找不到原因就先不寫，不誤寫成「他沒有說」）
function whyLog(h){ if (!Array.isArray(h.whyL)) { h.whyL = []; h.whyD = dk(); } return h.whyL; }
// k＝WHYK 的哪一種、v＝大概讓心情和壓力變了多少（兩個加起來）、n＝補充（人名、哪一種喜事）、w＝哪一週的事（隔天才補算的才寫）
function whyAdd(k, v, n, w){ const h = typeof S !== 'undefined' && S && H(); if (!h || !(v > 0)) return;
  h.whyL = whyLog(h).filter(x => dk() - x.w < WHY_WK); const o = { k, v:Math.round(v), w:w ?? dk() }; if (n) o.n = n; if (['scold', 'forced', 'prom'].includes(k)) sorryHit(h); h.whyL.push(o); if (h.whyL.length > 24) h.whyL.shift(); }
function whyDrop(...ks){ const h = H(); if (h && h.whyL) h.whyL = h.whyL.filter(x => !ks.includes(x.k)); }
// 委託：只留最近那一次（後來做成了，就不再寫「上次委託沒做成」）
function whyMis(ok, v){ H().whyMw = dk(); whyDrop('win', 'fail'); whyAdd(ok ? 'win' : 'fail', v); }
// 你傳訊息、約他（sim.js talkFire 算完效果之後）
function whyTalk(h, k, b){ const up = Math.max(0, h.mood - b.mood) + Math.max(0, b.stress - h.stress), dn = Math.max(0, b.mood - h.mood) + Math.max(0, h.stress - b.stress);
  if (k === 'scold') { whyAdd('scold', Math.max(8, dn)); return; }
  if (k === 'sorry') { if (!sorryNo(h)) whyDrop('scold', 'forced', 'prom'); return; }   // 道過歉了
  if (['meal', 'drink', 'praise', 'cheer', 'gift'].includes(k)) whyAdd(k, Math.max(6, up)); }   // 心情已經滿了也算

// ---------- 每一種寫什麼、哪個圖示、點了去哪 ----------
// g：好的（綠底、不能點）；do：不好的，點了去哪（sch 排程、care 照顧、sorry 道歉、cheer 鼓勵、date 約出去、ask 問他）
const whyNight = (x, t) => { const a = dk() - x.w; return (a <= 0 ? '今晚' : a === 1 ? '昨晚' : '前幾天') + t; };
const WHYK = {
  tired: { ic:'休息', do:'sch', t:(x, h) => (h.workStreak >= 8 ? '好幾個月' : h.workStreak >= 4 ? '一個月' : '三週') + '沒休息了' },
  fail:  { ic:'破旗', do:'cheer', t:'上次委託沒做成，還在難過' },
  hurt:  { ic:'醫務室', do:'care', t:'傷還沒好' },
  stable:{ ic:'稻草', do:'care', t:'住馬廄，睡不好' },
  broke: { ic:'空錢包', do:'care', t:'錢包快空了' },
  scold: { ic:'爆料', do:'sorry', t:'被你罵了，還在意' },
  forced:{ ic:'爆料', do:'sorry', t:'你叫他做不想做的事' },
  prom:  { ic:'打叉', do:'sorry', t:'答應他的事沒做到' },
  wishNo:{ ic:'空心', do:'cheer', t:'心願落空了' },
  reject:{ ic:'空心', do:'date', t:x => (x.n || '告白') + '被拒絕了' },
  gone:  { ic:'空心', do:'date', t:x => `捨不得${x.n || '朋友'}` },
  solo:  { ic:'空心', do:'date', t:'你好幾次沒陪他' },   // §I2-3g
  secret:{ ic:'說話', do:'ask', sec:1, t:(x, h) => { const w = whyTold(h); return w ? `他說過：${w}` : '他沒有說'; } },
  meal:  { g:1, ic:'雞腿', t:x => '你' + whyNight(x, '請他吃飯') },
  drink: { g:1, ic:'杯子', t:(x, h) => youth(h) ? '你請他喝了一杯果汁' : '你請他喝了一杯' },
  praise:{ g:1, ic:'口碑', t:'你稱讚了他' },
  cheer: { g:1, ic:'口碑', t:'你鼓勵了他' },
  gift:  { g:1, ic:'花束', t:'你送他禮物' },
  rest:  { g:1, ic:'晴', max:1, t:'剛休完假' },
  win:   { g:1, ic:'好旗', t:'上次委託很順利' },
  lvup:  { g:1, ic:'上升', max:1, t:'剛升級' },
  wishOk:{ g:1, ic:'心願', t:'心願實現了' },
  love:  { g:1, ic:'戀人', t:x => ({ wed:'結婚了', kid:'當爸媽了' })[x.n] || '談戀愛了' },
  home:  { g:1, ic:'村子', t:'搬了新家' },
  pal:   { g:1, ic:'人際', t:x => dk() - x.w <= 0 ? '剛跟朋友玩過' : whyNight(x, '跟朋友玩') },
  calm:  { g:1, ic:'晴', t:'日子過得很平順' },
};
// 八週內跟你聊過心事：他自己說過的那句（life.js hlNote；舊存檔只記到哪個月）
function whyTold(h){ const w = h.heartF && h.heartF.worry; return w && w.t && dk() - (w.w ?? w.d * WK) < 8 ? w.t : ''; }

// ---------- 挑影響最大的那一個 ----------
// 還在發生的事不記帳，看現在的樣子算（數字暫定，沒試跑過）
function whyNow(h){ const L = [], a = (k, v) => { if (v > 0) L.push({ k, v, w:dk() }); };
  if ((h.workStreak || 0) >= 3) a('tired', Math.min(12, h.workStreak * 3));   // 有上限，不然他每週都在工作，永遠只看得到這一條
  if ((h.bedDays || 0) > 0 || h.health < 50) a('hurt', 14); else if (typeof careHurt === 'function' && careHurt(h)) a('hurt', 10);
  if (typeof homeOf === 'function' && homeOf(h).k === 'stable') a('stable', 7);
  if ((h.wallet || 0) < 20) a('broke', 7);
  // 他沒跟你說過的事：只算進「他沒有說」，不寫是什麼
  const fr = 1 - hx(h, 'X');
  a('secret', Math.max(h.ck && h.ck.s >= 1 && h.ck.s < 7 && !h.ck.end ? 13 : 0, !h.revealed && h.said && h.said !== h.goal ? 3 : 0, (S.infamy || 0) > 30 ? hx(h, 'H') * S.infamy / 100 * 12 : 0, fr > .6 && S.fame > 200 ? 5 : 0));
  return L; }
const moodBad = h => h.stress >= 40 || h.mood < 50;   // 跟 moodNow 寫的那句話同一條線：不好的話只挑不好的原因
function whyPick(h){ if (famMood(h)) return null;   // 上一行已經寫「很擔心家裡」「還在想媽媽」，不再另外寫原因（§I2-5b）
  const bad = moodBad(h); let best = null;
  const see = x => { const W = WHYK[x.k]; if (!W && x.k !== 'crush') return; const good = !!(W && W.g); if (good === bad) return;
    const a = Math.max(0, dk() - x.w); if (a >= WHY_WK || W && W.max != null && a > W.max) return;
    if (x.k === 'love' && x.n !== 'kid' && !h.partner) return;
    const s = x.v * (1 - a / WHY_WK); if (!best || s > best.s || s === best.s && x.w >= best.x.w) best = { x:x.k === 'crush' ? { ...x, k:'secret' } : x, s }; };
  whyLog(h).forEach(see); if (bad) whyNow(h).forEach(see);
  const nw = dk() - (h.whyD ?? -99) < WHY_WK;   // 剛開始記，還不知道是什麼事
  if (best && !(nw && best.x.k === 'secret' && best.s < 8)) return best.x;
  if (nw || bad && h.ck && h.ck.s >= 7) return null;   // 歪掉的徽章已經跟你說開了，不寫「他沒有說」
  return { k:bad ? 'secret' : 'calm', v:0, w:dk() }; }

// ---------- 點了去哪 ----------
// 回傳 { s:小字, go:點了做什麼 }；沒有 go＝不能點
function whyDo(h, k){ const W = WHYK[k]; if (!W || W.g) return {};
  const bed = (h.bedDays || 0) > 0;
  if (W.do === 'sch') { if (S.queue.some(q => q.kind === 'rest')) return { s:'已經排好休假了' }; if (h.act === 'rest') return { s:'正在休假' }; if (bed) return { s:'正在' + bedN(h) };
    return sheetOk('quest', 'sch') ? { s:'去排程，幫他排休假', go:whySch } : {}; }
  if (W.do === 'care') { if (k === 'hurt' && bed) return { s:'正在' + bedN(h) };
    return sheetOk('hero', 'care') ? { s:{ hurt:'去照顧，幫他養傷', stable:'去照顧，幫他換住處', broke:'去照顧，給他零用錢' }[k], go:() => openSheet('hero', 'care') } : {}; }
  const st = x => talkState(h, TALK.find(t => t.k === x)), msg = go => ({ s:go, go:() => { closeSheet(); openTalkMenu(0); } });
  if (!featOn('tlk')) return {};
  if (W.do === 'date') { if (h.date && h.date.day === dk()) return { s:'今晚已經約好了' };   // later＝他太累、心情太差，約了也會說改天 → 改傳訊息
   
    if (['meal', 'drink', 'gift'].some(x => { const s = st(x); return !s.off && !s.later; })) return { s:'約他出去走走', go:() => { closeSheet(); openTalkMenu(1); } }; }
  if (h.msgQ) return { s:`訊息傳出去了，他還沒回` };
  if (W.do === 'sorry' && !st('sorry').off) return msg('去傳訊息，跟他道歉');
  if (W.do !== 'ask') { const c = st('cheer'); if (!c.off) return msg('去傳訊息，鼓勵他'); if (c.cd) return { s:'你已經鼓勵過他了' }; return {}; }
  const c = st('ask'); return !c.off ? msg('去傳訊息，問問他') : c.cd ? { s:'你已經問過他了' } : {}; }
function whyGo(){ const h = H(), x = h && featOn('why') && whyPick(h), D = x && whyDo(h, x.k); if (D && D.go) D.go(); else renderSheet(); }

// 排程：直接翻到「接下來 12 週」，箭頭指最近一個空的週（只指第一次）
let WHY_ARW = null;
function whySch(){ const h = H(); if (typeof CK !== 'undefined') { CK.last = 'quest/sch'; CK.step['quest/sch'] = '接下來 12 週'; }
  openSheet('quest', 'sch'); if (S.whyAr || S.queue.length >= Q_MAX) return;
  const i = schedCells(h, 0).findIndex((c, j) => j > 0 && c.i == null && !c.t); if (i < 0) return;   // 這週已經過一半了，從下週找起
  S.whyAr = 1; WHY_ARW = dk() + i; renderSheet(); }
const whyArw = c => WHY_ARW != null && WHY_ARW === dk() + c ? `<i class="wyar">${IC('往下箭', 2)}</i>` : '';

// ---------- 畫面 ----------
function whyIc(k, h, sc){ whyArt(); const n = k === 'drink' && youth(h) ? '果汁杯' : WHYK[k].ic, u = ART.ui[n]; return IC(n, u && u[0] > 20 ? Math.max(1, sc - 1) : sc); }
const whyOn = h => featOn('why') ? whyPick(h) : null;
const whyT = (x, h) => { const t = WHYK[x.k].t; return typeof t === 'function' ? t(x, h) : t; };
// 狀態頁「身體和心情」裡那一整行
function whyRow(h){ const x = whyOn(h); if (!x) return ''; const W = WHYK[x.k], D = whyDo(h, x.k), tag = D.go ? 'button' : 'div';
  return `<${tag} class="wyb${W.g ? ' gd' : W.sec ? ' sec' : ''}"${D.go ? ' data-b="hf_why"' : ''}><span class="wi">${whyIc(x.k, h, 3)}</span><span class="wt"><b>${esc(whyT(x, h))}</b>${D.s ? `<small>${D.s}</small>` : ''}</span>${D.go ? '<i><i class="arr"></i></i>' : ''}</${tag}>`; }
// 打開「狀態」第一眼那張小卡的第二行
function whyLine(h){ const x = whyOn(h); return x ? `</small><small class="wyl">${whyIc(x.k, h, 2)}<span>${esc(whyT(x, h))}</span>` : ''; }

// ---------- 小圖示（新畫 4 個＋箭頭；其他用遊戲原本的圖） ----------
// 只寫裡面的顏色，外框自己往外長兩格粗
const WHY_PX = {
  雞腿:['.....bbbb..','...bboobbb.','..booobbbb.','..boobbbbB.','..bobbbbBB.','..bbbbbBB..','..bbbBBB...','.cbBB......','cc.........','ccc........'],
  破旗:['b............','brrrrkkrrrr..','brwrrrkkrrrr.','brrrrkkrrrr..','brrrrrkkrrrr.','brrrrkkrRRR..','bRRRRRkkRR...','bRkkRRkk.R...','b..kkRk......','b...k........','b............','b............'],
  好旗:['b..........','byyyyyyyy..','bywyyyyyyy.','byyyyyyyyy.','byyyyyyyoo.','byyyyyoo...','booooo.....','b..........','b..........','b..........','b..........'],
  空錢包:['.bbbbbbbbbb.','bkkkkkkkkkkb','bckkkkkkkkcb','bcckkkkkkccb','bbbbbbbbbbbb','bbbbbbbbbbbb','bbbbbbbbyybb','bbbbbbbbyybb','bbbbbbbbbbbb','BBBBBBBBBBBB'],
  往下箭:['..yyyy..','..yyyy..','..yyyy..','yyyyyyyy','.yyyyyy.','..yyyy..','...yy...'],
};
const WHY_C = { r:'#e84537', R:'#a0282c', w:'#ffffff', c:'#faf0d6', o:'#e19a65', b:'#bd6c4a', B:'#8a4836', y:'#f7c94a', k:'#3f2631' };
let WHY_ART = 0;
function whyArt(){ if (WHY_ART) return; WHY_ART = 1;
  for (const n in WHY_PX) { const R = WHY_PX[n], w = R[0].length + 4, hh = R.length + 4, cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.width = w; cv.height = hh;
    const each = f => R.forEach((r, y) => [...r].forEach((c, x) => { if (c !== '.') f(x + 2, y + 2, c); }));
    g.fillStyle = WHY_C.k; each((x, y) => { for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) if (Math.abs(i) + Math.abs(j) <= 2) g.fillRect(x + i, y + j, 1, 1); });
    each((x, y, c) => { g.fillStyle = WHY_C[c]; g.fillRect(x, y, 1, 1); });
    ART.ui[n] = [w, hh, cv.toDataURL()]; }
  [['杯子', 'mug'], ['果汁杯', 'juice']].forEach(([n, k]) => { try { const c = rideCanvas(ART.room[k] ? k : 'mug', 'room'); ART.ui[n] = [c.width, c.height, c.toDataURL()]; } catch (e) { console.error(e); ART.ui[n] = ART.ui['人情'] || ART.ui['心情']; } });
  ART.ui['稻草'] = [16, 16, MAT_IMG['0_3']]; ART.ui['花束'] = [16, 16, K6IMG2.gift_flower]; }
