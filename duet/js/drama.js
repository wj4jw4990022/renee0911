// §K3 §K3-1 §I8　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · drama.js：v19.2 大事對話（劇場式）、約定本
// K3（12/4 12:21）：大事＝劇場式——資訊列、書籤收起，鏡頭推近你們兩個；他的話是下方字幕，點一下換下一句；輪到你時選項從右邊浮出、字置中；只留最新一句，前面的看「紀錄」
// I7 話-2～話-5：一段 2～4 來回、選項跟著當下變、他怎麼回看個性信任心情；台詞照 docs/台詞（js/talk.js 的 BIGT）
'use strict';
const callYou = h => h.trust >= 75 && S.day - h.born >= 12 ? (hasT(h, 'calm') || hasT(h, 'careful') ? agName() : '頭兒') : '老闆';
// v19.15：分情況的句子「得獎：…／落選：…」照 flags 挑；沒寫情況的「A／B」照 ctx.vi 挑
const VLBL = /^(快到期|過期了|得獎|落選)：/;
function varPick(t, ctx){ let s = String(t); const fl = (ctx && ctx.flags) || [];
  if (s.includes('／') && (/(快到期|過期了|得獎|落選)：/.test(s) || (ctx && ctx.vi != null))) { const ps = s.split('／').map(x => x.trim());
    s = ps.find(x => { const m = x.match(VLBL); return m && fl.includes(m[1]); }) || (ctx && ctx.vi != null && ps[ctx.vi]) || ps[0]; }
  return s.replace(VLBL, ''); }
const optOk = (t, ctx) => { const m = String(t).match(/^(快到期|過期了)：/), fl = (ctx && ctx.flags) || []; return !m || fl.includes(m[1]) || !fl.some(f => f === '快到期' || f === '過期了'); };
function bigFill(t, ctx){ t = varPick(t, ctx); const h = H(), V2 = Object.assign({ 名字:h.name, 叫你:callYou(h), 經紀人:agName(), 事務所:agName() + '事務所', 怪:'那隻怪', 地方:h.zone >= 0 ? ZONES[h.zone].n : '那裡', 格:h.zone >= 0 ? ZONES[h.zone].n : '那一格', 錢:'一筆錢', 人:'那個人', 天:'三', 數字:String(Math.max(5, h.workStreak || 0)), 救他的人:'路過的冒險者',
    真正的目標:(GOALS[h.goal] && GOALS[h.goal].d ? GOALS[h.goal].d.split(/[，、。]/)[0].replace(/^想/, '') : '過自己想過的日子'), 新職業:'新的職業', 原因:'我想換個活法', 東西:'燉菜', 折衷:'一半', 年數:String(Math.max(1, Math.round((S.day - (h.joined != null ? h.joined : h.born)) / 12))), 醜聞內容:'做了見不得人的事', 精英素材:'牠身上的東西', 第一隻怪:'草原上最弱的那隻', 店的種類:'一間小店', 藥水數:'兩', 武器:'武器', 條件:'你的條件', 朋友:'朋友們', 寶物:'其中一件', 精英怪:(typeof ELITE_N !== 'undefined' && typeof topZ === 'function' && ELITE_N[topZ()]) || '那隻大傢伙', 勁敵:'那個傢伙', 徒弟:'那孩子', 下一區:'下一區', 週:'幾', 幾週:'好幾', 幾次:'好幾', 多久:'好一陣子', 你說的話:'那句話', 上次:'出去', 等級:'更高', 幾隻:'好多', 你去的地方:'外面', 抽成:'這麼多', 想要:'少一點', 在意:'別的事', 心願:'那件事', 案子:'那個案子' }, (ctx && ctx.v) || {});
  return String(t).replace(/\{(.+?)\}/g, (m, k) => V2[k] != null ? V2[k] : k).replace(/([\u4e00-\u9fff])[ ]+(?=[\u4e00-\u9fff])/g, '$1').replace(/那隻那隻/g, '那隻'); }   // 12/17 試跑：{怪} 沒帶名字時是「那隻怪」，原句又寫「那隻{怪}」會變「那隻那隻怪」   // v20.99（12/8 試跑「剩 一 天」）：中文字中間的空格拿掉（數字旁邊的照留）
// 條件（▸ 後面那段）：一個詞一個詞看，對上越多越優先；「其他」「平常」是預設
// 收尾句子裡沒拆開的「▸ 過世：」：拆成條件，不要照字念出來（受傷、生病各算一種）
Object.values(BIGT).forEach(E => { if (E.end) E.end = E.end.flatMap(e => { const m = /^▸\s*([^：]+)：/.exec(e.t || ''); return m ? m[1].split('、').map(c => Object.assign({}, e, { c, t:e.t.slice(m[0].length) })) : [e]; }); });
const MATE_NO = /家幫忙|家門口|賣麵包|院子沒人整理|我的朋友/;   // 過世的是另一半時不說的（住在一起，不是朋友家）
function condScore(c, ctx){ if (!c) return .5; if (c === '其他' || c === '平常') return .3; const h = H(), fl = (ctx && ctx.flags) || [];
  let n = 0; for (const w0 of c.split(/[、，]/)) { const w = w0.trim(); if (!w) continue; let ok = false;
    if (/成家/.test(w) && famNoLove(h)) return 0;   /* §B7 另一半過世後不說想找對象、想有個家（「最在乎成家」也算，所以排在最前面） */
    if (fl.includes(w)) ok = true;
    else if (w === '信任高') ok = h.trust >= 60; else if (w === '信任低') ok = h.trust < 40; else if (w === '信任很高') ok = h.trust >= 85;
    else if (/^心情(還行|還好)$/.test(w)) ok = h.mood >= 40; else if (/^心情(很差|差)$/.test(w)) ok = h.mood < 35;
    else if (/^(敏感|隨和|自律|誠實|外向)(高|低)$/.test(w)) { const k = { 敏感:'E', 隨和:'A', 自律:'C', 誠實:'H', 外向:'X' }[w.slice(0, 2)]; ok = w.endsWith('高') ? hx(h, k) >= .6 : hx(h, k) <= .4; }
    else if (w === '聽話高') ok = (T(h).obey || 0) > .04 || hasT(h, 'loyal'); else if (w === '聽話低') ok = (T(h).obey || 0) < 0;
    else if (/^(少年|青年|壯年|老年)$/.test(w)) ok = lifeStage(h.age ?? 20) === w;   // v22.76（開發者 12/19「都開始」）：照年紀挑台詞
    else if (w === '有小傷') ok = h.health < 90; else if (w === '沒受傷') ok = h.health >= 90; else if (w === '很多舊傷') ok = hasP(h, 'scar') || hasP(h, 'side'); else if (w === '還有體力') ok = h.sta >= 50;
    else { const tk = Object.keys(TRAITS).find(k => TRAITS[k].n === w), gk = Object.keys(GOALS).find(k => GOALS[k].n === w), dk = Object.keys(DESIRES).find(k => DESIRES[k].n === w);
      ok = tk ? hasT(h, tk) : gk ? h.goal === gk : dk ? (h.des || []).includes(dk) : false; }
    if (!ok) return 0; n++; }
  return 1 + n; }
// §K3-1-3 大事對話接得上（方絢 1/1 定案）：選項和收尾的條件，每個詞都要對上；「沒X」＝這段沒有記到 X
const flOk = (c, ctx) => { const fl = (ctx && ctx.flags) || []; return String(c).split(/[、，]/).every(w => fl.includes(w) || (w[0] === '沒' && w.length > 1 && !fl.includes(w.slice(1))) || condScore(w, ctx) > 0); };
// 他剛剛的反應，只留到下一輪：高興（普通也算）／不高興＋第幾個選項惹的／安靜（你沒說話，也算不高興）。直接記，不算「談出結果」，按晚點再談還能重談
const bigRx = (ctx, ...L) => { ctx.flags = (ctx.flags || []).filter(f => !/^(高興|不高興\d*|安靜)$/.test(f)).concat(L); };
// 開場那句講過什麼（〔→說過河〕），選項才接得上
const opFl = (ctx, fx) => (String(fx || '').match(/→[^，、；]+/g) || []).forEach(m => { const f = m.slice(1).trim(); ctx.flags = ctx.flags || []; if (!ctx.flags.includes(f)) ctx.flags.push(f); });
// v21.28（試跑回報 110）：哪個選項算「拒絕、往後推」直接標在這裡（大事號:第幾輪:第幾個），不再用文字比對（「從下個月開始存一點」是答應，被當成拒絕）
// v22.59（開發者 12/17「詞彙很少」「每次都一樣」）：同樣對得上的幾句裡，最近說過的先不說（記在存檔 S.saidB，最多 80 句）
function bigFresh(list){ if (!list || !list.length) return null; list = famPick(list, x => typeof x === 'string' ? x : x.t);   /* §B7 */ const R = (S.saidB = S.saidB || []), tx = x => typeof x === 'string' ? x : x.t;
  const f = list.filter(x => !R.includes(tx(x))), v = pick(f.length ? f : list); R.push(tx(v)); if (R.length > 80) R.shift(); return v; }
