// §惡-3 §惡-7 §I4-3　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · crook.js：「歪掉的徽章」（走歪但不犯罪，14 段）、吵架睡沙發、受傷硬撐（方絢 12/24 看過事件順序表「照做，三項一起放進來」「照這份做」）
//   場景 crookroom.js、整頁怎麼播 crookplay.js、話 crook_lines.js；修橋的小橋和他搬石頭畫在 map.js vilExtras
//   h.ck＝{ s:看完第幾段（1～9，8 之後 r＝慢慢變好看了幾小段）, wt:看完上一段過了幾週, c:原因, ch:{ 段:選了第幾個 }, ban:停權還剩幾週, ban0:本來幾週, br:橋補到幾成, m:同伴, end:'ok'｜'A'｜'B', pin:徽章怎麼戴 0 正 1 歪 }
//   週數只算你在的時候過的（ckWeek），離線不往前、不會錯過；停權和修橋也停著
'use strict';
const CKB = {};
(() => {
const WAIT4 = 4, NEED = 8, FIRST = 8;   // 段跟段至少隔幾週、原因要連續幾週沒解決、最早第幾個月（S.day 從 0 算，8＝第 9 個月）
const C4 = { debt:'缺錢', family:'家裡', betray:'不在乎', burn:'太累' };
const ckOf = h => (h && h.ck) || null, on = h => { const k = ckOf(h); return !!k && k.s >= 1 && !k.end; };
CKB.on = on; CKB.S = ckOf;
CKB.cause = h => h.wallet < 40 ? (h.goal === 'filial' ? 'family' : 'debt') : h.trust < 30 ? 'betray' : (h.burn || 0) > 75 ? 'burn' : null;
CKB.clear = (h, c) => ({ debt:h.wallet >= 150, family:h.wallet >= 150, betray:h.trust >= 50, burn:(h.burn || 0) < 40 })[c] ?? true;
CKB.ban = h => { const k = ckOf(h); return !!k && !k.end && (k.ban || 0) > 0; };   // 停權中：不能接委託
CKB.work = h => { const k = ckOf(h); return !!k && !k.end && (k.s === 6 || k.s === 7 || k.s === 4 && k.fix) && (k.br || 0) < 1; };   // 每天早上去修橋
CKB.pin = h => { const k = ckOf(h); if (!k) return 0; if (k.end === 'ok') return k.pin ? 'tilt' : 'straight'; if (k.end) return 'straight'; return k.s >= 1 && k.s <= 5 ? 'dull' : 0; };
CKB.oma = () => (S.npcs || []).find(n => n.alive && !n.gone && !n.far && n.role === 'villager' && n.sex === 'f' && (n.age || 0) >= 60) || null;
CKB.mate = () => { const h = H(), k = ckOf(h); const n = k && k.m != null && npc(k.m); return n && n.alive && !n.gone ? n : null; };   // 過世、搬走的還留在名單裡，不算在
CKB.won = n => { const h = H(); if (h && n && n.alive && n.role !== 'reporter' && n.role !== 'guild' /* 記者、櫃台在故事裡有自己的角色 */) h.ckWin = { id:n.id, w:dk() }; };   // 跟同伴打贏了（sim.js compAfter）
const mateN = () => { const n = CKB.mate(); return n ? n.name : '同伴'; };
const voc = h => ({ timid:'timid', cheery:'sunny' })[h.trait] || voiceOf(h);
const LAST = {};
const L = g => { const h = H(), v = CKL_V[g], a = v && (v[voc(h)] || v.none) || CKL[g] || ['……'], b = CKB.mate() ? a : a.filter(x => !x.includes('{同伴}')) /* 同伴過世、搬走了：不說提到他的那句 */, a1 = b.length ? b : a, t = a1.filter(x => x !== LAST[g]); LAST[g] = pick(t.length ? t : a1); return wpTx(g, LAST[g].replace(/\{同伴\}/g, mateN())); };
// 他說自己的武器：弓手說弓、法師說法杖、盜賊說短刀
const WPN = { archer:['弓', '射箭'], mage:['法杖', '揮法杖'], thief:['短刀', '揮短刀'] }, wpTx = (g, t) => { const w = WPN[H().cls]; return w && /^(1線索|3大話|傷_)/.test(g) ? t.replace(/揮劍/g, w[1]).replace(/揮不動劍/g, w[0] === '弓' ? '拉不動弓' : '揮不動' + w[0]).replace(/劍/g, w[0]) : t; };
const cz = h => C4[ckOf(h).c] || '太累';

// ================= 每一段演什麼 =================
const me = (s, c, g, o) => Object.assign({ s, c, who:H().name, t:L(g) }, o), np = (s, c, who, g, o) => Object.assign({ s, c, who, t:L(g) }, o), nar = (s, c, t, o) => Object.assign({ s, c, t }, o);
const opt = (ic, t) => [ic, t];
const step = (h, s) => { const k = h.ck; k.s = s; k.wt = 0; };
const omaAff = v => { const n = CKB.oma(); if (n) n.aff = clamp(n.aff + v, 0, 100); }, mateAff = v => { const n = CKB.mate(); if (n) n.aff = clamp(n.aff + v, 0, 100); };
// 演完接回村子：故事裡他回去睡了、你們一起進門了，地圖上他今晚就待在屋裡，不再走出來（h.ckIn＝[哪一週, 在哪]）；故事寫「晚上」的，時間至少到那個鐘頭（只往後，不倒退）
// 今晚已經有別的事（跟你約好、陪他去、上夜班、要出遠門）：不留他在屋裡，那件事優先
const ckBusy = h => !!(h.date && h.date.day === dk()) || lzTwo() || typeof g5Nite === 'function' && g5Nite(h) || typeof TRIP !== 'undefined' && !!TRIP;
const stayIn = (h, w, hr) => { if (offline || !S || h !== H() || heroMap(h) !== 'vil' || ckBusy(h)) return; if (hr) { const t = (hr - 6) / 24 * DAY_SEC; if (S.t < t) S.t = t; } if (hourOf() < 16) return; if (typeof cnTourBq === 'function') cnTourBq(); h.lzWant = { day:dk(), k:'sleep' }; if (typeof bqLzSwap === 'function') bqLzSwap({ key:'daily' }); h.ckIn = [dk(), w]; V.inside = w; V.x = VD[w]; V.t = VT[w] || 0; V.st = null; };
const inNow = h => h && h === H() && h.ckIn && h.ckIn[0] === dk() && hourOf() >= 16 && !offline && !ckBusy(h) && !heroHidden(h) ? h.ckIn[1] : ''; CKB.inNow = inNow; CKB.stayIn = stayIn;   /* 人生故事（lifeway.js）也用 */
{ const g0 = vilGoal; vilGoal = function(h){ const g = g0.apply(this, arguments), w = inNow(h); return w && !vCarry() && !(tourRound() >= 0) && h.act !== 'bed' && !(h.act === 'mission' && ['slot', 'work', 'nout'].includes(mPhase(h))) ? [w, 1] : g; }; }
const PG = {
  b1:h => ({ n:'徽章歪了', at:'傍晚・事務所', seq:[nar('b1', { m:'in' }, '他看著窗外，桌上的飯沒有動。', { min:900 }), me('b1', { m:'on' }, '1開場'), nar('b1k', {}, '他胸口的徽章歪了，還蒙上一層灰。')],
    ask:{ sc:'b1', c:{ m:'in' }, t:'他好像有事沒有說。', o:[opt('hand', '幫他把徽章別正'), opt('say', '問他怎麼了'), opt('bag', '把飯再熱一次')] },
    pick:i => { step(h, 1); h.ck.ch[1] = i; adj('trust', 2); logLife('有一天，他的徽章歪了'); const cl = me('b1', { m:i === 2 ? 'x' : 'by', e:'無言' }, '1線索_' + cz(h));
      return i === 0 ? [nar('b1', { m:'near' }, ''), nar('b1k', { fix:1 }, '你把徽章別正，順手擦了一下。', { min:1700 }), me('b1', { m:'by', e:'害羞' }, '1別正'), cl] : i === 1 ? [nar('b1', { m:'near' }, '你走到他旁邊，問他最近怎麼了。'), me('b1', { m:'by', e:'無言' }, '1問他'), cl] : [nar('b1', { m:'x', heat:1 }, '你把飯重新熱過，放回桌上。', { min:1200 }), me('b1', { m:'x', heat:1, e:'害羞' }, '1熱飯'), Object.assign({}, cl, { c:{ m:'x', heat:1, e:'無言' } })]; },
    end:() => ev('', '他有心事', `${h.name}說了一句：${({ 缺錢:'他最近好像很省', 家裡:'他把錢都寄回家了', 不在乎:'他覺得你沒在看他', 太累:'他好像很累' })[cz(h)]}`) }),
  ea:h => ({ n:'擦亮的徽章', at:'事務所', seq:[nar('ea', { m:'in' }, '你一進門，看到他在擦徽章。', { min:1200 }), me('ea', { m:'on' }, 'A擦徽章')], end:() => { h.ck.end = 'A'; adj('trust', 5); adj('mood', 10); logLife('把歪掉的徽章擦亮，自己別正了'); ev('good', '徽章亮了', `${h.name}的煩惱解決了，他自己把徽章別正了`); } }),
  b2:h => ({ n:'客人還在等', at:'傍晚・阿婆家門口', ats:{ b2n:'晚上・池塘邊' }, seq:[nar('b2', { ask:1 }, '阿婆坐在行李上。他答應早上來幫她搬家。', { min:1300 }), np('b2', {}, '阿婆', 'n阿婆_等')],
    ask:{ sc:'b2', c:{}, t:'天快黑了，他還是沒有來。', o:[opt('hand', '先幫阿婆搬'), opt('go', '先把他找回來'), opt('back', '陪阿婆等')] },
    pick:i => { step(h, 2); h.ck.ch[2] = i; omaAff(i === 1 ? -10 : -6); adj('trust', 1); logLife('答應幫阿婆搬家，卻沒有去'); const nt = i === 0 ? '你把行李一箱一箱搬到新家。' : i === 1 ? '你請阿婆再等一下，跑去找他。' : '你坐下來陪阿婆，一直等到天黑。';
      return [nar('b2', { ch:i }, nt, { min:i === 2 ? 3200 : 2200 }), nar('b2n', { m:'in' }, '晚上，你在池塘邊找到他。他的釣竿沒有線。', { min:1500 }), me('b2n', { m:'on' }, '2找到他'), me('b2n', { m:'on', e:'沮喪' }, ['2先幫阿婆搬', '2先找他', '2陪阿婆等'][i])]; },
    end:() => { ev('warn', '客人在等', `${h.name}沒有去幫阿婆搬家`); stayIn(h, 'home', 20); } }),
  b3:h => { h.ck.m = h.ckWin.id; const M = mateN(); return { n:'都是我一個人打的', at:'公會', ats:{ b3r:'回家路上' }, seq:[nar('b3', { st:0 }, '大家圍著他，問那一場怎麼打贏的。'), me('b3', { st:0 }, '3大話'), np('b3', { st:1 }, M, 'n同伴_走掉', { min:900 }), nar('b3', { st:1 }, `${M}的手上還包著繃帶。`)],
    ask:{ sc:'b3', c:{ st:2 }, t:`${M}往門口走了。`, o:[opt('say', `跟大家說${M}也有打`), opt('go', `去追${M}`), opt('back', '回家路上再問他')] },
    pick:i => { step(h, 3); h.ck.ch[3] = i; const n = CKB.mate(); mateAff([-6, -5, -10][i]); if (n) n.compCd = Math.max(n.compCd || 0, S.day + 3); adj('trust', 1); logLife(`把${M}的功勞說成自己的`);
      return [...(i === 0 ? [nar('b3', { st:2, ch:0 }, `你走過去跟大家說，${M}也有打。`, { min:900 }), me('b3', { st:2, ch:0, e:'緊張' }, '3當場說')] : i === 1 ? [nar('b3', { st:2, ch:1 }, `你追出去，陪${M}走到門口。`, { min:3800 }), me('b3', { st:2, ch:1, rt0:1, e:'沮喪' }, '3去追')] : [nar('b3r', {}, '回家的路上，你問他為什麼那樣說。', { min:1500 }), me('b3r', { e:'沮喪' }, '3路上問')]), nar('b3k', {}, '隔天，公告上還是只有他一個人的名字。')]; },
    end:() => ev('warn', '一個人的名字', `${M}這陣子不想跟${h.name}一起出門`) }; },
  b4:h => ({ n:'阿柯跑進來', at:'早上・事務所', ats:{ b4a:'阿婆家門口' }, seq:[nar('b4', { m:'in' }, '', { min:1500, sfx:'door_slam' }), np('b4', { m:'on' }, '阿柯', 'n阿柯_衝進來')],
    ask:{ sc:'b4', c:{ m:'on' }, t:'他站在旁邊，都聽到了。', o:[opt('say', '請阿柯先不要登'), opt('go', '自己去跟公會說'), opt('hand', '叫他一起去道歉')] },
    pick:i => { const ok = i === 2 && h.trust >= 45; step(h, 4); h.ck.ch[4] = i; if (ok) { h.ck.fix = 1; h.ck.br = 0; brBreak(); adj('trust', 4); omaAff(6); mateAff(6); const mt = CKB.mate(), no = mt ? 0 : 1; logLife(`去向阿婆${mt ? `和${mt.name}` : ''}道歉，幫忙修村口的橋`); return [me('b4', { turn:1, m:'on' }, '4願意去'), nar('b4a', { no }, '你陪他走到阿婆家門口。', { min:900 }), me('b4a', { bow:1, no }, 'B道歉'), ...(mt ? [me('b4a', { bow:1, to:1 }, 'B道歉同伴')] : []), np('b4a', { ok:1, no }, '阿柯', 'n阿柯_道歉後'), nar('b4a', { ok:1, no }, '接下來兩週，他早上都去修橋。')]; }
      adj('trust', i === 1 ? -1 : 0); return i === 2 ? [me('b4', { turn:1, m:'on' }, '4不願意'), nar('b4', { m:'on', go:1, pk:2 }, '他先走了。阿柯把報紙一張一張撿起來。', { min:3200 })] : i === 0 ? [nar('b4', { m:'on', pk:2 }, '阿柯想了很久，把報紙收起來了。', { min:3200 }), me('b4', { turn:1, m:'on', pk:1 }, '4先不登')] : [nar('b4', { m:'on' }, '你說你會自己去跟公會說清楚。'), me('b4', { turn:1, m:'on' }, '4跟公會說')]; } }),
  bfix:h => ({ n:'橋修好了', at:'村口的小橋', seq:[nar('bfix', {}, '你跟他一起站在修好的橋上。'), me('bfix', {}, 'B修完橋')], end:() => { h.ck.end = 'B'; S.ckBr = 1; adj('trust', 6); adj('mood', 12); omaAff(6); mateAff(8); logLife('跟大家一起修好了村口的橋'); ev('good', '橋修好了', `${h.name}把村口的橋修好了，大家也不生氣了`); } }),
  b5:h => ({ n:'只有一把傘', at:'回村路上', ats:{ b5d:'事務所門口' }, seq:[nar('b5w', { talk:1 }, '回村的路上下大雨。你還在說阿婆和報紙的事。', { min:900 }), me('b5w', { talk:1 }, '5先走'), nar('b5', { slow:1 }, '他拿著傘走了。只有這一把。', { min:3200 }), nar('b5d', {}, '你淋濕回到事務所。他的房門關著，門口放了一條乾毛巾。', { min:2200 })], end:() => { step(h, 5); logLife('拿走唯一的傘，先回去了'); ev('warn', '只有一把傘', `${h.name}拿走傘先回去了，在門口留了一條乾毛巾`); stayIn(h, 'home'); } }),
  b6:h => ({ n:'公會收走徽章', at:'公會櫃台', seq:[nar('b6h', {}, '公會知道了那些事，叫你們過去一趟。', { min:1300 }), np('b6h', { open:1 }, '小琪', 'n小琪_收徽章'), nar('b6', {}, '他把徽章放進木盒。', { min:2000 }), me('b6', { stay:1 }, '6放下徽章'), nar('b6', { shut:1 }, `公會停權${h.ck.ch[4] === 0 ? '三' : '兩'}個月。這段時間不能接委託。`, { min:2700 })],
    end:() => { step(h, 6); h.ck.ban = h.ck.ban0 = h.ck.ch[4] === 0 ? 12 : 8; h.ck.br = 0; banStart(h); logLife('公會收走徽章，停權'); ev('warn', '停權', `公會停權${h.ck.ban0 / 4}個月。${h.name}說早上要去修村口的橋`); } }),
  b7:h => ({ n:'他在修橋', at:'村口的小橋', seq:[nar('b7', { m:'in' }, '他每天早上都來搬石頭。', { min:2600 }), me('b7', { m:'on' }, '7看到你')], ask:{ sc:'b7', c:{ m:'on' }, t:'他停下來看你。', o:[opt('hand', '捲起袖子一起搬'), opt('bag', '把便當放在石頭上'), opt('back', '坐在旁邊不說話')] },
    pick:i => { step(h, 7); h.ck.ch[7] = i; adj('trust', 4); adj('stress', -6); return [nar('b7', { ch:i }, ['你也搬了一顆，跟在他後面。', '你把便當放在石頭上。', '你坐在旁邊，什麼都沒說。太陽慢慢往下走。'][i], { min:1800 }), me('b7', { ch:i, e:'開心', st:1 }, ['7一起搬', '7便當', '7坐旁邊'][i])]; }, end:() => ev('good', '他在修橋', `你去看了${h.name}。他早上都會在橋邊搬石頭`) }),
  b8:h => ({ n:'門口的雨', at:'事務所門口', ats:{ b8p:'村口的小橋' }, seq:[nar('b8p', {}, '橋通了。第一個走過去的是阿婆。', { min:4200 }), np('b8p', { stay:1 }, '阿婆', 'n阿婆_走橋'), nar('b8', { m:'in' }, '那天晚上又下雨。他坐在門口，傘收著放在旁邊。', { min:1800 }), me('b8', { m:'on' }, '8那把傘'), me('b8', { m:'on' }, '8真話_' + cz(h))],
    ask:{ sc:'b8', c:{ m:'on' }, t:'雨聲很大。', o:[opt('back', '坐到他旁邊'), opt('say', '「對不起，我太晚問了。」'), opt('hand', '先拿毛巾給他')] },
    pick:i => { step(h, 8); h.ck.ch[8] = i; h.ck.r = 0; S.ckBr = 1; adj('trust', 14); adj('stress', -15); adj('mood', 8); h.burn = Math.min(h.burn || 0, 60); omaAff(4); logLife('在雨裡說出了真話'); return [nar('b8', { ch:i, tw:i === 2 }, ['你什麼都沒說，坐到他旁邊。', '你跟他說對不起。', '你拿毛巾幫他擦頭髮。'][i], { min:900 }), me('b8', { ch:i, tw:i === 2, st:1 }, ['8坐下', '8對不起', '8毛巾'][i]), nar('b8', { end:1 }, '你們一起進門。', { min:2000 })]; },
    end:() => { ev('good', '說出來了', `${h.name}說出了真正的原因，想重新開始`); stayIn(h, 'home', 20); } }),
  r1:h => ({ n:'太早到', at:'清晨・阿婆家門口', seq:[nar('r1', {}, '天剛亮。他坐在阿婆家門口睡著了。', { min:1700 }), me('r1', { wake:1 }, 'b早到')], end:() => { rDone(h); omaAff(8); } }),
  r2:h => { const M = mateN(); return { n:'補上的名字', at:'公會', seq:[nar('r2', {}, '他站在公告前面，拿著筆。', { min:1500 }), nar('b3k', { add:1 }, `他在自己的名字下面，補上${M}。`, { min:2900 }), me('r2', { on:1 }, 'b補名字'), np('r2', { on:1 }, M, 'n同伴_公告')], end:() => { rDone(h); mateAff(12); const n = CKB.mate(); if (n) n.compCd = Math.min(n.compCd || 0, S.day); } }; },
  r3:h => ({ n:'兩把傘', at:'回村路上', seq:[nar('r3', {}, '又下雨了。他站在路上等你。', { min:1800 }), me('r3', { two:1 }, 'b兩把傘')], end:() => { rDone(h); adj('trust', 3); } }),
  b9:h => ({ n:'把徽章別回去', at:'公會', seq:[nar('b10', { m:'in' }, '大家都來了。小琪打開木盒，徽章擦得很亮。', { min:1600 }), np('b10', { m:'in', on:1 }, '小琪', 'n小琪_還徽章'), me('b10', { m:'done' }, '9請你別')],
    ask:{ sc:'b10', c:{ m:'done' }, t:'他把徽章放在你手上。', o:[opt('hand', '別得很正'), opt('look', '故意別歪一點點'), opt('say', '「你自己來，我看著。」')] },
    pick:i => { h.ck.s = 9; h.ck.ch[9] = i; h.ck.pin = i === 1 ? 1 : 0; h.ck.end = 'ok'; adj('trust', 8); adj('mood', 15); mateAff(6); omaAff(6); addFame(10); logLife('重新開始'); return [nar('b10p', { ch:i }, '', { min:2300 }), me('b10e', {}, ['9很正', '9歪一點', '9自己來'][i])]; }, end:() => ev('good', '重新開始', `${h.name}戴上了徽章，重新開始`) }),
  // ----- 吵架睡沙發 -----
  f0:h => ({ n:'中間空了一段', at:'廣場', seq:[nar('f0', {}, `他跟${npc(h.partner).name}走在一起，中間空了一大段。`, { min:3000 })], end:() => { h.qr.s = 1; h.qr.wt = 0; h.qr.w = dk(); } }),
  f1:h => ({ n:'半夜有人敲門', at:'半夜・事務所', ats:{ f1w:'半夜・他家門口' }, seq:[nar('f1', { m:'in' }, '他抱著枕頭站在門口。', { min:1300, sfx:'ui_ask' }), me('f1', { m:'on' }, '吵_敲門')], ask:{ sc:'f1', c:{ m:'on' }, t:'他的鞋子穿反了。', o:[opt('hand', '幫他鋪沙發'), opt('say', '問他吵了什麼'), opt('go', '陪他走回去')] },
    pick:i => { h.qr.s = 2; h.qr.wt = i === 2 ? -1 : 0; /* 明天才搬來：摺棉被那段也晚一週 */ h.qr.ch = i; h.qr.from = i === 2 ? dk() + 1 : dk(); adj('trust', 3); adj('stress', -4); logLife(`跟${npc(h.partner).name}吵架，搬去事務所睡沙發`); return i === 0 ? [nar('f1', { m:'on', make:1 }, '你拿出棉被和枕頭，把沙發鋪好。', { min:1600 }), me('f1', { m:'on', made:1 }, '吵_鋪沙發'), nar('f1', { made:1, sleep:1 }, '他很快就睡著了。')] : i === 1 ? [me('f1', { m:'on' }, '吵_問他'), nar('f1', { m:'on', make:1 }, '你聽他說完，才去拿棉被。', { min:1600 }), nar('f1', { made:1, sleep:1 }, '他很快就睡著了。')] : [nar('f1w', {}, '你陪他走回家。', { min:2800 }), me('f1w', { on:1 }, '吵_走回去'), nar('f1w', { on:1 }, '他說明天再去睡事務所。')]; },
    end:() => { ev('', '吵架', h.qr.ch === 2 ? `你陪${h.name}走回家。明天他會搬來事務所睡` : `${h.name}今天睡事務所的沙發`); stayIn(h, h.qr.ch === 2 ? 'home' : 'office', 20); } }),
  f3:h => ({ n:'摺好的棉被', at:'早上・事務所', seq:[nar('f3', {}, '棉被摺得很整齊。他一直看門口。'), me('f3', {}, '吵_看門口')], end:() => { h.qr.s = 3; h.qr.wt = 0; h.qr.w = dk(); adj('mood', 5); } }),
  f2:h => { const p = npc(h.partner); return { n:'一袋鞋子', at:'傍晚・事務所門口', seq:[nar('f2', { m:'in' }, `${p.name}來了，手上拿著一袋鞋子。`, { min:2400 }), np('f2', { m:'on' }, p.name, '吵_伴侶來'), me('f2', { end:1 }, '吵_回家', { min:1500 })], end:() => { qrEnd(h); stayIn(h, 'home'); } }; },
  // ----- 受傷硬撐 -----
  h0:h => ({ n:'用過的紗布', at:'事務所', seq:[nar('h0', {}, '垃圾桶裡有一團用過的紗布。'), me('h0', {}, '傷_紗布')], end:() => { h.hb.s = 1; h.hb.w = dk(); } }),
  h1:h => ({ n:'半夜的訓練場', at:'半夜・訓練場', seq:[nar('h1', { m:'in' }, wpTx('傷_', '他手上包著紗布，還在揮劍。'), { min:1500 })], ask:{ sc:'h1', c:{ m:'on' }, t:'紗布鬆開了一半。', o:[opt('hand', '幫他重新包好'), opt('say', '問他為什麼不說'), opt('back', '坐下來等他停')] },
    pick:i => { h.hb.s = 2; h.hb.wt = 0; h.hb.rw = dk() + 1; adj('trust', 6); adj('stress', -8); logLife('受傷了沒說，半夜被老闆發現'); if (!S.queue.some(q => q.kind === 'rest' && !qRestLater(q))) S.queue.unshift({ id:Date.now(), kind:'rest', n:'養手傷', days:1, by:'you', urg:1 }); S.qKey = S.queue.map(x => x.id).join(',');
      return [me('h1', { ch:i }, ['傷_包好', '傷_問他', '傷_等他停'][i], { min:i === 2 ? 3000 : 900 }), me('h1', { ch:i, st:1 }, '傷_真話'), nar('h1', { ch:i, st:1 }, '你跟他說好，下週先休息。')]; }, end:() => ev('good', '他說了', `${h.name}手上的傷還沒好，下週先休息`) }),
  h2:h => ({ n:'曬太陽', at:'事務所門口', seq:[nar('h2', {}, '你陪他坐在門口曬太陽。'), me('h2', {}, '傷_太陽')], end:() => { h.hb.s = 3; h.sta = Math.min(100, h.sta + 20); adj('trust', 4); adj('mood', 6); } }),
  h3:h => ({ n:'這次他說了', at:'事務所門口', seq:[me('h2', { pain:1 }, '傷_說了'), nar('h2', { pain:1 }, '這次，他自己來跟你說。')], end:() => { h.hb.end = 1; h.hb.d = S.day; delete h.hb.hurt; adj('trust', 4); logLife('受傷了，第一次自己說出來'); } }),
  // ----- 檯面下的案子：他們來煩人（只看） -----
  u1:h => { const P0 = S.ugPr, k = P0.k; const g0 = Math.min(P0.g || 0, Math.max(0, S.gold)); /* 錢是前幾週定的：演的時候手上不夠就付到剩 0，畫面寫的和扣的同一個數字；看完才扣 */ const pay = g0 ? fmt(g0) : '', why = P0.bag ? '他是地下商會的人。你們退了他們的東西，他們不高興。' : '他是地下商會的人。你沒有接他們的案子，他們不高興。'; return { n:{ face:'滿牆的鬼臉', sign:'倒過來的招牌', pot:'不見的花盆', walk:'學他走路的人' }[k], at:'事務所門口', seq:k === 'walk' ? [nar('u1', { k }, '有人跟在他後面，學他走路。', { min:1000 }), nar('u1', { k }, why), nar('u1', { k }, pay ? `前幾天門口也被弄亂。你請人整理，花了 ${pay} 金。` : '他走快，後面的人也走快。')] : [nar('u1', { k, m:'in' }, { face:'有人在門口亂畫。看到你們，就跑掉了！', sign:'有人把招牌倒過來掛。看到你們，就跑掉了！', pot:'有人抱走門口的花盆。看到你們，就跑掉了！' }[k], { min:2600 }), nar('u1', { k, m:'on' }, why), nar('u1', { k, m:'fix', me:pay ? 0 : 1 }, pay ? { face:`你請人來擦，花了 ${pay} 金。`, sign:`你請人來掛好，花了 ${pay} 金。`, pot:`你請人買新的花盆，花了 ${pay} 金。` }[k] : { face:'你跟他一起擦乾淨。', sign:'你跟他一起掛好。', pot:'你跟他一起種了新的花。' }[k], { min:3600 })], end:() => { const P = S.ugPr; S.ugPr = null; if (P) { P.g = g0; ugPrank(P); } } }; },
};
CKB.L = L; CKB.T = { me, np, nar, opt, omaAff };   // §G2-缺 §惡-8 dark.js 用同一套
function rDone(h){ h.ck.r = (h.ck.r || 0) + 1; h.ck.wt = 0; adj('mood', 4); }
function qrEnd(h){ const p = h.partner && npc(h.partner); h.qr = { d:S.day }; adj('stress', -20); adj('mood', 10); if (p) p.aff = Math.min(100, p.aff + 8); logLife('吵完架，一起走回家'); ev('good', '和好', `${h.name}跟${p ? p.name : '家人'}和好，回家睡了`); }

// ================= 「！」之前他說的話、幾點演 =================
//   h：幾點到幾點可以開始；m＝早上那段，他那天晚一點出門
const OPN = {
  b1:{ h:[17.5, 22], l:'……你回來了。' }, ea:{ h:[6.2, 22], l:'老闆，你看一下。' }, b2:{ h:[17.5, 21], l:'我去外面走一走。' }, b3:{ h:[7, 21], l:'公會那邊好多人！我去看看。' },
  b4:{ h:[6.2, 10], m:1, l:'老闆！出事了！', w:'reporter' }, bfix:{ h:[6.5, 21], l:'老闆，橋修好了！' }, b5:{ h:[16, 22], l:'下雨了……' , rain:1 }, b6:{ h:[6.5, 21], l:'公會叫我過去。' }, b7:{ h:[7, 11], br:1, l:'……' },
  b8:{ h:[17.5, 22.5], l:'老闆，橋通了。', rain:1 }, r1:{ h:[6.1, 9.5], m:1, l:'今天我要早點去！' }, r2:{ h:[7, 21], l:'我去公會一下。' }, r3:{ h:[7, 21], l:'下雨了，你有帶傘嗎？', rain:1 }, b9:{ h:[7, 21], l:'老闆，公會叫我們過去。' },
  f0:{ h:[8, 21], l:'……' }, f1:{ h:[20.5, 23], l:'……我去敲老闆的門好了。' }, f3:{ h:[6.2, 10], m:1, l:'……早。' }, f2:{ h:[17, 21], l:'門口好像有人？' },
  h0:{ h:[6.2, 21], l:'那個不要丟……沒事。' }, h1:{ h:[20.5, 23], l:'我再去練一下。' }, h2:{ h:[6.5, 20], l:'今天太陽很好。' }, h3:{ h:[6.2, 21], l:'老闆，你有空嗎？' }, u1:{ h:[6.2, 21], l:'老闆，你看門口！' },
};
// ================= 這週輪到誰 =================
const okH = h => !(h.bedDays > 0) && !h.hw && !(h.visit > 0) && !(h.goneDays > 0) && !(h.privDays > 0) && !famGrief(h) && !['dead', 'retired', 'left', 'dying', 'bed', 'gone', 'visit', 'private'].includes(h.act) && !(S.lfeQ || []).some(x => ['propose', 'wed'].includes(x.k)) && h.wedMsg == null;
const rainOk = () => S.weather !== 'snow';   // 冬天下雪：那三段等不下雪的月份
// §惡-7-5 今晚已經有別的安排：怪物潮那週（§D6-5）、去酒館、請客、洗碗、套圈圈（§I2-10）、出發打魔王前一晚去故事館坐（§村-3）→ 這週先不演，下週再說
const ckLater = h => typeof stkOn === 'function' && stkOn(h) /* 他在罷工（defcall.js） */ || typeof defWeek === 'function' && defWeek() || (S.defEnd === dk() || S.defEnd && S.defEnd.wk === dk()) /* 這週剛守完村 */ || ckBusy(h) /* 今晚跟你約好了、要上夜班：下次再演 */ || typeof tvNight === 'function' && tvNight(h) || !!(S.vb && S.vb.eve && S.vb.eve.at === dk());
CKB.more = h => null;   // §惡-8 那袋錢（dark.js）：這週沒有別的事才輪到它；演完也算這週的一段
function due(h){ if (!h || S.needPick || wkOf() === 0 /* 換月那週不演 */ || typeof t1Safe === 'function' && t1Safe() || S.ckNo === dk() || S.ckEw === dk() || !okH(h) || ckLater(h)) return null; return due1(h) || CKB.more(h) || null; }
function due1(h){ const k = ckOf(h);
  if (S.ugPr && !S.underworld && !S.ugPr.bag) S.ugPr = null;   // 已經跟他們斷了往來（那袋錢退回去那次照演）
  if (S.ugPr && S.ugPr.w <= dk() && !S.ugPr.off) return 'u1';
  const b = h.hb; if (b && !b.end) { if (b.s === 1) return 'h1'; if (b.s === 2 && dk() >= b.rw && (h.act === 'rest' || dk() >= b.rw + 2)) return 'h2'; if (b.s === 3 && b.hurt) return 'h3'; if (b.s === 0) return 'h0'; }
  const q = h.qr; if (q && q.s != null) { if (!h.partner || !npc(h.partner) || !npc(h.partner).alive) { h.qr = { d:S.day }; return null; } if (q.s === 0) return 'f0'; if (q.s === 1) return 'f1'; if (q.s === 2 && q.wt >= 1) return 'f3'; if (q.s === 3 && q.wt >= 1) return 'f2'; }
  if (!k || k.end) return null; const away = h.mission || h.offMis, w4 = k.wt >= WAIT4;
  if (k.s === 0) return 'b1';
  if (k.s <= 3 && k.wt >= 1 && CKB.clear(h, k.c)) return 'ea';
  if (k.s === 1) return w4 && S.day > k.d ? 'b2' : null;
  if (k.s === 2) return w4 && S.day > k.d && h.ckWin && dk() - h.ckWin.w <= 12 && npc(h.ckWin.id) && npc(h.ckWin.id).alive && !npc(h.ckWin.id).gone ? 'b3' : null;
  if (k.s === 3) return w4 ? 'b4' : null;
  if (k.s === 4) return k.fix ? k.br >= 1 ? 'bfix' : null : k.wt >= 1 && rainOk() ? 'b5' : null;
  if (k.s === 5) return k.wt >= 1 && !away ? 'b6' : null;
  if (k.s === 6) return 'b7';
  if (k.s === 7) return k.br >= 1 && rainOk() ? 'b8' : null;
  if (k.s === 8) return (k.r || 0) < 3 ? w4 && (k.r !== 1 || CKB.mate()) ? k.r === 2 && !rainOk() ? null : ['r1', 'r2', 'r3'][k.r || 0] : null : !(k.ban > 0) && k.wt >= 1 ? 'b9' : null;
  return null; }
CKB.due = () => { try { return due(H()); } catch (e) { return null; } };
// 早上才演的那幾段（阿柯、太早到、摺棉被）：他那天晚一點出門；修橋的早上也是（map.js huntWake）
let MW = { w:-1, v:0 };
CKB.wake = h => { if (offline || h !== H() || typeof defWeek === 'function' && defWeek()) return 0; if ((CKB.work(h) || h.sweep === dk()) && okH(h)) return 10; const t = dk() + '|' + (S.ckEw === dk()) + (S.ckNo === dk()); if (MW.w !== t) { const d = CKB.due(); MW = { w:t, v:d && OPN[d].m ? 9.5 : 0 }; } return MW.v; };
CKB.fight = h => !!(h && h.qr && h.qr.s != null);   // 跟伴侶吵架到和好之間：不約會、不送便當、不送行、不問生日禮物
CKB.am = () => { if (offline || hourOf() >= 12 || S.agOut) return false; const O = OPN[CKB.due()]; return !!O && O.h[1] <= 11 && hourOf() < O.h[1]; };   // 今天早上輪到只有早上能演的一段：「你可以待多久？」先不問（stay.js）
CKB.night = () => { try { if (offline) return false; const O = OPN[CKB.due()]; return !!O && O.h[1] > 18 && hourOf() < O.h[1]; } catch (e) { return false; } };   // §K4-店-看：今晚輪到一段（不看他人在不在村子；carwant.js 在他還在回村路上時問）
CKB.eve = () => { if (offline || hourOf() < 12 || S.agOut || heroMap(H()) !== 'vil') return false; const O = OPN[CKB.due()]; return !!O && O.h[1] > 18 && hourOf() < O.h[1]; };   // 今天下午到晚上輪到一段：晚上的「？」先不問（bubq.js）
// ================= 每週（只算你在的時候） =================
function ckWeek(h){ if (h.jl) return;   // §惡-8
  const c = CKB.cause(h); let k = ckOf(h); MW.w = -1;
  if (k && k.s === 0 && !k.end && CKB.clear(h, k.c)) { missClr('b1'); delete h.ck; h.ckN = 0; k = null; }   // 還沒演第一段，原因就解決了：當作沒事
  if (k && k.s === 8 && k.r === 1 && !CKB.mate()) k.r = 2;   // 那位同伴不在了：補名字那段跳過
  if (k && !k.end) { k.wt = (k.wt || 0) + 1; if (k.s === 5 && k.wt === 2) ev('warn', '公會', `公會在找${h.name}，他先留在村子，還沒出發的委託晚一點再做`);
    if (CKB.work(h) && okH(h)) k.br = Math.min(k.s === 6 ? .9 : 1, (k.br || 0) + (k.fix ? .5 : 1.02 / Math.max(2, (k.ban0 || 8) - 1)));   // 還沒去看過他：最後一塊石頭等你來
    if (k.ban > 0) { const g = 80 + 20 * rankOf(); S.gold += g; finAdd('svc', g, CKB.work(h) ? '修橋的工錢' : '公會的補助'); if (--k.ban === 0) { ev('good', '停權結束', `${h.name}可以再接委託了`); refreshOffers(); } } }
  else if (!k) { h.ckN = c ? (h.ckN || 0) + 1 : Math.max(0, (h.ckN || 0) - 3);
    if (h.ckN >= NEED && c && S.day >= FIRST && S.day - (h.joined || 0) >= FIRST && !busyArc(h)) { h.ck = { s:0, wt:0, c, ch:{}, d:S.day }; delete h.ckN; } }
  const q = h.qr; if (q && q.s != null) q.wt = (q.wt || 0) + 1; const act = on(h) || (h.ck && h.ck.s === 0 && !h.ck.end) || busyArc(h);
  if (!act && S.day >= 5 && h.partner && famRing(h) /* 住在一起的才會搬出來 */ && npc(h.partner) && npc(h.partner).alive && h.stress > 65 && !(S.day - ((q && q.d) ?? -99) < 18) && chance(.2)) h.qr = { s:0, wt:0 };
  else if (!act && S.day >= 5 && !h.hb && h.hurtWk != null && dk() - h.hurtWk >= 1 && dk() - h.hurtWk <= 6 && !(h.bedDays > 0) && (h.trait === 'timid' || h.trust >= 45) && chance(.3)) h.hb = { s:0 }; }
const busyArc = h => !!(h.qr && h.qr.s != null) || !!(h.hb && !h.hb.end && h.hb.s < 3) || CKB.other(h);
CKB.other = h => false;   // 八條人生故事做進來以後，在這裡接：走第 4、8 條的，或同一個月已經演過的，回 true
CKB.hurt = kind => { const h = H(); if (!h || !h.hb || h.hb.end || h.hb.s !== 3 || offline) return; if (kind === 'light') h.hb.hurt = 1; else { h.hb.end = 1; h.hb.d = S.day; setTimeout(() => { try { say(L('傷_說了')); } catch (e) {} }, 2500); logLife('受傷了，第一次自己說出來'); } };   // 下一次受傷：他自己說（sim.js injure）
// ================= 停權 =================
const jobQ = it => !!it && (it.kind === 'offer' || it.kind === 'ag') && !qUrg(it) && !it.story && !it.last && !it.favor;   // 檯面下的「最後一件事」、答應幫村民的忙照做
CKB.noJob = it => { const h = H(), k = ckOf(h); return (CKB.ban(h) || !!k && !k.end && k.s === 5 && k.wt >= 2) && jobQ(it); };   // sim.js qCan：停權中這種不去做；公會叫他過去、等了兩週都在外面，就先留在村子
const brBreak = () => { if (S.ckBr) { S.ckBr = 0; ev('warn', '村子', '前幾天下大雨，村口的小橋又被沖斷了'); } };   // 以前的勇者修好過：這次又斷了（停權、第 4 段去道歉都會叫）
CKB.dropJobs = o => { o.agTasks = (o.agTasks || []).filter(x => !x.ug || x.last); o.queue = (o.queue || []).filter(x => !jobQ(x)); o.offers = (o.offers || []).filter(x => x.biz || x.vg || x.zg); const h = o.hero; if (h && h.offMis && !h.offMis.o.story) h.offMis = null; };   // 舊存檔坐牢換成停權（ui.js crookMig）：排好的委託也退掉
function banStart(h){ S.agTasks = (S.agTasks || []).filter(x => !x.ug || x.last);   // 停權的時候地下商會也不送案子來（不算你沒接）
  brBreak();
  const n = S.queue.filter(x => jobQ(x) && !x.ug); S.queue = S.queue.filter(x => !jobQ(x)); S.qKey = S.queue.map(x => x.id).join(','); S.offers = (S.offers || []).filter(o => o.biz || o.vg || o.zg); if (h.offMis && !h.offMis.o.story) { n.push(h.offMis.o); h.offMis = null; } if (n.length) ev('', '委託退回', `公會先退掉 ${n.length} 件答應的委託，不算違約`); }
{ const r0 = refreshOffers; refreshOffers = function(){ const r = r0.apply(this, arguments); if (S && H() && CKB.ban(H())) { S.offers = (S.offers || []).filter(o => o.biz || o.vg || o.zg); const d = document.getElementById('dQuest'); if (d) d.classList.remove('on'); } return r; }; }
{ const e0 = enqueue; enqueue = function(o){ if (CKB.ban(H()) && jobQ(Object.assign({ kind:o.ag ? 'ag' : 'offer' }, o))) { closeMission(); toast(`停權中，還有 ${Math.max(1, Math.ceil(H().ck.ban / 4))} 個月才能接委託`); return; } return e0.apply(this, arguments); }; }
{ const p0 = heroPlan; heroPlan = function(){ if (H() && CKB.ban(H()) && H().sta >= 35) return; return p0.apply(this, arguments); }; }
CKB.banTxt = h => CKB.ban(h) ? `停權中・剩 ${h.ck.ban} 週` : '';
// ================= 開場、整頁 =================
// §惡-7-7 「！」沒點、或整頁演到一半關掉：待辦留一條「還有話想跟你說」。S.ckMiss＝{ id:哪一段, w:哪一週, g:哪一代, who:誰開口 }
//   點了只是讓「！」再冒一次（這週還來得及才算），不直接跳進整頁，也不改原本「下一週再來」的規則
const missClr = id => { if (S && S.ckMiss && (id == null || S.ckMiss.id === id)) S.ckMiss = null; };
CKB.missSet = id => { const O = OPN[id], n = O && O.w && (S.npcs || []).find(x => x.role === O.w && x.alive && !x.gone); S.ckMiss = { id, w:dk(), g:S.gen, who:n ? n.name : H().name }; }; CKB.missClr = missClr;
CKB.miss = h => { const M = S && S.ckMiss; return M && M.g === S.gen && h && !h.jl && !['dead', 'retired', 'left', 'dying'].includes(h.act) && OPN[M.id] ? M : null; };
CKB.missGo = () => { const h = H(), M = CKB.miss(h); if (!M || offline || ckPageOn()) return; const O = OPN[M.id], op = !!(window.hidOpening && hidOpening()), C = op && window.hidNow && hidNow(), far = () => toast(`過一陣子，${M.who}會再來找你`), soon = () => toast(`${M.who}晚一點會再來找你`);
  if (C && C.ck === M.id && !C.no) { if (!C.go) toast(`${M.who}正在等你，點一下頭上的「！」`); return; }   // 第三版試玩：「！」還掛著
  if (hourOf() >= O.h[1] || heroMap(h) !== 'vil' && hourOf() >= O.h[0]) return far(); const no = S.ckNo; S.ckNo = null; if (CKB.due() !== M.id) { S.ckNo = no; return far(); }
  MW.w = -1; save(); if (hourOf() < O.h[0] || op /* 「算了，下次再看」還沒說完、別人的事正在演：先說一聲，演完他再來 */) return soon(); setTimeout(() => { if (S && S.ckMiss === M && !ckPageOn() && !(window.hidOpening && hidOpening())) soon(); }, 1800); };
// 那一段早就輪不到了（隔了一個多月、這週什麼都不擋，輪到的卻不是它）：那條收掉
const missOld = h => { const M = S.ckMiss; if (!M) return; if (M.g !== S.gen) { S.ckMiss = null; return; } const gn = OPN[M.id] && OPN[M.id].gone, late = gn && gn(h); if (late || gn && late == null) { S.ckMiss = null; if (late) ev('warn', '來不及', late); return; }   // 有期限的（送錢）：過了就收，養傷中也一樣，不能默默不見
  if (dk() - M.w <= 5 || wkOf() === 0 || S.weather === 'snow' || S.ckNo === dk() || S.ckEw === dk() || !okH(h) || ckLater(h) || h.mission || h.offMis) return; if (gn) return;   /* 有期限的只在上面收：這週付不出來、還沒輪到，不算過期 */ if (CKB.due() !== M.id) { S.ckMiss = null; ev('', '待辦', `${M.who}上次想說的話先放著，之後有機會再來找你`); } };
let W = null, WAITH = { w:-1, h:0 }, WAITG = false;   // WAITG：傍晚有事要說，先到事務所門口等，不進酒館、不進家門（不然那一整晚都演不到）
const inHr = O => { const t = hourOf(); return t >= O.h[0] && t < O.h[1]; };
const rainOn = () => { if (!S.ckWx || S.ckWx[0] !== dk()) S.ckWx = [dk(), S.weather || 'clear', S.day]; S.weather = 'rain'; };
function tick(){ if (!S || !S.hero || offline || typeof dk !== 'function') return; const h = H(); if (!h || ['dead', 'retired', 'left', 'dying'].includes(h.act)) return;
  if (S.ckDrop) { delete S.ckDrop; if (CKB.ban(h)) { CKB.dropJobs(S); S.qKey = S.queue.map(x => x.id).join(','); } }
  if (S.ckW !== dk()) { const one = S.ckW != null && dk() - S.ckW === 1 && !S.ckOff; S.ckOff = 0; S.ckW = dk(); if (S.ckWx && S.ckWx[0] !== dk()) { if (S.weather === 'rain' && S.ckWx[2] === S.day) S.weather = S.ckWx[1]; S.ckWx = null; } if (h.sweep && !h.swD && h.sweep < dk()) h.sweep = dk();   // 那週他不在、受傷、你離線：延到這週
    if (one) { ckWeek(h); if (CKB.week) CKB.week(h); /* §惡-11、惡-12 dark3.js */ } missOld(h); save(); }
  if (typeof cpyHold === 'function' && cpyHold()) return;   // §I2-11「存檔離開」停著：什麼都先不開
  if (typeof twLock === 'function' && twLock()) return;   // §K4-1a 他在特訓：練完再來
  if (ckPageOn() || (window.hidOpening && hidOpening())) return; const id = CKB.due(), O = OPN[id]; WAITG = !!O && inHr(O) && !O.br && hourOf() >= 17.5; if (WAITG && CKB.wait(h) && WAITH.w !== dk()) WAITH = { w:dk(), h:hourOf() }; if (!O || !inHr(O)) return; if (O.br && !CKB.atBr() && !(H().ck && H().ck.wt >= 4)) return; if (typeof BUB !== 'undefined' && BUB.cur) { CKB.hold = performance.now() + 1500; return; }   // 他正在說話，這句說完再來（排在後面的話先等，map.js）
  if (O.rain) rainOn();   // 他說「下雨了」的時候地圖真的在下；下週天氣照舊
  hidCustom({ k:'ck', ck:id, hero:O.w ? 0 : 1, who:O.w, A:O.w ? 0 : 700, line:O.l, run:O.w ? 1 : 0, nl:0, still:1, emo:O.w ? 0 : O.e || (['b1', 'b2', 'f0', 'f1', 'f3', 'h1', 'b7'].includes(id) ? '無言' : 0), no:O.w ? O.no || '那我等一下再來！' : undefined }, () => play(id), () => { S.ckNo = dk(); CKB.missSet(id); }); }
function play(id){ const h = H(); if (CKB.due() !== id) return false; const D = PG[id](h); D.id = id; if (OPN[id].rain) rainOn(); const p0 = D.pick, e0 = D.end; let done = 0; const mark = () => { if (done) return; done = 1; missClr(id); S.ckEw = dk(); if (h.ck) h.ck.d = S.day; MW.w = -1; };
  if (p0) D.pick = i => { mark(); return p0(i); }; D.end = () => { mark(); if (e0) e0(); if (typeof renderAll === 'function') renderAll(); }; D.quit = () => { S.ckNo = dk(); CKB.missSet(id); MW.w = -1; }; return ckPlay(D); }
CKB.play = play; CKB.PG = PG; CKB.OPN = OPN; CKB.okH = okH; CKB.later = ckLater;
setInterval(() => { try { tick(); } catch (e) { if (!CKB.err) { CKB.err = 1; console.error(e); } } }, 500);
// 離線：演到一半先收掉；這幾週不算
{ const hook = () => { if (typeof catchUp !== 'function' || catchUp.ck) return; const c0 = catchUp; catchUp = function(base){ try { if (typeof tfWillCatch === 'function' && tfWillCatch(base)) { ckPageCut(); if (S) S.ckOff = 1; } } catch (e) { console.error(e); } return c0.apply(this, arguments); }; for (const k in c0) catchUp[k] = c0[k]; catchUp.ck = 1; }; const iv = setInterval(() => { hook(); if (typeof TF_CU !== 'undefined' && TF_CU) { hook(); clearInterval(iv); } }, 60); }
// 他在事務所門口等（跟 bigWait、ltrWait 同一套：你出門、正陪著他、他在上工、有別的事時不等）；最多等一個半小時，等不到照常過，下週再說
CKB.wait = h => { try { return WAITG && h === H() && !offline && !S.agOut && !S.q && !S.bq && !lzTwo() && !busyAway(h) && !sleeping() && heroMap(h) === 'vil' && !vCarry() && !(tourRound() >= 0) && !bigWait(h) && h.act !== 'bed' && !(h.act === 'mission' && ['slot', 'work', 'nout'].includes(mPhase(h))) && !(WAITH.w === dk() && hourOf() - WAITH.h > 1.5); } catch (e) { return false; } };
{ const g0 = vilGoal; vilGoal = function(h){ const g = g0.apply(this, arguments); return CKB.wait(h) && (!g || g[1] === 1) ? ['office', 0] : g; }; }
// ================= 睡事務所的沙發 =================
CKB.sofa = h => !!(h && h.qr && h.partner && npc(h.partner) && npc(h.partner).alive && (h.qr.s === 2 || h.qr.s === 3) && dk() >= (h.qr.from || 0) && !offline && !(h.bedDays > 0));
{ const g0 = vilGoal; vilGoal = function(h){ const g = g0.apply(this, arguments); return g && g[0] === 'home' && CKB.sofa(h) && (sleeping() || hourOf() >= 22 || hourOf() < 7) ? ['office', 1] : g; }; }
{ const c0 = pipCtx; pipCtx = function(h){ if (h === H() && CKB.sofa(h) && V.inside === 'office' && (sleeping() || inNow(h) === 'office')) return { k:'cksofa' }; return c0.apply(this, arguments); }; }
{ const l0 = legTxt; legTxt = function(h){ return h === H() && CKB.sofa(h) && V.inside === 'office' && (sleeping() || inNow(h) === 'office') ? '睡在事務所的沙發上' : l0.apply(this, arguments); }; }
{ const c0 = pipCap; pipCap = function(h, c){ return c && c.k === 'cksofa' ? `${h.name}睡在事務所的沙發上` : c0.apply(this, arguments); }; }
PIP_DRAW.cksofa = function(h, now){ PIP_DRAW.office(h, now, { k:'office', bare:1 }); const A = CKART; ctx.drawImage(A.sofa(), 26, 26); ctx.drawImage(A.pillow(), 29, 27); clwNoBack(() => { ctx.save(); ctx.beginPath(); ctx.rect(28, 14, 22, 26); ctx.clip(); drawSprite(ctx, h, 39, 45, false, now, { moving:false, noEmo:true, expr:'sleep' }); ctx.restore(); }); ctx.drawImage(A.quilt(), 38, 32); if (Math.floor(now / 1600) % 2) emoAt('想睡', 40, 20, now); };
{ const i0 = insideEmo; insideEmo = function(h){ return V.inside === 'office' && CKB.sofa(h) ? '想睡' : i0.apply(this, arguments); }; }
// ================= 村口的小溪和石橋（一直都在那裡，中間缺一段；修好以後就是通的） =================　§惡-7-1
const ckLaterD = () => typeof defWeek === 'function' && defWeek();   // 怪物潮那週先守村，橋和廣場下週再去
const okA = ['hunt', 'idle', 'home', 'rest', 'train'];
CKB.brOn = h => !!h && h === H() && !offline && !ckLaterD() && !LFE /* 村子裡正在演別的 */ && CKB.work(h) && okH(h) && okA.includes(h.act) && !h.mission && !h.campOut && !h.leg && hourOf() >= 7 && hourOf() < 10;
CKB.atBr = () => { const h = H(); return CKB.brOn(h) && V.x != null && !V.inside && !V.st && Math.abs(V.x - CK_BRX) < 1 && Math.abs(V.y - CK_BRY) < 1; };
let BR = { t0:0, dx:0, k:0 };
// 9 秒一趟：在石堆旁邊抱起一顆 → 走到橋邊 → 放下 → 走回來
CKB.brDx = (h, now) => { if (!CKB.atBr()) { if (BR.t0) { V.x += BR.dx; BR = { t0:0, dx:0, k:0 }; } return null; } if (TS) { BR.t0 += now - (BR.tl || now); BR.tl = now; BR.mv = 0; return BR.dx; } BR.tl = now; if (!BR.t0) BR.t0 = now; const p = ((now - BR.t0) % 9000) / 1000, A = -13, B = 14; let x, mv = 1, l = 0, k = 0;
  if (p < 1.2) { x = A * Math.min(1, p / .6); mv = p < .6; l = 1; } else if (p < 4.2) { x = A + (B - A) * (p - 1.2) / 3; k = 1; } else if (p < 5.2) { x = B; mv = 0; k = p < 4.7 ? 1 : 0; } else if (p < 8.2) { x = B + (A - B) * (p - 5.2) / 3; l = 1; } else { x = A * (1 - (p - 8.2) / .8); }
  BR.dx = x; BR.mv = mv; BR.l = l; BR.k = k; return x; };
CKB.brPose = h => CKB.atBr() && BR.t0 ? { moving:!!BR.mv, left:!!BR.l, crouch:!BR.mv && !TS } : null;
const seen = x => Math.abs(x - cam.x) < 180 / cam.z + 60;
CKB.brBack = now => { const X = CK_BRX + 22, W = 36, y0 = VROAD_B + 3, y1 = VH + 260; if (!seen(X + 18)) return; const q = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); }, hs = CKART.hs, h = H(), k = h && h.ck, pr = S.ckBr ? 1 : (k && k.br) || 0;
  q(X - 2, y0, W + 4, y1 - y0, '#3f2631'); q(X, y0, W, y1 - y0, '#4f9ad4'); q(X, y0, 4, y1 - y0, '#3a78b0'); for (let i = 0; i < 26; i++) { const y = y0 + (hs(i, 5) * (y1 - y0) + now / (70 + i % 4 * 16)) % (y1 - y0); q(X + 5 + Math.floor(hs(i, 2) * (W - 9)), Math.round(y), 1, 4 + i % 4, i % 2 ? '#8accf2' : '#6eb4e4'); }
  for (let i = 0; i < 14; i++) { const y = y0 + 10 + i * 27; q(X - 5 + (i % 3), y, 2, 3, '#4f8636'); q(X + W + 3 - (i % 2), y + 9, 2, 3, '#4f8636'); }
  q(X - 5, y0 - 3, W + 10, 8, '#3f2631'); q(X - 3, y0 - 1, W + 6, 4, '#a8a29b'); q(X - 3, y0 - 1, W + 6, 1, '#d0c8c0');   // 溪水從路底下流出來
  const by = CK_BRY - 9, seg = (x, w) => { q(x - 2, by - 2, w + 4, 16, '#3f2631'); q(x, by, w, 12, '#b0a8a2'); q(x, by, w, 2, '#d8d0c8'); q(x, by + 10, w, 2, '#8a827e'); for (let i = x + 8; i < x + w; i += 9) q(i, by + 2, 1, 8, '#8a827e'); }, n = pr >= 1 ? 3 : Math.min(2, Math.floor(pr * 3.4));
  if (!n) { [[10, 24], [19, 31], [25, 22]].forEach(([a, b], i) => { q(X + a - 2, by + b - 1, 9, 6, '#3f2631'); q(X + a, by + b, 5, 3, i % 2 ? '#98908a' : '#b0a8a2'); }); }
  seg(X - 9, 15 + n * 8); if (n < 3) seg(X + W - 6, 15); else seg(X + W - 6, 15), q(X + W - 9, by, 6, 12, '#b0a8a2'), q(X + W - 9, by, 6, 2, '#d8d0c8'), q(X + W - 9, by + 10, 6, 2, '#8a827e');
  if (k && CKB.work(h)) { const A = CKART; ctx.drawImage(A.block(0), CK_BRX - 40, CK_BRY - 11); ctx.drawImage(A.block(1), CK_BRX - 29, CK_BRY - 7); if (pr < .7) ctx.drawImage(A.block(0), CK_BRX - 35, CK_BRY - 18); ctx.drawImage(A.cone(), X + W + 16, CK_BRY - 20); } };
