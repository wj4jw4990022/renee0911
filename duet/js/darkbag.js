// §惡-8　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · darkbag.js：「那袋錢」（方絢 12/24 順序表「可以」）：你一次一次替他選的路。前面幾步走得回來，第 6 次就擦不掉了
//   h.dkb＝{ n:做過幾次, last:上次哪一週, job:{ w:哪一週做, src:'bag' 收了錢 | 'ug' 自己找的案子, g:做完給多少 }, ugO:有案子要遞, pot:哪一週阿婆來問, cold:冷淡到哪一週,
//     help:{ w, e } 哪幾週可以陪他去幫忙, eye:常看門口, oma:'ok'｜'no', chair:哪一週去看空椅子 }
//   h.jl＝{ d0:哪一週被帶走, v:去看過幾次, vw:上次去看是哪一週, miss:沒去的週數, out:時間到了等你去接 }（沿用「不在」那套，h.goneDays＝5：4 個整週）
//   h.tag＝{ d:哪個月開始, help:之後幫過村民幾次, ok:後來他改了 }：跟著他一輩子，下一位沒有
//   場景在 darkroom.js；每週輪到誰排在 crook.js 的徽章、吵架、受傷後面（CKB.more）
'use strict';
const DKB = {};
(() => {
const { me, np, nar, opt, omaAff } = CKB.T, L = CKB.L;
const GAP = 12, TAG = '收錢辦事的人', WHO = '不認識的人', FAKE = 120;
const gone = h => !h || ['dead', 'retired', 'left', 'dying'].includes(h.act);
const B = h => h.dkb || (h.dkb = { n:0 });
DKB.TAG = TAG;
DKB.n = h => (h && h.dkb && h.dkb.n) || 0;
const stopK = h => { const k = h.ck; return !!k && !k.end && k.s >= 5 && k.s <= 7 || CKB.ban(h); };   // 走到停權：不遞錢、不送案子
DKB.ok = h => !gone(h) && !offline && (h.age || 0) >= 21 && !youth(h) && !h.jl && !h.tag && DKB.n(h) < 6 && (DKB.n(h) !== 5 || typeof FGB === 'undefined' || FGB.done(h)) /* §惡-9：第 5、6 次中間先演「頂罪的人」 */ && !stopK(h) && !(h.dkb && h.dkb.job);
DKB.gap = h => !(h.dkb && h.dkb.last != null) || dk() - h.dkb.last >= GAP;   // 每次至少隔 3 個月
const WARN = [, '', '', '', '這批貨是假的。再這樣下去，大家會叫他一輩子。', '衛兵在查了，下一次可能會被抓。', '這次一定會被抓，而且大家會叫他一輩子。'];

// ================= 每一段演什麼 =================
const mk = (h, t, src, g) => { B(h).job = { w:dk() + 1, src, g:g || 0, t }; };
// 送箱子賺到的錢，記下事務所和他各拿到多少（§惡-9 每月送錢照這個算）
DKB.earn = (h, his, mine) => { if (!(his > 0 || mine > 0)) return; const b = B(h), e = b.earn || (b.earn = { h:0, o:0, n:0 }); e.n++; e.h += Math.max(0, Math.round(his)); e.o += Math.max(0, Math.round(mine)); };
// 那袋錢收下：剛好補上欠他的（賺了多少，做完那件事才算進去）
function takeBag(h){ const P = S.pay, o = P && P.g === S.gen ? Math.round(P.owe || 0) : 0; const j = B(h).job; if (j) { j.eh = o; j.eo = Math.max(0, -S.gold); } if (o > 0) { h.wallet += o; if (typeof wlAdd === 'function') wlAdd(h, 'case', o, '那袋錢發的薪酬'); P.owe = 0; P.oweN = 0; } if (S.gold < 0) S.gold = 0; DKR.clear(h); }
// 同一段時間只做一件：地下商會排著的案子先收掉
const ugOff = () => { S.agTasks = (S.agTasks || []).filter(t => !t.ug || t.last); S.queue = S.queue.filter(t => !t.ug || t.last); };
// 做完一次
function done(h, t){ const b = B(h), j = b.job || {}; b.n = t; b.last = dk(); b.job = null; b.cold = dk() + 3; if (t < 6) b.help = { w:dk() + 2, e:dk() + 10 }; if (t >= 3) b.eye = 1;
  if (j.g) { const his = Math.round(j.g * agShare(j)); S.gold += j.g; finAdd('ag', j.g); payAdd(his); /* 跟其他案子一樣：整筆先進事務所，他那份月結發（方絢 12/20） */ DKB.earn(h, his, j.g - his); } else if (j.eh || j.eo) DKB.earn(h, j.eh, j.eo); infamyAdd(2 + t * 2, '半夜幫人送東西', true); adj('trust', -5); adj('stress', 6); adj('mood', -5); omaAff(-8); logLife(t === 4 ? '在路邊賣了假的鍋子' : t === 3 ? '半夜把小魔物的蛋送了出去' : '半夜幫人送了一箱不能說的東西'); }
const PG = {
  // 有人遞來一袋錢（或一張紙條）
  dko:h => { const b = B(h), t = b.n + 1, ug = !DKR.poor(), ow = Math.round(S.pay && S.pay.g === S.gen && S.pay.owe || 0) > 0, amt = ug ? 500 + t * 150 : DKR.owe(), get = ug ? `做完給 ${fmt(amt)} 金。` : `這袋錢剛好補上${ow ? '欠他' : '事務所欠'}的 ${fmt(amt)} 金。`;
    return { n:'暗處的人', at:'晚上・酒館後面', ats:{ gq:'晚上・廣場', he:'晚上・事務所' }, seq:(t === 5 ? [nar('gq', {}, '衛兵在廣場上一個一個問人。', { min:1500 }), np('gq', {}, '衛兵', 'n衛兵_查', { r0:1700 })] : []).concat([nar('hd', { st:0, np:ug ? 1 : 0 }, ug ? '酒館後面的暗處，有人遞來一張紙條。|摺得很小，看不到寫了什麼。' : '酒館後面的暗處，有人遞來一袋錢。|袋子垂得低低的，看起來很重。', { min:2300 }), np('hd', { st:1, np:ug ? 1 : 0 }, WHO, t === 4 ? 'n收錢人_第四次前' : t === 6 ? h.fg && h.fg.ch > 0 ? 'n收錢人_頂罪後' : 'n收錢人_第六次前' : ug ? 'n收錢人_紙條' : 'n收錢人_遞錢')]),
      ask:{ sc:'hd', c:{ st:1, np:ug ? 1 : 0 }, t:`${get}之後要幫他們做一件事。他會不高興，村裡會有人傳。${WARN[t] || ''}`, o:[opt('hand', ug ? '接下' : '收下'), opt('back', ug ? '不接' : '不收')], two:t === 6 ? [0, '再按一次才算。真的要？'] : null },
      pick:i => { S.dkAsk = null; b.ugO = 0; if (i) { b.no = (b.no || 0) + 1; if (ug) ugSkipped({ n:'紙條上的事' }); adj('trust', 3); return [me('hd', { st:3, np:ug ? 1 : 0 }, '乙不收', { min:900 })]; }
        mk(h, t, ug ? 'ug' : 'bag', ug ? amt : 0); ugOff(); if (!ug) takeBag(h); adj('trust', -3); adj('stress', 4); return ug ? [nar('hd', { st:2, np:1 }, '你把紙條收了起來。', { min:1600 }), me('hd', { st:2, np:1 }, '乙接下', { r0:3000 })] : [nar('hd', { st:2 }, '你收下了。那隻手縮回暗處。|很重。不用數也知道，剛剛好夠。', { min:1900 }), nar('he', {}, ow ? '薪水發完了，桌上只剩一個空袋子。|你以為他會高興的。' : '帳補上了，桌上只剩一個空袋子。|你以為自己會鬆一口氣的。', { min:900 }), me('he', {}, '乙收下')]; },
      end:() => { const j = b.job; ev(j ? 'warn' : '', '暗處的人', j ? `${ug ? '你接下了一件不能說的案子' : ow ? `那袋錢補上了${h.name}的薪水` : '那袋錢補上了事務所的帳'}。下週他們會送東西來` : `你沒有${ug ? '接' : '收'}。${h.name}鬆了一口氣`); } }; },
  // 去做那件事
  dkj:h => { const b = B(h), t = b.n + 1, X = { must:1, n:'半夜的箱子', at:'半夜・村外的路上', ats:{ hd:'晚上・酒館後面', hc:'半夜・村外的路上' } }, ag = t === 3 && (b.fin === 1 || b.fin === 2) ? b.fin : 0 /* §惡-8-2 上次打開是蛋，退回去（1）或交給公會（2）：這次他認得（先記下來，選了以後 b.fin 會換成這次的） */, box = [nar('hd', { st:0, bx1:1 }, ag ? '約好的那件事來了。|又是一個箱子。跟上次那個一樣大。' : '約好的那件事來了。|是一個箱子。', { min:2300 }), np('hd', { st:1, bx1:1 }, WHO, ag ? 'n收錢人_又送箱子' : 'n收錢人_送箱子')];
    if (t <= 2) return Object.assign(X, { seq:box.concat([nar('hc', {}, '他抱著箱子，一個人往村外走。|走了一段路，他把箱子抱得更緊了。', { min:[1800, 3200] }), nar('hc', { back:1 }, '天快亮的時候，他才走回來。|他沒有說去了哪裡。', { min:2600 }), me('hc', { back:1 }, '乙冷淡', { r0:6200 })]), end:() => { done(h, t); ev('warn', '半夜的箱子', `${h.name}把箱子送到了。他沒有說裡面是什麼`); } });
    if (t === 3) return Object.assign(X, { n:'還在動的箱子', seq:box.concat([nar('hc', {}, ag ? '走到一半，箱子輕輕跳了一下。|這次，他沒有以為是自己手抖。' : '走到一半，箱子輕輕跳了一下。|他以為是自己手抖。然後，它又跳了一下。', { min:[1800, 3000] }), nar('d3a', {}, ag ? '他打開箱子。|又是小魔物的蛋，還是熱的。|這還是禁止買賣的。' : '他打開箱子。|裡面是小魔物的蛋，還是熱的。|這是禁止買賣的。', { min:[1700, 3200] }), me('d3b', {}, ag === 1 ? '乙3又退' : ag === 2 ? '乙3又公' : '乙3問')]), ask:{ sc:'d3b', c:{}, t:'送過去，就是走私。', o:[opt('bag', '送過去'), opt('back', '退回去，不做了'), opt('hand', '交給公會')] },
      pick:i => { b.fin = i; if (!i) { done(h, 3); return [me('d3b', { ch:0, st:1 }, '乙3送'), nar('d3b', { ch:0 }, '他抱著箱子往前走，沒有回頭。', { min:4300 })]; } const g = b.job && b.job.g; b.job = null; b.last = dk(); adj('trust', 7); adj('mood', 6); if (i === 2) affAdd('guild', 5); S.ugPr = { k:'sign', g:prkCap(300), st:6, w:dk() + 1, bag:1 }; logLife((ag === i ? '又' : ag ? '這次' : '') + (i === 1 ? '把小魔物的蛋退了回去' : '把小魔物的蛋交給公會')); return [me('d3b', { ch:i, st:1 }, i === 1 ? '乙3退回' : ag === 2 ? '乙3又去公會' : '乙3公會'), nar('d3b', { ch:i }, i === 1 ? '你們往回走。箱子好像輕了一點。' : '你們往公會走。箱子裡安安靜靜的，好像睡著了。', { min:4300 })]; },
      end:() => ev(b.fin ? 'good' : 'warn', '還在動的箱子', b.fin ? `${h.name}${ag ? '這次也' : ''}沒有把蛋送出去。對方不太高興` : `${h.name}把蛋送了出去，回來以後一直看著門口`) });
    if (t === 4) return Object.assign(X, { n:'路邊的鍋子', at:'白天・隔壁村路邊', ats:{ hd:'白天・酒館後面' }, seq:[np('hd', { st:1, bx1:1, dy:1 }, WHO, 'n收錢人_送鍋子'), nar('d4s', {}, '他在隔壁村的路邊賣鍋子。鍋子擦得很亮。|有人跟他說謝謝。他不敢看那個人。|那些鍋子是假的。', { min:[900, 3200, 5600] }), me('d4s', {}, '乙冷淡', { r0:6000 })], end:() => { done(h, 4); b.pot = dk() + 1; ev('warn', '路邊的鍋子', `${h.name}把那批假的鍋子賣掉了，有一個是阿婆買的`); } });
    if (t === 5) return Object.assign(X, { seq:box.concat([nar('hc', { hi:1 }, '遠遠看得到衛兵的燈籠。|他不敢走大路，繞了好大一圈。', { min:3400 }), nar('hc', { hi:1, back:1 }, '天快亮的時候，他才走回來。', { min:2600 }), me('hc', { back:1 }, '乙冷淡', { r0:6200 })]), end:() => { done(h, 5); ev('warn', '衛兵在查', `${h.name}繞路才避開衛兵。衛兵還在查`); } });
    return Object.assign(X, { n:'有人敲門', at:'半夜・事務所', seq:box.concat([nar('hc', { hi:1 }, '他抱著箱子走出去。|衛兵的燈籠，一直跟著他。', { min:[1500, 3200] }), nar('d6', { p:0 }, '他剛回來，還沒坐下。|有人敲門。', { min:[1700, 4000], sfx:'ui_ask', sfxI:1 }), np('d6', { p:0 }, '衛兵', 'n衛兵_敲門', { r0:4200 }), me('d6', { p:1 }, '乙6來找我', { min:2600 })], h.fg && h.fg.ch > 0 ? [me('d6', { p:1 }, '頂上次也是我', { r0:3000 })] : []), ask:{ sc:'d6', c:{ p:1 }, t:'他回頭看你。', o:[opt('go', '陪他走到村口'), opt('hand', '請衛兵讓他穿件外套'), opt('back', '站著不說話')] },
      pick:i => { done(h, 6); jail(h); b.ch6 = i; adj('trust', i === 2 ? -2 : 3); return (i === 2 ? [Object.assign(ckHush('你'), { s:'d6', c:{ p:1 } })] : []).concat(i === 1 ? [np('d6', { p:2, ch:1 }, '衛兵', 'n衛兵_外套', { min:1500 }), me('d6', { p:2, ch:1, hf:1 }, '乙6外套', { r0:1600, min:1500 })] : [me('d6', { p:2, ch:i, hf:1 }, i ? '乙6不說話' : '乙6陪到村口', { min:3000 })]).concat([me('d6', { p:2, ch:i, hf:1 }, '乙6回頭', { r0:3000, min:1500 }), nar('d6', { p:2, ch:i }, '燈籠越走越遠。|他被關 1 個月。每週可以去看他一次。', { r0:i === 1 ? 3000 : 1480, min:3000 })]); },
      end:() => ev('bad', '被帶走了', `衛兵把${h.name}帶走了，要關 1 個月。每週可以去看他一次`) }); },
  // 第 4 次做完，下一週早上
  dkp:h => { const b = B(h), g = Math.min(FAKE, Math.max(0, Math.floor(S.gold))); return { n:'壞掉的鍋子', at:'早上・事務所門口', seq:[nar('d4', { m:'in' }, '阿婆站在門口，手上拿著一個鍋子。|鍋子才剛買，已經破了一個洞。', { min:1900 }), me('d4', {}, '乙4看到'), np('d4', {}, '阿婆', 'n阿婆_問')], ask:{ sc:'d4', c:{}, t:'她沒有罵人，只是看著他。', o:[opt('hand', g ? `賠她一個新的・${g} 金` : '賠她一個新的'), opt('say', '陪他一起道歉'), opt('back', '說不知道')] },
      pick:i => { b.pot = 0; b.oma = i === 2 ? 'no' : 'ok'; if (i === 0) { S.gold -= g; if (g) finEv(-g, '賠阿婆一個鍋子'); } omaAff(i === 2 ? -100 : 14); adj('trust', i === 2 ? -4 : 5); if (i < 2) { b.cold = 0; } logLife(['賠了阿婆一個新的鍋子', '為了假的鍋子跟阿婆道歉', '跟阿婆說不知道鍋子的事'][i]);
        return i === 0 ? [np('d4', { ch:0 }, '阿婆', 'n阿婆_賠了', { min:1500 }), me('d4', { ch:0 }, '乙4賠', { r0:1500 })] : i === 1 ? [me('d4', { ch:1 }, '乙4道歉', { min:1200 }), np('d4', { ch:1 }, '阿婆', 'n阿婆_聽道歉', { r0:1200 })] : [np('d4', { ch:2 }, '阿婆', 'n阿婆_不知道'), nar('d4', { ch:2, off:1 }, '她抱著鍋子，慢慢走回去了。|走得那麼慢，你還來得及說實話。|你沒有說。', { min:[700, 2000, 3600] }), me('d4', { ch:2, off:1 }, '乙4不知道', { r0:5000 })]; },
      end:() => ev(b.oma === 'no' ? 'warn' : 'good', '壞掉的鍋子', b.oma === 'no' ? '阿婆之後都不跟他說話了' : '阿婆願意再相信他一次') }; },
  // 陪他去幫忙
  dkh:h => { const b = B(h), no = b.oma === 'no' || h.tag ? 1 : 0; return { n:'幫忙搬東西', at:no ? '村民家門口' : '阿婆家門口', seq:[nar('hp', { no }, no ? '你陪他去幫村民搬東西。|一開始誰都沒說話。搬著搬著，他的頭抬起來了。' : '你陪他去幫阿婆搬東西。|一開始誰都沒說話。搬著搬著，他的頭抬起來了。', { min:3000 }), me('hp', { no, ok:1 }, '乙去幫忙')], end:() => { b.help = null; b.cold = 0; b.eye = 0; if (h.tag) { h.tag.help++; if (!h.tag.ok && h.tag.help < 3) b.help = { w:dk() + 10, e:dk() + 40 }; }   /* 有牌子的：隔一陣子再去，做滿 3 次 */ if (!no) omaAff(12); adj('trust', 6); adj('mood', 8); adj('stress', -8); logLife('去幫村民搬東西，心裡舒服多了'); ev('good', '幫忙', `你陪${h.name}去幫忙。他又願意多說幾句話了`); } }; },
  // 阿婆搬走了
  dkc:h => ({ n:'空的椅子', at:'傍晚・阿婆家門口', seq:[nar('ch', {}, '阿婆的椅子還在門口。她常常坐在這裡。|現在上面只放著一張字條。', { min:1900 }), Object.assign(np('ch', {}, '字條', 'n阿婆_字條'), {}), me('ch', {}, '乙阿婆搬走', { r0:1900, tn:'sad' }), ckHush('你')], end:() => { B(h).chair = 0; adj('mood', -6); logLife('阿婆搬走了，門口的椅子還在'); ev('', '空的椅子', '阿婆搬走了。門口那張椅子一直空著'); } }),
  // 有人替他說話
  dkg:h => ({ n:'有人替他說話', at:'廣場', seq:[nar('o2', { no:omaNo(h) }, '又有人提起以前的事。大家看了他一眼。', { min:2000 }), nar('o2', { ok:1, no:omaNo(h) }, '這次，有個村民站了出來。', { r0:2200, min:3300 }), np('o2', { ok:1, no:omaNo(h) }, '村民', 'n村民_替他說話', { r0:3400 }), me('o2', { ok:1, no:omaNo(h) }, '乙改了', { r0:3400 }), nar('o3', { n1:h.title || jobName(h), ok:1 }, '那個稱號還在。旁邊多了一句：「後來他改了」。', { min:2200 })], end:() => { h.tag.ok = 1; adj('trust', 6); adj('mood', 14); logLife('村民說，後來他改了'); ev('good', '後來他改了', `稱號擦不掉，可是大家不再停下來看${h.name}了`); } }),
  // ----- 關著的時候 -----
  jv:h => { const J = h.jl, k = Math.min(3, J.v + 1), late = J.miss > 0; return { must:0, n:'隔著欄杆', at:'村外的牢房', seq:[nar('jl', { m:'in', dy:1 }, '衛兵開了外面的門，讓你進去。|你的腳步聲，聽起來好大聲。', { min:1600 }), me('jl', { dy:1 }, late ? '乙牢沒來' : '乙牢' + k)], ask:{ sc:'jl', c:{ dy:1 }, t:'欄杆外面有一張小凳子。', o:[opt('say', '跟他說村子裡的事'), opt('bag', '把便當遞進去'), opt('back', '陪他坐一下')] },
      pick:i => { J.v++; J.vw = dk(); J.miss = 0; adj('trust', 3); adj('stress', -6); adj('mood', 5); return [nar('jl', { dy:1, ch:i }, ['你跟他說，最近村子裡發生了什麼事。|他聽得很認真，一句都沒有漏掉。', '你把便當從欄杆中間遞進去。|還是熱的。', '你坐在外面，什麼都沒說。|過了很久，他才開口。'][i], { min:1700 }), me('jl', { dy:1, ch:i }, ['乙牢村子', '乙牢便當', '乙牢坐'][i], { r0:1700 })]; }, end:() => ev('', '去看他', `你去看了${h.name}。${left(h)}`) }; },
  // 出來那天
  jo:h => { const J = h.jl, no = omaNo(h); return { must:1, n:'出來那天', at:'牢房門口', ats:{ o2:'廣場', ff:'事務所門口' }, seq:[nar('o1', { m:'in' }, '你在門口等他。|門開了。他過了一下，才看到你。', { min:3300 }), np('o1', {}, '衛兵', 'n衛兵_放人'), me('o1', {}, J.v ? '乙出來' : '乙出來沒去過'), nar('o2', { m:'in', no }, '走回村子的時候，大家還在聊天。|看到他，聲音就停了。', { min:2200 }), np('o2', { no }, '村民', 'n村民_叫他', { r0:2200 }), me('o2', { no }, '乙稱號', { r0:2200 }), ckHush('你'), nar('o3', { n1:h.title || jobName(h), self:selfOf(h) }, `他的名字旁邊，多了一塊深色的牌子：「${TAG}」。這塊擦不掉。${selfOf(h) ? '旁邊寫著：「他自己說出來的」。' : ''}`, { min:1700 })].concat(selfOf(h) ? FGB.bread(h) : []), end:() => free(h) }; },
};
const selfOf = h => h.fg && h.fg.ch === 0 ? 1 : 0;   // §惡-9 自己去說的
const omaNo = h => (h.dkb && h.dkb.oma === 'no') || S.dkChair ? 1 : 0;
const prkCap = g => Math.min(g, 300 + 100 * rankOf(), Math.max(0, Math.floor(S.gold * .1)));   // 惡作劇花錢的上限：不超過手上的一成
DKB.cap = prkCap;
DKB.PG = PG;
['dko', 'dkj', 'dkp', 'dkh', 'dkc', 'dkg'].forEach(k => { CKB.PG[k] = PG[k]; });
Object.assign(CKB.OPN, {
  dko:{ h:[20, 23], l:'……酒館後面好像有人。', e:'緊張' }, dkj:{ l:'……我出去一下。', e:'無言' }, dkp:{ h:[6.3, 10], m:1, l:'老闆……阿婆在門口。', e:'緊張' },
  dkh:{ h:[8, 20], l:'老闆，你陪我去一個地方好不好？', e:'想到了' }, dkc:{ h:[16, 20], l:'……阿婆家怎麼沒有開燈？', e:'疑惑' }, dkg:{ h:[8, 20], l:'老闆，廣場那邊好像在說我。', e:'緊張' } });
Object.defineProperty(CKB.OPN.dkj, 'h', { get:() => S && DKB.n(H()) === 3 ? [7, 17] : [20.5, 23.2] });   // 第 4 次是白天去賣鍋子
// 這週輪到哪一件（別的都沒有才輪到）
// 他被帶走以前，先等這些大事過去：怪物潮、報名了的武鬥大會、正要演的大事、約好的婚事
const busy = () => !!(S.defPend || S.defAsk === dk() || S.defWait != null || S.tour || S.tourShow || (S.f4P || []).length || (S.lfeQ || []).length || S.cb && S.cb.st === 'yes' || H().wedOn || H().wedGo || S.rv || S.defPrep || S.defNext != null && S.defNext - S.day <= 1);
const more = h => { const b = h.dkb; if (gone(h) || h.jl) return null;
  if (b) { if (b.pot && dk() >= b.pot) return 'dkp'; if (b.job && dk() >= b.job.w) return b.n < 5 || wkOf() <= 2 && !busy() ? 'dkj' : null; }   // 第 6 次只在第 1、2、3 週的前面做：關滿 4 週，出來那天不碰到換月
  if (DKB.ok(h) && DKB.gap(h)) { if (S.dkAsk != null) { if (DKR.poor() && dk() - S.dkAsk <= 3) return 'dko'; S.dkAsk = null; } if (b && b.ugO && S.underworld && !DKR.poor()) return 'dko'; }
  if (b && b.chair && dk() >= b.chair) return 'dkc'; if (h.tag && !h.tag.ok && S.day - h.tag.d >= 12 && h.tag.help >= 3) return 'dkg';
  if (b && b.help && !b.job) { if (dk() > b.help.e) b.help = null; else if (dk() >= b.help.w) return 'dkh'; } return null; };
CKB.more = more;

// ================= 關 1 個月 =================
DKB.away = h => !!(h && h.jl);
function jail(h){ h.jl = { d0:dk(), v:0, vw:-1, miss:0, out:0, lv:h.lv }; h.dkb.job = null; h.dkb.help = null; h.dkb.ugO = 0; S.dkAsk = null; S.underworld = 0; S.ugSkip = 0; S.quitAfter = 0; S.ugPr = null; S.agTasks = (S.agTasks || []).filter(t => !t.ug);
  const jobN = () => S.queue.filter(x => x.kind === 'offer' || x.kind === 'ag').length, Q = jobN(); S.queue = S.queue.filter(x => x.story); if (h.offMis && !h.offMis.o.story) h.offMis = null; if (h.mission) misPark(h); if (h.offMis && !h.offMis.o.story) h.offMis = null; S.qKey = S.queue.map(x => x.id).join(','); if (Q > jobN()) ev('', '委託退回', `公會先退掉 ${Q - jobN()} 件答應的委託，不算違約`);
  if (h.campOut && typeof campEnd === 'function') campEnd(h); h.target = null; h.fighting = false; h.leg = null; h.wish = null; h.goneDays = 5; h.letter = h.search = 0; setAct('gone'); h.alpha = 0; h.x = h.tx = GX; h.y = h.ty = GY; if (V) V.inside = null;
  if (h.dkb.oma === 'no' && !selfOf(h)) omaOut(h); }   // §惡-9 自己去說的：阿婆不搬走
DKB.jail = jail; DKB.busy = busy; DKB.stopK = stopK;
// 說過「不知道」又走到這裡：阿婆搬走，椅子留在門口（下一代也還在）
function omaOut(h){ const n = CKB.oma(); if (n && (n.id === h.partner || typeof famParent === 'function' && famParent(h, n.id))) return;   // 剛好是他的家人就不搬
  S.dkChair = n ? n.id : 1; if (n) { n.alive = false; n.gone = 'moved'; } h.dkb.chair = dk() + 7; }
// 時間到：先記著，等你回來、換月那週過了才演
{ const g0 = goneReturn; goneReturn = function(){ const h = H(); if (h && h.jl) { h.jl.out = 1; h.goneDays = 1; if (h.act !== 'gone') setAct('gone'); h.alpha = 0; return; } return g0.apply(this, arguments); }; }
// 關著的時候不會受傷、不會生病，也不會被別的事帶走；還要關幾週照被帶走那週算
const hold = p => { const h = S && H(); if (!h || !h.jl || gone(h)) return; h.bedDays = h.visit = h.privDays = h.strikeDays = h.slackDays = h.trainDays = 0; h.hw = null; h.mission = null; h.campOut = null; const n = 5 - (dk() - h.jl.d0); if (n <= 0) h.jl.out = 1; h.goneDays = Math.max(1, n) + (p || 0); if (h.act !== 'gone') setAct('gone'); h.alpha = 0; h.x = h.tx = GX; h.y = h.ty = GY; };
{ const f0 = dayStart; dayStart = function(){ hold(9); const r = f0.apply(this, arguments); hold(); return r; }; }
// 他不在，村子的大事（怪物潮預告、流行病、每月的安排、大事對話、分部的人來問）等他回來再說
{ const w = f => function(h){ if (H() && H().jl) return; return f.apply(this, arguments); }; lifeTick = w(lifeTick); lateTick = w(lateTick); defenseTick = w(defenseTick); defWaitTick = w(defWaitTick); viceTick = w(viceTick); bigQueue = w(bigQueue); cbAsk = w(cbAsk); scandalTick = w(scandalTick); lifeHour = w(lifeHour); allowTick = w(allowTick); hcTick = w(hcTick); }
{ const f0 = injure; injure = function(){ if (H() && H().jl) return; return f0.apply(this, arguments); }; }
{ const f0 = plagueHit; plagueHit = function(h){ if (h && h.jl) return; return f0.apply(this, arguments); }; }
function free(h){ if (S.defNext != null && !S.defPrep && S.defNext - S.day < 2) S.defNext = S.day + 2;   // 關著時錯過了怪物潮的預告：往後延，出來後先預告再來
  const v = h.jl.v; h.jl = null; h.goneDays = 0; h.gNote = null; h.alpha = 1; h.x = h.tx = GX; h.y = h.ty = GY; h.awayLast = S.day; setAct('idle'); trReset(VD.office); h.tag = { d:S.day, help:0 }; if (selfOf(h)) { h.tag.self = 1; h.fg.end = 1; } if (h.dkb.oma !== 'no') omaAff(4); h.dkb.cold = v >= 2 ? 0 : dk() + (v ? 2 : 4); h.dkb.help = { w:dk() + 2, e:dk() + 30 }; h.dkb.eye = 0; adj('trust', v ? 2 + v * 2 : -6); logLife('關了一個月，出來了'); ev('warn', '出來那天', `你接${h.name}回到村子。村民開始叫他「${TAG}」`); refreshOffers(); }
const left = h => { return `再 ${Math.max(1, Math.min(4, h.goneDays))} 週就出來了`; };
DKB.left = left;
DKB.canSee = h => !!h && !!h.jl && !h.jl.out && dk() > h.jl.d0 && h.jl.vw !== dk() && h.jl.v < 4;
DKB.see = () => { const h = H(); if (!DKB.canSee(h) || offline || S.agOut) return; const hr = hourOf(); if (hr < 7 || hr >= 21) return toast('牢房晚上不開門，白天再去看他'); closeMission(); setTimeout(() => { if (DKB.canSee(H())) run('jv'); }, 80); };
// 每週問一次要不要去看他；說不去的，鈴鐺還留著一條
function askSee(h){ h.jl.aw = dk(); openPop(`<div class="f16">${esc(h.name)}被關著，${left(h)}。這週可以去看他一次。</div><div class="bzbt" style="margin-top:12px"><button class="pb au" id="dkSee">去看他</button><button class="pb" id="dkNoSee">這週不去</button></div>`, '去看他', '心願', 0, 1); const a = document.getElementById('dkSee'), b = document.getElementById('dkNoSee'); if (a) a.onclick = DKB.see; if (b) b.onclick = () => closeMission(); }
function run(k){ const h = H(), D = PG[k](h); D.id = 'dk_' + k; const e0 = D.end; D.end = () => { CKB.missClr(k); if (e0) e0(); renderAll(); }; D.quit = () => { if (CKB.OPN[k]) CKB.missSet(k); /* 自己演的那兩段中途關掉：也留一條待辦（crook.js） */ }; return ckPlay(D); }
DKB.run = run;
// 收了錢、接了紙條，「！」一直沒有點：不能一直欠著，過一週就直接演（阿婆拿鍋子來問的也是）
function late(h){ const b = h.dkb, hr = hourOf(), k = b && b.pot && dk() > b.pot ? 'dkp' : b && b.job && dk() > b.job.w ? 'dkj' : null, O = k && CKB.OPN[k]; if (!O || CKB.more(h) !== k || wkOf() === 0 || S.ckEw === dk() || hr < O.h[0] + .4 || hr >= O.h[1] || heroMap(h) !== 'vil' || !CKB.okH(h) || CKB.later(h) || S.agOut || S.tut && S.tut.on && (S.tut.line || S.tut.fk) || ckPageOn() || hidOpening() || !crisFree() || sleeping()) { T0 = 0; return; } if ((T0 += 500) < 1500) return; T0 = 0; apStory('bag', O.w ? '……老闆，有人來找你。' : O.l, () => { S.ckEw = dk(); run(k); }); }   // §K3-1-4 先冒「！」
let T0 = 0;
function tick(){ if (!S || !S.hero || offline || performance.now() < 8000) { T0 = 0; return; } const h = H(); if (gone(h)) { T0 = 0; return; } if (h.tag || h.dkb) shy(h); const J = h.jl; if (!J) { late(h); return; } if (h.act !== 'gone' || h.bedDays > 0) hold();
  if (J.wk !== dk()) { if (J.wk != null && dk() > J.d0 + 1 && J.vw !== J.wk && J.wk > J.d0) J.miss++; J.wk = dk(); }
  if (S.tut && S.tut.on && (S.tut.line || S.tut.fk) || ckPageOn() || hidOpening() || !crisFree() || S.agOut || wkOf() === 0 && J.out) { T0 = 0; return; }
  const hr = hourOf(); if ((T0 += 500) < 1500) return; if (J.out) { if (hr >= 7 && hr < 20) { T0 = 0; apStory('jo', '', () => run('jo')); } return; }   /* §K3-1-4 他還在牢裡，不說話，只冒「！」 */
  if (DKB.canSee(h) && J.aw !== dk() && hr >= 8.5 && hr < 20 && !S.agOut) { T0 = 0; askSee(h); } }
setInterval(() => { try { tick(); } catch (e) { if (!DKB.err) { DKB.err = 1; console.error(e); } } }, 500);
// 左上小格子和狀態列：在牢裡
{ const c0 = pipCtx; pipCtx = function(h){ return h && h.jl ? { k:'dkjl' } : c0.apply(this, arguments); }; }
{ const c0 = pipCap; pipCap = function(h, c){ return c && c.k === 'dkjl' ? h.jl && h.jl.out ? `${h.name}在等你去接他` : `${h.name}在牢裡，${left(h)}` : c0.apply(this, arguments); }; }
PIP_DRAW.dkjl = function(h, now){ const q = (x, y, w, k, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, k); }; q(0, 0, 100, 60, '#5e5c6c'); for (let y = 0, r = 0; y < 44; y += 9, r++) for (let x = -(r % 2) * 9; x < 100; x += 18) { q(x, y, 17, 8, (x * 7 + r * 13) % 5 ? '#696778' : '#757385'); } q(0, 44, 100, 16, '#4a4858'); q(0, 44, 100, 2, '#3f2631');
  q(64, 6, 20, 14, '#3f2631'); q(66, 8, 16, 10, isNight() ? '#2c3260' : '#a8d8f4'); [70, 77].forEach(x => q(x, 8, 2, 10, '#3f2631')); ctx.save(); ctx.globalAlpha = .12; q(60, 20, 26, 26, '#ffffff'); ctx.restore(); q(22, 41, 38, 6, '#3f2631'); q(24, 41, 34, 3, '#a8743c');
  drawSprite(ctx, h, 40, 43, false, now, { moving:false, noEmo:true, crouch:true, expr:'sad' }); for (let x = 4; x < 100; x += 16) { q(x - 1, 0, 6, 60, '#3f2631'); q(x + 1, 0, 2, 60, '#a8b0c0'); } if (Math.floor(now / 4000) % 2) emoAt(h.jl && h.jl.out ? '緊張' : '沮喪', 42, 20, now); };
const isNight = () => hourOf() >= 19 || hourOf() < 6;

// ================= 自己找的案子（地下商會）也算次數 =================
// 第 1、2 次照原本五種案子；第 3 次以後改由暗處的人遞紙條；每次至少隔 3 個月
DKB.ugPush = h => { if (!h || h.tag || h.jl || (h.age || 0) < 21 || DKB.n(h) >= 6) return true; if (h.dkb && h.dkb.job) return true; if (DKB.n(h) >= 2) { B(h).ugO = 1; return true; } return !DKB.gap(h); };
DKB.ugDone = (h, o) => { if (!h || o.last || h.tag || h.jl) return; const b = B(h); if (b.n >= 2) return; o.dkE = 1; b.n++; b.last = dk(); if (offline) return; b.cold = dk() + 3; b.help = { w:dk() + 2, e:dk() + 10 }; };
// 阿婆搬走以後，門口那張椅子一直空著（下一位勇者也看得到）
DKB.chair = () => { if (!S.dkChair) return; const b = VSLOTS.find(b => b.k === 'house'); if (!b) return; const x = Math.round(b.door + 20), y = V_BASE + VOFF[b.t] + 6, q = (dx, dy, w, k, c) => { ctx.fillStyle = c; ctx.fillRect(x + dx, y + dy, w, k); };
  q(-1, 0, 14, 1, 'rgba(0,0,0,.2)'); q(-1, -16, 14, 10, '#3f2631'); q(-2, -9, 16, 7, '#3f2631'); q(-2, -4, 7, 5, '#3f2631'); q(7, -4, 7, 5, '#3f2631'); q(1, -14, 10, 6, '#b87a44'); q(1, -14, 10, 1, '#e8b880'); q(4, -13, 1, 5, '#7d4a30'); q(7, -13, 1, 5, '#7d4a30'); q(0, -7, 12, 3, '#a8683a'); q(0, -7, 12, 1, '#e0a468'); q(0, -4, 3, 3, '#8a5230'); q(9, -4, 3, 3, '#8a5230'); };

// ================= 冷淡、村民停一下 =================
// 做完那幾週只回一兩個字
{ const c0 = chatter; chatter = function(){ const h = H(); if (h && h.dkb && dk() < (h.dkb.cold || 0)) { say(L('乙冷淡')); return; } return c0.apply(this, arguments); }; }
DKB.cold = h => !!(h && h.dkb && dk() < (h.dkb.cold || 0));
const isOma = n => { const o = CKB.oma(); return !!o && !!n && o.id === n.id; };
DKB.shy = n => { const h = H(); return !!(h && h.dkb && !h.jl && !S.dkChair && isOma(n) && (DKB.cold(h) || h.dkb.oma === 'no')); };   // 阿婆看到他會繞路
// 村民看到他，先停一下（map.js drawVillage 叫；改過以後不再停）
const ST = new Map();
DKB.stare = (n, p, hv, now) => { const h = H(); if (!h || !h.tag || h.tag.ok || h.jl || hv == null || youth(n) || n.id === h.partner || n.aff >= 70) return false; const s = ST.get(n.id) || { t:-1e9 }; if (Math.abs(p.x - hv) < 34 && now - s.t > 16000) { s.t = now; ST.set(n.id, s); if (now - (DKB.saidT || -1e9) > 90000 && !BUB.cur) { DKB.saidT = now; if (chance(.4)) setTimeout(() => { if (H() === h && !offline && heroMap(h) === 'vil') say(L('乙停一下')); }, 2600); } } return now - s.t < 1700; };
// 第 3 次以後：在村子裡站著的時候，常常回頭看
let EY = 0;
function shy(h){ if (!h.dkb || !h.dkb.eye || h.jl || heroMap(h) !== 'vil' || V.inside || V.mv) return; const now = performance.now(); if (now - EY > 21000) EY = now; }
DKB.look = now => EY && now - EY < 1500;
{ const p0 = CKB.brPose; CKB.brPose = h => { const r = p0(h); if (r || !DKB.look(performance.now()) || !h.dkb || !h.dkb.eye) return r; return { left:Math.floor((performance.now() - EY) / 500) % 2 === 0 }; }; }

// ================= 有些村民的委託寫「想找別人」（公會的照常，不會少） =================
const NOH = ['搬新家，要找人搬箱子', '找人照顧小雞', '倉庫要修門', '找人陪爺爺散步', '送一籃蛋去隔壁村', '菜園的籬笆倒了'];
DKB.noHim = h => { if (!h || !h.tag || h.tag.ok || h.jl) return ''; const L = [0, 1].slice(0, 1 + S.day % 2).map(i => { const v = S.npcs.filter(n => n.alive && !n.gone && !n.far && n.role === 'villager'), n = v.length ? v[(S.day * 7 + i * 3) % v.length] : null; return [NOH[(S.day * 5 + i * 2) % NOH.length], n ? n.name : '村民']; });
  return L.map(([t, w]) => pgLn('', { c:'dkNo', pic:IC('任務', 2), n:esc(t), s:`${esc(w)}貼的`, tg:pgTg('想找別人', 'r') })).join(''); };
// ================= 稱號 =================
DKB.tag = (t, cls = '') => t ? `<span class="dkRow"><span class="pb ns dkTag ${cls}">${TAG}</span>${t.ok || t.self ? `<small class="dkOk">${t.ok ? t.self ? '自己說出來，後來也改了' : '後來他改了' : '他自己說出來的'}</small>` : ''}</span>` : '';
DKB.endW = t => t.ok ? '大家後來記得的，是他幫過誰' : t.self ? '他做錯過，也自己說了出來' : '到最後，還是有人那樣叫他';
{ const f0 = favorDone; favorDone = function(o, ok){ const h = H(); if (ok && h && h.tag) h.tag.help = (h.tag.help || 0) + 1; return f0.apply(this, arguments); }; }
})();