// 「A｜B｜C」＝同一句的幾種說法：你的選項同一輪固定一種（key），他說錯的那句每次挑一句
function bigAlt(t, key){ t = String(t || ''); if (!t.includes('｜')) return t; const ps = t.split('｜');
  if (key == null || !DR) return bigFresh(ps); DR.alt = DR.alt || {}; if (DR.alt[key] == null) DR.alt[key] = ps.indexOf(bigFresh(ps)); return ps[DR.alt[key]]; }
// v22.59（開發者 12/17「沒有上下文就不知道在幹嘛」）：很久沒陪他——照真的情況填：多久沒一起做什麼、這段時間你出門幾次、他升級受傷打了幾隻
const LONE_W = { with:'出去走走', drink:'喝一杯', meal:'吃飯', walk:'散步', party:'辦慶功宴', home:'回老家', gift:'挑禮物', heart:'聊心事', entrust:'聊託付的事', match:'準備求婚的事', train:'練劍' };
const zhN = n => n <= 10 ? '零一兩三四五六七八九十'[n] : n < 20 ? '十' + '零一二三四五六七八九'[n - 10] : String(n);
const zhLong = m => m <= 0 ? '不久' : m >= 24 ? zhN(Math.floor(m / 12)) + '年多' : m >= 12 ? '一年多' : m >= 10 ? '快一年' : zhN(Math.max(1, m)) + '個月';
function lone12(h, ctx){ const tk = h.talked || {}, ks = Object.keys(tk).filter(k => !isNaN(+tk[k])), fl = ctx.flags = [], v = ctx.v = Object.assign({}, ctx.v || {});
  const meet = ks.filter(k => !MSG_TALK.includes(k) && k !== 'night' /* 舊存檔傳過的「今晚加班」（方絢 12/27 拿掉）是訊息，不算見面 */).sort((a, b) => tk[b] - tk[a])[0], md = meet ? +tk[meet] : -99, away = h.awayLast ?? -99;
  const base = Math.max(h.born || 0, away, md); v.多久 = zhLong(S.day - base);
  if (meet && md >= away) { fl.push('上次有約'); v.上次 = LONE_W[meet] || (((typeof BOND !== 'undefined' && BOND.find(b => b.k === meet)) || {}).n || '出去').replace(/^(一起|陪他)/, ''); }
  else if (!meet && base === (h.born || 0)) fl.push('沒約過');
  if (ks.some(k => MSG_TALK.includes(k) && +tk[k] > base)) fl.push('只傳訊息');
  if ((h.lastHurt ?? -99) > base) fl.push('受過傷');
  const z = S.huntDay && S.huntDay.z >= 0 ? S.huntDay.z : h.zone >= 0 ? h.zone : topZ(); if (ZONES[z]) { v.地方 = ZONES[z].n; v.怪 = ZONES[z].mon; }
  const last = Math.max(h.born || 0, away, ...ks.map(k => +tk[k])), s0 = h.l12; if (s0 && s0.ok && s0.d === last) { const bt = Object.values(S.bz || {}).reduce((a, b) => a + (b.v || 0), 0) - s0.b, kn = (h.kills || 0) - s0.k;
    if (bt >= 0) { fl.push(bt >= 3 ? '你常出門' : bt >= 1 ? '你出門過' : '你都在'); v.幾次 = zhN(bt); }   // 很久沒去的對象次數會慢慢減，算出負的就不講
    if (h.lv > s0.lv) { fl.push('升級了'); v.等級 = String(h.lv); }
    if (kn >= 20) { fl.push('打很多怪'); v.幾隻 = String(kn); } }
  const bz = Object.keys(S.bz || {}).filter(k => k !== 'vil' && BIZ[k] && S.bz[k].v > 0 && S.bz[k].last >= base).sort((a, b) => S.bz[b].v - S.bz[a].v)[0]; v.你去的地方 = bz ? (bz === 'out' && S.bz.out.oz && OUTPOST_N[S.bz.out.oz] || BIZ[bz].at).replace(/（.*?）/g, '') : '外面';
  const fr = (S.npcs || []).filter(n => n.alive && n.aff >= 50 && !['rival', 'rival2'].includes(n.role) && n.id !== h.partner).sort((a, b) => b.aff - a.aff)[0]; v.朋友 = fr ? fr.name : '酒館的人'; }
// v22.60：其他大事也照真的情況填（第一批：受重傷、差點死掉、太累了、約定、硬排危險）
const bigZ = (h, v) => { const z = S.huntDay && S.huntDay.z >= 0 ? S.huntDay.z : h.zone >= 0 ? h.zone : topZ(); if (ZONES[z]) { if (!v.地方) v.地方 = ZONES[z].n; if (!v.怪) v.怪 = ZONES[z].mon; } };
function hurtFill(h, q, why){ if (!q) return; const v = q.v = q.v || {}, fl = q.flags = (q.flags || []).filter(f => !['野外打怪', '任務中', '守村', '舊傷', '其他傷', '第一次重傷', '常受傷'].includes(f)), w = String(why || ''), m = w.match(/^(?:在)?(.+?)被(.+?)(打倒|圍攻|打成重傷|打傷|咬傷)/);   // 受重傷、差點死掉：在 sim.js 受傷那一刻記下。地方和怪照受傷原因的字抓（「在森林被哥布林打成重傷」），不是在野外被怪打的就不講地方和怪（檢查員 12/17）
  if (m && ZONES.some(Z => Z.n === m[1])) { fl.push('野外打怪'); v.地方 = m[1]; v.怪 = m[2]; }
  else { fl.push(/任務|失敗|執行|出事/.test(w) ? '任務中' : /舊傷/.test(w) ? '舊傷' : /守村/.test(w) ? '守村' : '其他傷'); v.怪 = /舊傷/.test(w) ? '舊傷' : /守村/.test(w) ? '魔物' : '那隻怪'; }
  v.週 = zhN(Math.max(1, Math.round(h.bedDays || 1))); const n = (h.heavyLog || []).length; v.幾次 = zhN(Math.max(1, n));
  if ((h.heavyN || 0) <= 1) fl.push('第一次重傷'); if (n >= 3) fl.push('常受傷'); }
function tiredCtx(h, ctx){ const v = ctx.v = Object.assign({}, ctx.v || {}), fl = ctx.flags = (ctx.flags || []).slice(), ws = h.workStreak || 0; bigZ(h, v); v.幾週 = zhN(Math.max(1, ws));
  if (ws >= 6) fl.push('連續很多週'); if ((h.nightLog || []).filter(d => S.day - d < 12).length >= 3) fl.push('常加班'); if ((h.staLow ?? 100) < 30 || h.sta < 30) fl.push('體力很低'); if (h.lastHurt >= 0 && S.day - h.lastHurt <= 1) fl.push('剛受過傷'); }
function riskCtx(h, ctx){ const v = ctx.v = Object.assign({}, ctx.v || {}), fl = ctx.flags = (ctx.flags || []).slice(), z = ctx.z, pt = typeof potTot === 'function' ? potTot(h) : 0;
  if (ZONES[z]) { v.格 = v.地方 = ZONES[z].n; v.怪 = ZONES[z].mon; } v.藥水數 = zhN(Math.min(19, pt));
  if (pt <= 2) fl.push('藥水很少'); if ((h.mem || []).some(m => m.k === 'nearDeath' && m.z === z)) fl.push('在那裡出過事'); if ((h.mem || []).some(m => m.k === 'forced')) fl.push('上次也硬排'); }
// 第二批（談判、精英怪、下一區、挖角、心願）
const WHY_FL = { money:'錢', danger:'危險', tired:'太累', lonely:'很久沒陪', promise:'食言', owe:'欠薪' };
function strikeCtx(h, ctx){ const v = ctx.v = Object.assign({}, ctx.v || {}), fl = ctx.flags = (ctx.flags || []).slice(); v.數字 = zhN(Math.max(1, h.workStreak || 0));
  if (v.抽成) fl.push('錢'); if (typeof poachWhy === 'function') poachWhy(h).forEach(k => { if (WHY_FL[k] && !fl.includes(WHY_FL[k])) fl.push(WHY_FL[k]); }); }