CKB.brFront = now => { const h = H(); if (!CKB.atBr() || !BR.k || heroHidden(h)) return; const [x, y] = villagePos(h); ctx.drawImage(CKART.block(1), Math.round(x) - 9, Math.round(y) - 28 + (BR.mv && Math.floor(now / 160) % 2 ? 1 : 0)); };
{ const l0 = legTxt; legTxt = function(h){ if (h === H() && CKB.brOn(h)) return CKB.atBr() ? '在村口的橋邊搬石頭' : '走去村口的小橋'; return l0.apply(this, arguments); }; }
// ================= 檯面下的案子出包：公會叫他掃一週廣場 =================　§惡-3
//   h.sweep＝那一週（ui.js resolveUg 定的）；早上 7～10 點在廣場掃地，掃完才出門
CKB.swOn = h => !!h && h === H() && !offline && !ckLaterD() && !LFE && h.sweep === dk() && okH(h) && okA.includes(h.act) && !h.mission && !h.campOut && !h.leg && !CKB.brOn(h) && hourOf() >= 7 && hourOf() < 10;
CKB.atSw = () => CKB.swOn(H()) && V.x != null && !V.inside && !V.st && !V.pk && Math.abs(V.x - VD.stage) < 1;
{ const g0 = vilGoal; vilGoal = function(h){ const g = g0.apply(this, arguments); return CKB.swOn(h) && !(g && (g[0] === 'office' && !g[1] || g[0] === 'arena' && !g[1])) ? ['stage', 0] : g; }; }   // 有事要跟你談的時候先去找你
{ const d0 = CKB.brDx, p0 = CKB.brPose, f0 = CKB.brFront; let S0 = 0, X = 0, P = null, SL = 0, SY = 0;
  CKB.brDx = (h, now) => { if (!CKB.atSw()) { if (S0) { V.x += X; S0 = 0; X = 0; P = null; } return d0(h, now); } if (TS || S.paused) { if (S0) S0 += now - (SL || now); SL = now; if (P) P = { moving:false, left:P.left, crouch:false }; return X; } SL = now; if (!h.swS) { if (typeof BUB !== 'undefined' && (BUB.cur || BUB.q.length)) { X = 0; S0 = 0; P = { moving:false, left:false, crouch:false }; return X; } h.swS = 1; SY = 1; say('公會叫我掃一週廣場。'); save(); } if (SY) { if (typeof BUB !== 'undefined' && (BUB.cur || BUB.q.length)) { P = { moving:false, left:false, crouch:false }; return X; } SY = 0; }   /* 先說為什麼掃，再開始掃 */ if (!S0) S0 = now;
    if (!h.swD && now - S0 > 3000) { h.swD = 1; logLife('被公會叫去掃了一週廣場'); }
    const t = (now - S0) / 1900; X = 20 * Math.sin(t); const mv = Math.abs(Math.cos(t)) > .25; P = { moving:mv, left:Math.cos(t) < 0, crouch:false, armF:1, armB:1 }; return X; };   // 左右來回掃
  CKB.brPose = h => CKB.atSw() && P ? P : p0(h);
  // 落葉：掃過去的就不見，旁邊那堆慢慢變高
  const LV = [-34, -27, -21, -14, -8, 7, 13, 20, 26, 33], LC = ['#d8843a', '#c8602e', '#e0b040'], bk0 = CKB.brBack;
  const swept = i => S0 ? clamp(((SL - S0) / 1000 - 4 - i * 2.6) / 1.2, 0, 1) : 0, leaf = (x, y, i) => { const c = LC[i % 3]; ctx.fillStyle = '#3f2631'; ctx.fillRect(x - 2, y - 2, 7, 5); ctx.fillRect(x - 1, y - 3, 5, 7); ctx.fillStyle = c; ctx.fillRect(x, y, 3, 1); ctx.fillRect(x + 1, y - 1, 2, 2); ctx.fillStyle = '#f0c880'; ctx.fillRect(x + 1, y, 1, 1); };
  CKB.brBack = now => { bk0(now); const h = H(); if (!CKB.swOn(h) || !seen(VD.stage)) return; const X0 = VD.stage, Y0 = Math.round(V.x != null && CKB.atSw() ? villagePos(h)[1] : V_BASE + (VOFF[VT.stage || 0] || 0) + 6), n = Math.min(LV.length, Math.floor(LV.reduce((a, _, i) => a + swept(i), 0)));
    LV.forEach((x, i) => { const k = swept(i); if (k < 1) leaf(X0 + x + Math.round((44 - x) * k), Y0 - 1 + i % 3 * 4, i); }); for (let i = 0; i < n; i++) leaf(X0 + 42 + i % 4 * 3 - Math.floor(i / 4), Y0 + 2 - Math.floor(i / 4) * 3, i); };
  // 掃把斜斜的握在兩手中間，跟著腳步往前推
  CKB.brFront = now => { f0(now); const h = H(); if (!CKB.atSw() || heroHidden(h) || !S0) return; const [x, y] = villagePos(h), l = P && P.left ? -1 : 1, s = P && P.moving ? Math.sin(now / 130) * 2 : 0, X1 = Math.round(x), Y1 = Math.round(y), px = (a, b, w, q, c) => { ctx.fillStyle = c; ctx.fillRect(l > 0 ? X1 + a : X1 - a - w, Y1 + b, w, q); }, N = 7, st = i => [Math.round(i * 1.4 + s * i / N), -13 + i * 2];
    for (let i = 0; i < N; i++) { const [a, b] = st(i); px(a - 2, b - 2, 6, 6, '#3f2631'); } const [bx, by] = st(N); px(bx - 4, by - 2, 11, 8, '#3f2631'); for (let i = 0; i < N; i++) { const [a, b] = st(i); px(a, b, 2, 2, '#c08a54'); } px(bx - 2, by, 7, 4, '#f7c94a'); px(bx - 1, by + 2, 1, 2, '#c8922a'); px(bx + 2, by + 2, 1, 2, '#c8922a'); const sk = flSkin(h); [1, 3].forEach(i => { const [a, b] = st(i); px(a - 1, b, 3, 3, sk); });
    if (P && P.moving) for (let i = 0; i < 3; i++) { const k = (now / 700 + i / 3) % 1; ctx.globalAlpha = .5 * (1 - k); ctx.fillStyle = '#e8d8b0'; ctx.fillRect(Math.round(X1 + l * (14 + k * 8)), Math.round(Y1 - k * 5 - i), 2, 2); } ctx.globalAlpha = 1; }; }
{ const l0 = legTxt; legTxt = function(h){ if (h === H() && CKB.swOn(h)) return CKB.atSw() ? '在掃廣場' : '走去廣場掃地'; return l0.apply(this, arguments); }; }
})();