function poachCtx(h, ctx){ const v = ctx.v = Object.assign({}, ctx.v || {}), fl = ctx.flags = (ctx.flags || []).slice(), P = S.poach, W = P && typeof POACH_WHY !== 'undefined' && POACH_WHY[P.k];
  if (W) { v.條件 = { money:'多一點錢', danger:'安全一點的案子', tired:'多一點假', lonely:'多一點陪伴', promise:'寫在紙上的保證' }[P.k] || W[2]; v.在意 = W[0]; if (WHY_FL[P.k]) fl.push(WHY_FL[P.k]); } }
function eliteCtx(h, ctx){ const v = ctx.v = Object.assign({}, ctx.v || {}); v.幾隻 = String(h.kills || 0); }
function zoneCtx(h, ctx){ const v = ctx.v = Object.assign({}, ctx.v || {}), tz = topZ(); if (ZONES[tz - 1]) v.地方 = ZONES[tz - 1].n; v.等級 = String(h.lv); }
function wishCtx(h, ctx){ const v = ctx.v = Object.assign({}, ctx.v || {}), fl = ctx.flags = (ctx.flags || []).slice(); if (h.wish && h.wish.n) v.心願 = String(h.wish.n).replace(/^想/, ''); if (h.wish && typeof wishKind === 'function') { Object.assign(v, wishVars(h, h.wish)); fl.push('願' + wishKind(h, h.wish)); }   /* §B4-3-做：開場的原因、「要怎麼做」「為什麼」都照這次的心願講（台詞條件寫「願duel」這種） */ const d0 = h.des && DESIRES[h.des[0]]; if (d0 && !(d0.n === '成家' && famNoLove(h))) fl.push('最在乎' + d0.n); delete ctx.by; }
// §B4 他真正想要的人生：照目標拿自己那一套（台詞 17-○○）；爸媽在不在、老家在哪，說法不一樣
function lifeCtx(h, ctx){ const F = famOf(h), m = F.mom.st === 'ok', d = F.dad.st === 'ok', fl = ctx.flags = (ctx.flags || []).slice(); fl.push(d ? '爸爸好' : '爸爸不好', famFar(h) ? '老家在外地' : '家在村裡'); if (m) fl.push('媽媽好'); else fl.push(d ? '只有爸爸好' : '家靠他'); }
const lifeK = h => h.goal === 'etf' && h.house ? 'etf2' : h.goal, lifeE = h => { const E = BIGT[17], G = BIGT['17_' + lifeK(h)]; return G ? Object.assign({}, E, { openP:Object.assign({}, E.openP, G.openP), rounds:G.rounds, end:G.end }) : E; };
function byeCtx(h, ctx){ const fl = ctx.flags = (ctx.flags || []).slice(), P = S.prom || [], M = k => (h.mem || []).some(x => x.k === k), tk = h.talked || {}, no = M('promiseBroken') || P.some(p => p.st === 2); if (no) fl.push('有遺憾'); else if ((M('promiseKept') || P.some(p => p.st === 1)) && !P.some(p => !p.st || p.st === 3) /* 還掛著沒做的，就不說「每一句都做到」 */) fl.push('都做到'); if (S.day - Math.max(tk.walk ?? -99, tk.with ?? -99) <= 12) fl.push('常陪他'); }
function newJobCtx(h, ctx){ ctx.v = Object.assign({}, ctx.v || {}, { 年紀:String(Math.floor(h.age ?? 20)) }); }
const BIG_CTX = { 12:lone12, 3:tiredCtx, 13:riskCtx, 4:strikeCtx, 14:poachCtx, 6:eliteCtx, 8:zoneCtx, 18:wishCtx, 17:lifeCtx, 27:byeCtx, 29:newJobCtx };
const bigQOut = () => { if (DR && DR.qi) { const x = DR.qi; DR.qi = null; S.bigQ = (S.bigQ || []).filter(y => y !== x); } };   // §K3-1-4：談出結果、或收掉了，才從排隊的名單拿掉（演到一半關掉遊戲，下次從頭演）
const bigEndFl = (ctx, f) => { if (!ctx) return; if (DR && DR.ctx === ctx) { DR.res = 1; bigQOut(); } ctx.flags = ctx.flags || []; if (!ctx.flags.includes(f)) ctx.flags.push(f); };   // 收尾照結果記一個情況（陪他、下個月、排休、照去……）；收尾寫「沒X」＝沒有記到 X
const BIG_SET = { '13:0:1':'換掉', '3:0:1':'叫他撐' };   // v22.60：這個選項選了就記下結果（說法不合他胃口也一樣，你的決定照算）
const BIG_NO = { '12:0:2':'month', '18:0:3':1 };
function pickBr(list, ctx){ if (!list || !list.length) return null; list = famPick(list, x => x.t);   /* §B7 */ if (((ctx && ctx.flags) || []).includes('另一半')) { const w = list.filter(x => /另一半/.test(x.c || '')), k = list.filter(x => !MATE_NO.test(x.t)); if (w.length) list = w; else if (k.length) list = k; }   /* 過世的是另一半：有專用的就說專用的，沒有的也不說「去他家幫忙」這種朋友的話 */ let best = [], bs = -1; list.forEach(x => { const v = condScore(x.c, ctx); if (v > bs) { bs = v; best = [x]; } else if (v === bs) best.push(x); }); return bs > 0 ? bigFresh(best) : list[list.length - 1]; }
// 〔效果〕：只做看得出來的（信任、心情、壓力、放假、承諾），其他是劇情提示
function bigFx(fx, ctx, you){ if (!fx) return; const h = H(), cnt = (k, s) => { const m = fx.match(new RegExp(k + '\\s*([+＋−－-](?:\\s*[+＋−－-])*)')); if (!m) return 0; const t = m[1].replace(/\s/g, ''); return (/[+＋]/.test(t[0]) ? 1 : -1) * t.length; };
  const tr = cnt('信任'), md = cnt('心情'), st = cnt('壓力');
  if (tr) adj('trust', tr * 3); if (md) adj('mood', md * 4); if (st) adj('stress', st * 4);
  (fx.match(/→[^，、；]+/g) || []).forEach(m => bigEndFl(ctx, m.slice(1).trim()));   // v22.60：〔→X〕＝記下這個結果，收尾照它挑
  if (/放假|排休/.test(fx)) bigEndFl(ctx, '放假');
  if (/放假|排休/.test(fx) && !S.queue.some(it => it.kind === 'rest' && !qRestLater(it))) { S.queue.unshift({ id:Date.now(), kind:'rest', n:'休息', days:1, by:'you', urg:1 }); S.qKey = S.queue.map(x => x.id).join(','); }
  if (/延一次/.test(fx) && ctx && ctx.pid != null) { const p = (S.prom || []).find(x => x.d === ctx.pid && !x.st); if (p) { p.until += 2; p.ext = 1; } return; }   // v19.15：約定延一次
  if (/陪他去/.test(fx)) { (h.talked = h.talked || {}).with = S.day;   // v21.26
    if (!(h.date && h.date.day === dk()) && hourOf() < 22) { h.date = { day:dk(), k:'walk', src:'b', had:'walk' in h.talked, prev:h.talked.walk, free:1 }; toast('約好了，今晚一起去走走'); }
    if (h.date && h.date.day === dk()) { bigEndFl(ctx, '陪他'); bigEndFl(ctx, '約成'); } }   // v21.42（建議 148，開發者 12/11 選甲）：「今天陪你」算一次免費的散步，交情頁顯示「今晚去」、不佔散步的冷卻
  const lp = fx.match(/約定：([^，；]+)/); if (lp && !((ctx && ctx.flags) || []).includes('答應了')) { promiseAdd(DR && DR.offer || you || '', ctx, lp[1].trim()); bigEndFl(ctx, '答應了'); }   // §B4：真正想要的人生，記成「幫他○○」
  if (/承諾|約定本/.test(fx)) promiseAdd(you || '', ctx); }
// ---------- 大事排隊：他有空、你在、沒有別的事才開始 ----------
function bigQueue(no, ctx = {}){ if (offline || !BIGT[no]) return; S.bigQ = S.bigQ || []; S.bigSeen = S.bigSeen || {};
  if (typeof elderCheer === 'function') { const fl = ctx.flags || [], w = no === 6 ? (fl.includes('魔王') ? '打倒了魔王' : '第一次打倒強敵') : no === 8 ? `可以去${(ctx.v || {}).下一區 || '下一區'}了` : no === 10 && fl.includes('得獎') ? '在年度大賞得獎' : null; if (w) elderCheer(w); }   // v19.16：前代來祝賀
  if (no === 23 && (ctx.flags || []).includes('另一半')) S.bigQ = S.bigQ.filter(x => x.no !== 23);   // 另一半過世：排在朋友那段前面，不會被擠掉
  if (S.bigQ.some(x => x.no === no && !(DR && DR.qi === x))) return; if (!ctx.force && S.day - (S.bigSeen[no] ?? -99) < (ctx.cd || 12)) return;
  if (no === 6 && ctx.qw == null) ctx.qw = dk(); S.bigQ.push({ no, ctx, d:S.day }); }   // §I2-6晚：打倒精英怪的事記下是哪一週打倒的（ctx.qw；記在 ctx 裡，按「晚點再談」重新排也帶著），隔了幾週才談，開場先講是哪一次
// §I2-5b v23.09：現在開得出來的是第幾件（−1＝沒有）。家裡出事時只談 famBigOk 那幾件；他要不要去門口等、今晚能不能陪他，也都看這個，才不會站在門口等一件不會開的事
const BIG_GAP = 3, bigRest = () => { const T = S && S.bigT; return !!T && T[0] === dk() && hourOf() >= T[1] && hourOf() - T[1] < BIG_GAP; };   // 一件大事談完，隔 3 小時才談下一件；太晚了就隔天
const bigNext = h => { const Q = S && S.bigQ; return !Q || !Q.length || bigRest() ? -1 : famGrief(h) || g5EveDay(h) /* §中：打守門前夜那晚只留急的大事，其他隔天再談 */ ? Q.findIndex(x => famBigOk(x) && x.lw !== dk()) : Q.findIndex(x => x.lw !== dk()) /* lw＝你按「晚點再談」的那一週：下週再談，先談別件 */; }, bigAny = () => bigNext(H()) >= 0;
function bigTick(){ if (!S || !S.bigQ || !S.bigQ.length || DR || S.agOut || awBusy() /* 頒獎看完才開 */ || $('thea') /* §F3-洞：坑洞那整頁開著，大事等它收掉 */) return; const h = H();   // v19.9：你出門時大事等你回來
  S.bigQ = S.bigQ.filter(x => S.day - x.d <= 6 && !(x.no === 29 && (S.day - x.d > 1 || (S.lfeQ || []).some(y => y.k === 'jobup') || S.q && S.q.key === 'job')) /* §B1-回：放太久、又要轉職了，就不問「哪裡不一樣」 */ && !(x.no === 1 && !((h.bedDays || 0) > 0) && (['mission', 'hunt'].includes(h.act) || (h.hurtWk != null && dk() - h.hurtWk > 6))));   // v22.47（試跑 v22.46）：「受重傷回來」在他躺著時開不了；傷好直接回去上工了，就不再演（原本隔好幾週還「一跛一跛」、問要躺幾天）
  if (!S.bigQ.length || S.q || uiOpen() /* 開著紀錄、選單、任何一頁：關掉再開始 */ || sheetT || $('mission').classList.contains('on') || $('evp').classList.contains('on') || busyAway(h) || heroHidden(h) || ['dead', 'retired', 'left', 'dying'].includes(h.act)) return;
  const hr = hourOf(); if (hr < 8 || (hr > 21.5 && !(typeof bigLate === 'function' && bigLate())) || (typeof lzTwo === 'function' && lzTwo())) return;   // §I7-15 v23.07：陪完一起走回來的那晚 22:30 前也可以談   // v21.51：正陪著他就等陪完
  // v20.41（開發者「勇者明明不在事務所，卻跳出在事務所的大事件對話」）：一定要他人在村子裡才開；等他走到事務所門口，等超過一天就是他自己回事務所找你（人移到門口再開），不在村子（野外、據點、出遠門）就繼續等
  if (heroMap(h) !== 'vil' || V.inside || V.x == null || h.act === 'mission' || h.act === 'hunt') return;
  const atDoor = V.t === 0 && !V.st && Math.abs(V.x - VD.office) < 8; if (!atDoor) return;   // v20.69（開發者 12/7「勇者一進村子就跳出來，應該走進事務所才跳」）：拿掉「等超過一天就把他移到門口」，一定等他自己走到事務所
  const i = bigNext(h); if (i < 0) return; const x = S.bigQ[i];
  if (typeof apOn === 'function' && apOn()) { if (!apReady('big')) return; apBang(x.no, { go:() => { if (!S.bigQ.includes(x)) return; bigOp6(x); bigOpen(x.no, Object.assign({}, x.ctx, { flags:((x.ctx || {}).flags || []).slice(), v:Object.assign({}, (x.ctx || {}).v) })); if (DR) DR.qi = x; else S.bigQ = S.bigQ.filter(y => y !== x); } }); return; }   // §K3-1-4：先冒「！」，5 秒後自己開演
  S.bigQ.splice(i, 1); bigOp6(x); bigOpen(x.no, x.ctx); }
function bigOp6(x){
  if (x.no === 6 && x.ctx) { delete x.ctx.op1; if (x.ctx.qw != null && dk() > x.ctx.qw && x.ctx.v && x.ctx.v.地方 && !(x.ctx.flags || []).includes('魔王')) x.ctx.op1 = `（一進門就開口）${dk() - x.ctx.qw >= 2 ? '前陣子' : '上禮拜'}在${x.ctx.v.地方}打倒${x.ctx.v.精英怪}的事，我一直想找你講！`; }   // §I2-6晚（每次開場重算）（方絢 12/28「沒打倒卻跳打倒了」）：這件事等他走回事務所才談，可能隔了好幾週、中間又打輸別隻；隔週才談就先講清楚是哪一次
}
// ---------- 劇場畫面 ----------
let DR = null;
// v20.98（12/8 說法標籤第三層，開發者「依推薦」）：哪個個性吃哪一套說法——每種喜歡兩套、討厭一套；副個性算一半
// 說對：信任 +2、心情 +1，頭上換愛心；說錯：信任 −1、心情 −2，頭上換怒氣、他那句前面變「（臉一沉）」
const BIG_WARM = [22, 23, 27];   // v20.99：只用溫暖的大事（家裡出事、朋友出事、告別）：說錯不生氣，是受傷
const STYLE_LIKE = { brave:[['務實', '嚴格'], '關心'], careful:[['務實', '關心'], '開玩笑'], hot:[['一起感受', '開玩笑'], '務實'], calm:[['務實', '追問'], '一起感受'], curious:[['追問', '開玩笑'], '嚴格'], loyal:[['關心', '嚴格'], '追問'], proud:[['一起感受', '嚴格'], '開玩笑'], rash:[['務實', '開玩笑'], '追問'], timid:[['關心', '一起感受'], '嚴格'], cheery:[['開玩笑', '一起感受'], '嚴格'] };
function styleHit(h, a){ if (!h || !a) return 0; const f = (k, w) => { const L = STYLE_LIKE[k]; return !L ? 0 : L[0].includes(a) ? w : L[1] === a ? -w : 0; };
  return f(h.trait, 1) + (h.trait2 && h.trait2 !== h.trait ? f(h.trait2, .5) : 0); }
function bigOpen(no, ctx = {}){ const h = H(), E = no === 23 && (ctx.flags || []).includes('另一半') && BIGT[23] ? Object.assign({}, BIGT[23], { n:'家裡變安靜了' }) : no === 17 ? lifeE(h) : BIGT[no]; if (!E || DR) return; const ctx0 = { flags:(ctx.flags || []).slice(), v:Object.assign({}, ctx.v || {}) }; if (BIG_CTX[no]) BIG_CTX[no](h, ctx); S.bigSeen = S.bigSeen || {}; if (typeof statPop === 'function') statPop('big'); if (ctx.fin && ctx.fin.q && typeof statUnq === 'function') statUnq(ctx.fin.q);   /* v21.49：同一題不算兩次 */
  if (ctx.fin) ctx.pre = Math.min(ctx.pre || 0, E.rounds.length);   // v20.98：先演的輪數不能比寫好的多，不然演完就直接關掉、沒做決定
  S.bigSeen[no] = S.day; DR = { no, E, ctx, r:0, step:'open', paused:S.paused }; S.paused = true;
  DR.id = S.bigN = (S.bigN || 0) + 1; S.msgs.push({ k:'big', t:bigNm(no, E, ctx), id:DR.id, d:S.day, hr:Math.round(hourOf() * 6) / 6, loc:'事務所' });   // v19.36（定案草圖 07-03）：大事在紀錄裡收成一張卡
  let op = null; if (E.openBy && ctx.by && E.openBy[ctx.by]) op = E.openBy[ctx.by];
  if (!op && E.tone && chance(.4)) { const tg = hasT(h, 'brave') || hasT(h, 'hot') || hasT(h, 'proud') ? '熱血' : hasT(h, 'calm') || hasT(h, 'careful') ? '冷靜' : hasT(h, 'rash') ? '急躁' : hx(h, 'E') >= .65 ? '敏感' : null; if (tg && E.tone[tg]) op = E.tone[tg]; }
  if (!op && E.openF) { const fk = Object.keys(E.openF).find(k => (ctx.flags || []).includes(k)); if (fk || !E.open.length) op = pick(E.openF[fk || Object.keys(E.openF)[0]]); }   // v19.15
  let ops = null; if (!op && E.openP) { ops = Object.entries(E.openP).map(([k, L]) => { const x = !L.length ? null : /進門|想要|心情|想不想去|現在|態度/.test(k) ? bigFresh(L.flatMap(x => { const v = condScore(x.c, ctx); return v <= 0 ? [] : v >= 2 ? [x, x, x] : [x]; })) : pickBr(L, ctx); if (x) opFl(ctx, x.fx); /* 挑完一組就記一組，後面那組才知道前面說過什麼 */ return x; }).filter(x => x && x.t).map(x => x.t); if (ops.length) op = ops[0]; else ops = null; }   // v22.59：開場分幾句講（進門 → 多久 → 這段時間 → 想要），每組挑對得上的一句；進門、想要、心情、想不想去、現在這幾組從所有對得上的裡挑（有條件的機會大三倍），講事實的那幾組（多久、這段時間、怎麼傷的……）一定先講真的情況
  if (typeof sixOp === 'function' && !(E.openBy && ctx.by)) { const L = sixOp(no, ctx); if (L) { ops = L; op = L[0]; } }   // §K3-6 六種個性一整段的開場（six_talk.js）
  if (ctx.op1) { if (ops) ops[0] = ctx.op1; else ops = [ctx.op1]; }   // §A1-4 離線-6：補問的那次，進門那句換成「你不在的時候……」
  if (!op) op = E.open.length ? pick(E.open) : (E.openBy ? Object.values(E.openBy)[0] : '……');
  const d = document.createElement('div'); d.id = 'thea'; d.innerHTML = `<canvas id="thCv"></canvas><div class="thTop"><div class="thT"><small>事務所・大事</small><b>${esc(bigNm(no, E, ctx))}</b></div><button class="thb" id="thLater">${IC('時間', 2)}<small>晚點再談</small></button><button class="thb" id="thLog">${IC('近況', 2)}<small>紀錄</small></button></div><div class="thPan" id="thPan"><div class="thSub" id="thSub"></div><div class="thOpts" id="thOpts"></div></div>`; d.className = 'thv';
  $('app').appendChild(d); $('app').classList.add('drama');
  try { [['thLater', 'hour'], ['thLog', 'menu']].forEach(([id, nm]) => { const [u, w, h2] = tabPx(nm, '#3f2631'), el = $(id).firstElementChild; if (el && el.tagName !== 'SMALL') el.outerHTML = `<span class="tpx" style="width:${w * 3}px;height:${h2 * 3}px;background-image:url(${u})"></span>`; }); } catch (e) {}   // v19.39（定案草圖 01-01 大事）：沙漏、三條線
  thDraw(); if (ctx.fin) { $('thLater').onclick = () => { if (ctx.fin.page) { const f = ctx.fin.page; bigClose(); f(); } else { evShown = ctx.fin.q; bigClose(); } }; }   // v19.15：舊問答換成劇場時，晚點再談＝回到原本的回答列（活動直接打開那一頁）
  else $('thLater').onclick = () => { const done = (DR && DR.res) || ctx.once; S.bigQ = S.bigQ || []; if (!done) S.bigQ.push({ no, ctx:Object.assign({}, ctx, ctx0, { force:1 }), d:S.day + 1, lw:dk() }); bigClose(); say(ctx.riskId != null && !(ctx.flags || []).includes('換掉') ? '好……那我先照排的出發了' : done ? '好，那就先這樣' : '好，那我們晚點再說'); };   // v22.60（檢查員 12/17）：重新排隊用一開始的情況，不帶這次談到一半記下的結果；已經談出結果（約好、排休、叫他撐……）就不再排
  $('thLog').onclick = () => { $('app').classList.add('chatx'); S.clineSeen = S.msgs.length; renderFeed(); };
  // v21.00（開發者 12/8「大事件名稱要先從正中央浮現出來再淡出，接著再跳出對話」選甲）：正中央浮出標題卡 → 淡出 → 他才開口；左上角小卡等標題淡出後才出現。點一下可以跳過
  const op0 = bigFill((ops || [op])[0], ctx).replace(/^【.*?】/, ''); DR.way = baSeg(op0, 1).way; DR.op0 = op0;   /* §K3-1-1：第一句的（）寫他怎麼進門 */ const id0 = DR.id, nm = bigNm(no, E, ctx), talk = () => { if (!DR || DR.id !== id0) return; const seq = (ops || [op]).slice(), nx = () => { const t = seq.shift(); if (t == null) return thRound(); thSay(t === op0 ? t : bigFill(t, ctx), seq.length ? nx : thRound); }; seq[0] = op0; nx(); };
  // v23.21（方絢 12/23「可以，28 件都做」）：標題卡收掉 → 門開、他走進來 → 門關上 → 他才開口；走路時點一下＝直接到定位
  const id1 = DR.id, go = () => { if (!DR || DR.id !== id1 || DR.introDone) return; DR.introDone = 1; const it = $('thIntro'); if (it) it.remove(); d.classList.remove('intro'); d.classList.add('walk'); DR.en = 0; DR.wk = talk; }; DR.go = go;
  d.onclick = e => { if (!DR || e.target.closest('[data-o]') || e.target.closest('.thTop')) return; if (DR.wk) { if (!e.target.closest('.thIntro') && !e.target.closest('.scOv')) brHere(); return; } if (DR.ty && DR.ty.auto) return brTyped(); if (!e.target.closest('.thPan')) return; if (DR.ty) return brTyped(); const f = DR.tap; DR.tap = null; if (f) f(); };
  const it = document.createElement('div'); it.id = 'thIntro'; it.className = 'thIntro'; it.innerHTML = `<div class="thIc"><small>事務所・大事</small><b>${esc(nm)}</b></div>`; d.appendChild(it); d.classList.add('intro');
  it.onclick = () => { it.classList.add('out'); setTimeout(go, 250); };
  setTimeout(() => { if (it.isConnected) it.classList.add('out'); }, 2200); setTimeout(go, 2750); }
function thDraw(){ if (typeof brDraw === 'function') brDraw(DR && DR.introDone ? (DR.wk ? DR.en : 1e9) : -1); }   // v23.21：事務所和兩個人都畫在 bigroom.js（一直在動，這裡只是馬上補畫一格）
// 出事的時候，名字旁邊不寫「看起來很開心」「心情還不錯」（心情數字高也一樣）；數字本來就低的照舊寫
const BIG_MD = { 1:'傷口還在痛', 2:'臉色很白', 3:'看起來很累', 11:'有點悶悶的', 12:'有點悶悶的', 13:'有點擔心', 15:'心裡不好受', 16:'心裡不好受', 5:'有點捨不得', '8x':'有點怕怕的', 10:'有點失落', 17:'好像有點緊張', 24:'很不服氣', 27:'捨不得走', 28:'有點感傷' /* §K3-1-3：字要跟臉一樣；得獎 10w、想去的 8 照舊 */, 22:'很擔心', 23:'心裡不好受', 25:'心裡不好受' };
const bigMood = h => { if (DR && DR.emo === 'angry') return '好像不太高興'; if (DR && DR.emo === 'sad') return '有點難過'; if (DR && DR.emo === 'love' && BIG_MD[+DR.no]) return '心情好一點了';   /* 說到他心裡：臉是愛心，字也跟著 */ /* 剛說錯話：不寫「看起來很開心」 */ const t = moodNow(h), k = DR && (typeof brEv === 'function' ? brEv() : +DR.no), b = DR && BIG_MD[k === '11x' ? 11 : k]; return b && /很開心|還不錯/.test(t) ? b : t; };
// 他說一句：下方字幕（名字＋他現在怎樣），點一下換下一句
// §K3-1-1：（）裡的動作不寫成字，由他演出來（bigact.js 拆、bigroom.js 演）；整句只有動作時不出字幕，演完自己接下一句
function thSay(t, next, quiet){ const h = H(); t = t.replace(/^【.*?】/, '');   /* 台詞檔的分類標籤（【急躁】……）不顯示 */ const first = DR.op0 === t, sl = t.indexOf('~'); DR.slow = sl < 0 ? '' : t.slice(sl + 1).split('（')[0]; if (sl >= 0) t = t.replace('~', '');   /* §K3-6：台詞裡的「~」＝從這裡開始慢慢說、變難過（不顯示） */ const sg = baSeg(t, first); if (first) DR.op0 = null; let L = sg.list; const tx = L.map(x => x.say || '').join(''), mute = !/[^…。，\s]/.test(tx) && (first || L.some(x => x.a)); if (mute) L = L.filter(x => x.a);
  if (!first && DR.bs && DR.bs.pos === 'door' || !first && !DR.bsIn && !(DR.bs && DR.bs.pos) && DR.way && BA_WAY[DR.way.way].stop) { if (!L.some(x => x.a && BA[x.a].to)) L = [{ a:'back' }].concat(L); } if (!first) { DR.bsIn = 1; if (DR.bs) DR.bs.down = DR.bs.wet = DR.bs.hid = 0; if (DR.meDo) { DR.meDo = 0; if (/杯/.test(t)) DR.meTea = 1; L = [{ a:'meAct' }].concat(L); } }   /* 低著頭、眼角的淚只留到這句說完 */ else if (window.brPrize && brPrize()) { const i = L.findIndex(x => x.it === 'trophy'); if (i < 0 && !/藏|猜/.test(t)) L = [{ a:'put', it:'trophy' }].concat(L); }   /* 得獎：抱進來先交給你放桌上；他要拿著講的那幾句就先不放 */   // 剛剛站在門口說話：先走到地毯上再說下一句
  if (!quiet && !mute) addMsg('hero', tx.trim());   // v21.28：quiet＝這句已經在紀錄裡了（回答後他說的那句），不要再記一次
  $('thOpts').innerHTML = ''; $('thOpts').classList.remove('thHold'); DR.tap = null; DR.au = 0; const opt = thHasOpt(next); DR.stay = next === bigClose && !DR.had;   /* §K3-1-4：整段都沒有選項的，最後一句停著等你點 */ $('thSub').innerHTML = mute ? '<div class="thN"></div><div class="thTap"></div>' : `<div class="thN"><b>${esc(h.name)}</b><small>${esc(trustTxt(h).replace(h.name, '').replace(/^覺得/, ''))}・${+(DR && DR.no) === 14 ? '有件事想跟你說' /* §H1-14 89-28：別家來挖角，不寫「看起來很開心」 */ : esc(bigMood(h))}</small></div><div class="thL"></div><div class="thTap"></div>`;
  if (!mute && !opt) $('thSub').querySelector('.thTap').textContent = apTap(DR.stay);
  const go = () => { DR.emo = null; thDraw(); next(); }; $('thPan').style.visibility = mute && !opt ? 'hidden' : '';
  brWrite($('thSub').querySelector('.thL'), L, mute && !opt ? go : null);
  // v23.21：後面接著就是選項時，選項先排好位置藏著，他的話寫完才一行一行浮出來（不用再點一下）；其他的照舊點一下繼續
  if (opt) { $('thOpts').classList.add('thHold'); next(); brFit(); } else { brFit(); if (!mute) DR.tap = go; } }
const thHasOpt = f => { const F = DR.ctx.fin; if (f !== thRound) return !!f.opt; if (F && DR.r >= (DR.ctx.pre || 0)) return !!(F.q && DR.said && S.q === F.q); return !(+DR.no === 13 && (DR.ctx.flags || []).includes('換掉')) && !!DR.E.rounds[DR.r]; };
const meTx = t => String(t).replace(/^（([^）]*)）$/, '$1');   // 選項寫的是你的動作時，不帶括號
function thRound(){ if (DR.ctx.fin && DR.r >= (DR.ctx.pre || 0)) return thFin(); if (+DR.no === 13 && (DR.ctx.flags || []).includes('換掉')) return thEnd();   // v22.60：決定不去了，就不再講出發的事
  const R = DR.E.rounds[DR.r]; if (!R) return thEnd();
  DR.tap = null; $('thSub').querySelector('.thTap') && ($('thSub').querySelector('.thTap').textContent = '');
  DR.had = 1; let k1 = 0; $('thOpts').innerHTML = R.you.map((y, i) => !optOk(y.t, DR.ctx) || y.c && !flOk(y.c, DR.ctx) ? '' : `<button class="thO" data-o="${i}" data-k="${k1++}">${brIcon(y.a)}<div>${y.a ? `<small>${esc(y.a)}</small>` : ''}<span>${esc(meTx(optTx(bigFill(bigAlt(y.t, DR.r + ':' + i), DR.ctx))[0]))}</span></div></button>`).join('') + `<button class="thO2" data-o="-1">不說話</button>`;   // v19.39（定案草圖 01-01 大事）：每個選項上面一行小字寫是哪種說法，第一個金色
  $('thOpts').querySelectorAll('[data-o]').forEach(b => b.onclick = () => { if (brEarly()) return; const i = +b.dataset.o; $('thOpts').innerHTML = '';
    if (i < 0) { DR.emo = null; addMsg('me', '（不說話）'); if (+DR.no !== 29) adj('mood', -1); DR.r++; bigRx(DR.ctx, '不高興', '安靜'); return thSay(R.mute ? bigFill(pick(R.mute), DR.ctx) : pick(['（等了一下）……好吧。', '（看著你）……你不說話喔。', '……嗯。']), thRound); }
    const you = bigFill(bigAlt(R.you[i].t, DR.r + ':' + i), DR.ctx), yo = optTx(you); if (/^（/.test(yo[0])) { DR.meDo = 1; DR.meTea = /茶/.test(yo[0]) ? 1 : 0; yo[0] = meTx(yo[0]); }   /* 你選的是動作：你也真的坐過去、放一杯茶 */ addMsg('me', yo[0]); if (+DR.no === 17 && !DR.r) DR.offer = yo[0];   /* 約定小卡寫你第一次答應的那句 */ if (yo[1] && yo[1] !== '比條件' /* 寫給程式看的 */) toast(yo[1]);
    const r0 = DR.r, br = sixHim(DR.no, r0, i, pickBr(R.him[i] || R.him[R.him.length - 1], DR.ctx), DR.ctx); DR.r++;
    let sh = +DR.no === 29 /* 不加不扣 */ || /^(不高興\d|安靜)/.test(R.you[i].c || '') /* 接他那句話：不會再生氣 */ ? 0 : styleHit(H(), R.you[i].a); bigRx(DR.ctx, ...(sh < 0 ? ['不高興', '不高興' + (i + 1)] : ['高興'])); const warm = BIG_WARM.includes(+DR.no), no = BIG_NO[DR.no + ':' + (DR.r - 1) + ':' + i], st = BIG_SET[DR.no + ':' + (DR.r - 1) + ':' + i]; if (st) bigEndFl(DR.ctx, st); if (+DR.no === 11 && DR.r === 1 && i === 2) sorryFace(H());   /* §B5-3-1：當面道過歉了；§I2-7-1：也算一次 */
    if (no) { adj('trust', -2); if (no === 'month' && !(S.prom || []).some(p => !p.st && p.k === 'company')) { promiseAdd('下個月陪你', DR.ctx); const p = S.prom[S.prom.length - 1]; p.until = S.day + 2; } if (no === 'month') { bigEndFl(DR.ctx, '下個月'); bigEndFl(DR.ctx, '約成'); } }   // v21.28（開發者 12/11 第 74 項）：拒絕、往後推只扣一點信任，愛心照原本的算；說了「下個月」就記進約定本
    DR.emo = sh > 0 ? 'love' : sh < 0 ? (warm ? 'sad' : 'angry') : null;   // v20.98：說法對不對他的胃口（v21.28：這行在 v21.26 被註解蓋掉，救回來）
    if (sh > 0) { adj('trust', 2 * sh); adj('mood', sh); } else if (sh < 0) { adj('trust', sh); adj('mood', 2 * sh); }
    const bad = sh < 0 && sixBad(DR.no, r0, i, DR.ctx) || sh < 0 && R.bad && R.bad[i] && bigAlt((DR.ctx.flags || []).includes('另一半') ? R.bad[i].split('｜').filter(t => !MATE_NO.test(t)).join('｜') : R.bad[i]);   // v20.99（12/8 開發者選乙）：說錯時他改說另外寫好的那句（不再是好話前面加「臉一沉」）；溫暖的大事是受傷、退縮，頭上換難過
    thDraw(); if (bad) return thSay(bigFill(bad, DR.ctx), thRound);
    if (!br || !br.t) return thRound();
    bigFx(br.fx, DR.ctx, yo[0]); if (+DR.no === 15 && DR.ctx.fin && DR.ctx.fin.q && (DR.ctx.flags || []).includes('說出來')) DR.ctx.fin.q.text = '……好，都說完了。你怎麼看？';   /* 已經說出來了，最後（和晚點再談的問題框）不再從頭說一次 */ let t = bigFill(br.t, DR.ctx); if (sh < 0 && !warm) t = '（臉一沉）' + t.replace(/^（.*?）/, '');
    thSay(t, thRound); }); }
function thEnd(){ const E = DR.E, fl = DR.ctx.flags || [], endOk = c => flOk(c, DR.ctx);   // v22.60：收尾的「沒X」＝這段沒有記到 X（沒排休、沒約成）
  const ok = E.end.filter(e => !e.c || endOk(e.c) || /很高/.test(e.c) && fl.includes(e.c));
  const e = ok.length ? bigFresh(ok.filter(x => !x.c).length && chance(.6) ? ok.filter(x => !x.c) : ok) : null;
  const e6 = sixEnd(DR.no, DR.ctx); if (e6) return thSay(bigFill(e6, DR.ctx), bigClose);
  if (e && e.t) thSay(bigFill(e.t, DR.ctx), bigClose); else bigClose(); }
// v19.15：劇場最後一步——原本的選項（舊問答的 opts）或打開活動那一頁；選了照原本的規則算
function thFin(){ const F = DR.ctx.fin, h = H();
  if (F.page) { const last = !DR.said && (DR.E.last || []).find(x => !x.c || flOk(x.c, DR.ctx)); if (last) { DR.said = 1; return thSay(bigFill(last.t, DR.ctx), thFin); }   /* 告別：打開那一頁之前，他說最後一句 */ const f = F.page; bigClose(); f(); return; }
  const q = F.q; if (S.q !== q) return bigClose();
  const go = () => { const hs = typeof HINT !== 'undefined' && HINT[q.key] ? HINT[q.key](q.data || {}, h) : null, lv = h.trust >= 70 ? 2 : h.trust >= 40 ? 1 : 0;
    DR.had = 1; DR.tap = null; const tp = $('thSub').querySelector('.thTap'); if (tp) tp.textContent = '';
    if (q.key === 'scandal' && typeof scCluesHTML === 'function' && q.data && q.data.si != null && !$('thea').querySelector('.scCw')) { const c = document.createElement('div'); c.className = 'scCw'; c.innerHTML = scCluesHTML(q.data, h); $('thea').appendChild(c); }   // v20.54：你打聽到的
    $('thOpts').innerHTML = (typeof jcRow === 'function' ? jcRow(q) : '') + q.opts.map((o, i) => `<button class="pb thO${optPoor(o, q, i) ? ' qpoor' : ''}" data-o="${i}"><div><span>${esc(optTx(o)[0])}</span>${optPoor(o, q, i) ? '<small class="cr" style="display:block">錢不夠</small>' : ''}${hs && lv && hs[lv - 1][i] ? `<small class="${lv === 2 ? 'cg' : 'co'}" style="display:block">${esc(hs[lv - 1][i].replace(/他/g, pron(h)))}</small>` : ''}</div></button>`).join('');
    const pickO = o => { $('thOpts').innerHTML = ''; if (S.q !== q) return bigClose();
      const last = S.msgs[S.msgs.length - 1], nt = optTx(q.opts[o] || '')[1]; evShown = q; DR.emo = null; answer(o); save(); if (nt) toast(nt);
      const nw = S.msgs.slice(S.msgs.lastIndexOf(last) + 1).filter(m => m.k === 'hero' || m.k === 'sys').pop();
      if (nw && nw.t) thSay(nw.t, bigClose, 1); else bigClose(); };
    $('thOpts').querySelectorAll('[data-o]').forEach(b => b.onclick = () => { if (brEarly()) return; if (optPoor(q.opts[+b.dataset.o], q, +b.dataset.o)) { toast('錢不夠'); return; }   /* v21.94：錢不夠先擋下，不然選項清掉、答案又沒送出，畫面卡住 */
      if (typeof jcTap === 'function' && jcTap(q, +b.dataset.o, pickO)) return;   /* §B1-卡-問：「看看兩條路」開轉職卡，選項留著（卡關掉沒選還能再按）；選好了才走原本的收尾 */ pickO(+b.dataset.o); });
    if (typeof jcRow === 'function') jcRowBind($('thOpts'), q); }; go.opt = 1;
  const t = (DR.ctx && DR.ctx.ask1) || q.text.replace(/^（|）$/g, ''); if (t && !DR.said) {   /* v22.60（檢查員）：開場已經講過原因的，做決定前只問短的一句 */ DR.said = 1; thSay(t, go); } else go(); }
// 舊問答 → 劇場：key 對到哪一種大事、先演幾輪台詞
const TALK_OF = { cut:[4, 2], retire:[5, 2], job:[7, 2], reveal:[15, 2], love:[20, 2], propose:[21, 2], family:[22, 2], scandal:[25, 2] };   // v20.98（12/8 開發者「依建議」大事至少三來回）：先聊兩輪再做決定
function bigAsk(q, on1){ const m = TALK_OF[q.key]; if (!m || DR || offline || S.agOut || !BIGT[m[0]]) return false; if (!on1 && typeof apMine === 'function' && apMine(q)) return apAsk(q);   // §K3-1-4：先冒「！」（回 2＝還沒開演）；on1＝「！」點了或時間到
  if (q.key === 'scandal' && typeof scEvent === 'function' && q.data && q.data.si != null) { const h = H(); BIGT.sc = scEvent(q.data, h); bigOpen('sc', { fin:{ q }, pre:2, v:{}, flags:[] }); if (!DR) return false;   // v20.54：醜聞先看報紙，他的話照這則醜聞講
    DR.said = 1; const nw = document.createElement('div'); nw.className = 'scOv'; nw.innerHTML = scNewsHTML(q.data, h) + '<div class="scTap">點一下聽他怎麼說 ▾</div>'; nw.onclick = () => nw.remove(); $('thea').appendChild(nw); DR.go();   /* 報紙開著就把標題卡收掉，看完報紙他才走進來（bigroom.js brLoop 會等） */ return true; }
  const nn = id => ((S.npcs || []).find(n => n.id === id) || {}).name, d = q.data || {}, v = {};
  if (d.id && nn(d.id)) v.人 = nn(d.id);
  if (q.key === 'cut' && typeof cutOf === 'function') { v.抽成 = cutOf('board') + '%'; if (d.want != null) v.想要 = cutOf('board', d.want) + '%'; }   // v22.60：談判講真的抽成
  if (q.key === 'reveal') { if (q.text0) q.text = q.text0; else q.text0 = q.text;   /* 從頭再演一次時，最後那句也要回到原本的 */ const h = H(), GW = { seiko:'到處玩，錢花在想花的地方', etf:'存錢買一間自己的房子', slash:'自由自在，不被誰綁住', cert:'拿到王國騎士團的認證', health:'平安存夠錢，回鄉下種田', filial:famTxt(famFar(h) ? '讓老家的爸媽過好日子' : '讓爸媽過好日子'), shop:'開一間自己的店' }; v.真正的目標 = GW[h.goal] || '過自己的日子'; v.說出口的目標 = GW[h.said] || '當最強的勇者'; }   // v20.98：說謊被拆穿多演兩輪，台詞要填他真正想要的
  const fl = q.key === 'reveal' ? ['你找他'] : [];
  if (q.key === 'retire') { const h = H(), m1 = (q.text || '').match(/^老闆……(.+?)。我想退休/); if (/退休金/.test(q.text || '')) fl.push('存夠錢'); else if (m1) { v.原因 = m1[1]; fl.push('有原因'); } }   // v22.60：退休照他真的原因講
  if (q.key === 'job') { const h = H(), m1 = (q.text || '').match(/再轉職成「(.+?)」/); if (m1) { v.新職業 = m1[1]; fl.push('再轉職'); } else { v.等級 = String(h.lv); fl.push('第一次轉職'); } }   // v22.60：轉職照第幾次講
  const ASK1 = { retire:'我想退休了，可以嗎？', job:fl.includes('再轉職') ? '我可以去神殿轉職嗎？' : '你覺得我該走哪條路？', love:'你覺得我該告白嗎？', propose:'可以借我 500 金買戒指嗎？', family:'我想回家幾天。你覺得呢？' };
  bigOpen(m[0], { fin:{ q }, pre:m[1], v, flags:fl, ask1:ASK1[q.key] }); if (DR && q.key === 'family') q.told = 1;   /* 信上寫什麼他已經當面說了，答完不再補一次「我媽病得很重」 */ return !!DR; }
// 活動前先演一段（武鬥大會報名、挖角、告別），演完打開那一頁
function bigPre(no, ctx, page, pre = 2, chk){ if (DR || offline || S.agOut || !BIGT[no]) { page(); return; } const go = () => { const c = chk ? chk() : 0; /* 真的要開演了，再看一次：'no'＝過期了不演，'page'＝不演走進來，直接開那一頁 */ if (c === 'no') return; if (c === 'page') return page(); bigOpen(no, Object.assign({}, ctx, { fin:{ page }, pre })); if (!DR) page(); }; if (typeof apOn === 'function' && apOn()) apPre(no, go, chk); else go(); }   // §K3-1-4：先冒「！」
function bigClose(){ bigQOut(); const d = $('thea'); if (d) d.remove(); $('app').classList.remove('drama'); const af = DR && DR.after, rk = DR && +DR.no === 13 && DR.ctx && DR.ctx.riskId != null ? DR.ctx : null; if (DR) { S.paused = DR.paused; S.bigT = [dk(), hourOf()]; } DR = null; renderAll(); if (af) af(); if (rk && typeof riskDone === 'function') riskDone(rk); }
// ---------- 約定本（I8）：答應他的事、剩多久、做到沒 ----------
function promiseAdd(t, ctx, life){ if (life) { const h = H(); (S.prom = S.prom || []).push({ t:life.slice(0, 40), k:'other', life:lifeK(h), d:S.day, until:S.day + 12, st:3, uid:h.uid || h.name, src:DR ? bigNm(DR.no, DR.E, DR.ctx) : '', say:t.slice(0, 40) }); ev('good', '約定', `你答應${h.name}：「${life}」`); return; }   // §B4：一輩子的事，直接放在「一直記著」，沒有期限、不會食言
  const h = H(), wish = DR && +DR.no === 18 && h.wish, k = wish ? 'wish' : /放假|休息|休假|躺/.test(t) ? 'rest' : /陪|喝|吃|一起/.test(t) ? 'company' : 'other';
  (S.prom = S.prom || []).push({ t:t.replace(/（.*?）/g, '').slice(0, 40), k, d:S.day, until:k === 'wish' ? h.wish.until : S.day + (k === 'other' ? 12 : 3), wn:wish ? h.wish.n : undefined, st:0, uid:h.uid || h.name, src:DR && BIGT[DR.no] ? bigNm(DR.no, DR.E, DR.ctx) : '', say:t.slice(0, 40) });   // v19.97：多記在哪件大事答應的（src）、你說的原話（say）
  ev('good', '約定', `你答應${h.name}：「${t.slice(0, 24)}」`); }
function promiseTick(){ const h = H(); if (!S.prom) return;
  S.prom.forEach(p => { if (p.life && p.st === 3) { if (p.life === 'etf' && h.house) { p.st = 1; p.until = S.day; ev('good', '約定', `你答應${h.name}的事做到了：「${p.t}」`); } else if (p.life.replace('etf2', 'etf') !== h.goal) p.out = 1; }   /* 房子買到了＝做到；想要的人生變了＝收掉，都不加不扣 */ if (p.st) return;
    if (p.k === 'wish') { if (p.done) p.st = 1; else if (!p.fail && h.wish && h.wish.n === p.wn) { if (p.until - S.day === 1 && !offline && !p.told) { p.told = 1; say(pickS([`老闆，你答應過的……「${(p.wn || '').replace(/^想/, '')}」，我還記得喔`, `「${(p.wn || '').replace(/^想/, '')}」那件事，你說過會幫我的`])); } return; } else if (!p.fail) { p.st = 3; return; } }   // v21.28：心願的約定跟著心願走
    if (p.k === 'rest' && ['rest', 'bed', 'home'].includes(h.act)) p.st = 1;
    if (p.k === 'company' && Object.values(h.talked || {}).some(d => d >= p.d && d <= S.day) && ['drink', 'meal', 'train', 'heart', 'with'].some(k => (h.talked || {})[k] >= p.d)) p.st = 1;
    if (p.st === 1) { adj('trust', 4); remember('promiseKept', { t:p.t }); ev('good', '約定', `你做到了答應${h.name}的事：「${p.t.slice(0, 20)}」`); return; }
    if (S.day > p.until || p.fail) { if (p.k === 'other') { p.st = 3; return; } p.st = 2; const tr0 = H().trust; adj('trust', -6); adj('mood', -5); whyAdd('prom', 11); sorryMark(H(), (tr0 - H().trust) / 2, 1);   /* §B5-3-1：可以道歉 */ remember('promiseBroken', { t:p.t }); ev('bad', '約定', `答應${h.name}的事沒做到：「${p.t.slice(0, 20)}」`); bigQueue(11, { force:1, flags:['過期了', '食言'].concat((S.prom || []).filter(x => x.st === 2).length >= 2 ? ['常食言'] : []), v:{ 約定:'「' + p.t.slice(0, 20) + '」', 多久:zhLong(S.day - p.d), 你說的話:(p.say || p.t).replace(/[。！？]+$/, '') } }); }
    else if (p.until - S.day === 1 && !offline) bigQueue(11, { force:1, pid:p.d, flags:['快到期', p.ext ? '已經延過一次' : '第一次延'].concat((S.prom || []).filter(x => x.st === 2).length >= 2 ? ['常食言'] : []), v:{ 約定:'「' + p.t.slice(0, 20) + '」', 天:'一', 多久:zhLong(S.day - p.d), 你說的話:(p.say || p.t).replace(/[。！？]+$/, '') } }); });   // v19.15：改成劇場
  S.prom = S.prom.filter(p => !p.out && (!p.st || p.life && p.st === 3 || S.day - p.until < 24)); }
// v19.97 約定本照定案草圖 03-05 甲：上面還在進行的（快到期的排前面），下面以前的（勾＝做到、叉＝沒做到）蓋章；點一條跳小卡
function promPop(i){ const h = H(), p = (S.prom || [])[i]; if (!p) return; const left = p.until - S.day, live = !p.st || p.st === 3;
  const due = p.st === 1 ? '做到了' : p.st === 2 ? '沒做到' : p.st === 3 ? '一直記著' : `${left <= 0 ? '這個月到期' : `剩 ${left} 個月`}（${ym(p.until)}前）`;
  const feel = p.st === 1 ? `${h.name}一直記得` : p.st === 2 ? `${h.name}有點失望` : p.life ? `${h.name}一直記得` : left <= 1 ? `${h.name}最近提了一次` : `${h.name}很期待`;
  openPop(npW(npCd(npRw([['答應時', esc([ym(p.d), bigOld(p.src)].filter(Boolean).join('・'))], ['你說的', `<b>「${esc(p.say || p.t)}」</b>`], ['期限', esc(due)], [esc(h.name), esc(feel)]]))   /* §K總-16 */
    + npNt(p.life ? '這是他一輩子想做的事，沒有期限' : `做到了${esc(h.name)}會記很久；沒做到比一開始拒絕更傷`, live && !p.st ? `「這次沒辦法，下次一定」可以延一次（還能用 ${p.ext ? 0 : 1} 次）` : '')
    + (live && !p.life ? `<div class="npbt"><button class="go" id="pmGo">去安排</button><button id="pmExt" ${p.st || p.ext ? 'disabled' : ''}>這次沒辦法…</button></div>` : '')), `約定：${p.t}`, '約定');
  { const ok = $('popOk'); if (live && !p.life && ok) ok.remove(); }
  const g = $('pmGo'); if (g) g.onclick = () => { closeMission(); if (p.k === 'company') { closeSheet(); if (typeof openCmd === 'function') openCmd(); toast(`選「陪${h.name}去…」，或從「互動」約${pron(h)}出去`); } else { closeSheet(); openSheet('quest', 'sch'); } };
  const x = $('pmExt'); if (x) x.onclick = () => { if (p.st || p.ext) return; p.until += 2; p.ext = 1; adj('mood', -2); say(pickS(['……好吧，下次一定喔', '沒關係啦，你很忙嘛', '那說好了，下次不能再延'])); promPop(i); renderAll(); }; }
