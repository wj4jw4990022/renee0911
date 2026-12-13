// 勇者經紀人 · kid.js：v21.57（開發者 12/13「可以」，台詞 docs/台詞/08_孩子寄信回家.md）
// 勇者的孩子滿 20 歲出去闖蕩：出門道別 → 大約三個月寄一封信給勇者 → 偶爾回家住幾天 → 勇者退下來時，處得好的回來接班、很少理他的只寄祝福
// 看過就好的信：勇者嘀咕一句，整封收在紀錄的「信」，可以回一句。要東西、出事了：他頭上冒「？」，點了才說；沒點照他的個性決定
// 全部存在 h.child：out 哪個月出門、ka 跟家裡多親、last 上一封哪個月、sn 寄過哪些、pre 下一封開頭、rp 孩子的回信、say 他隔天要說的、q 等著問你的、home 回家住
'use strict';
const KID_OUT = 20, KID_BACK = 55;
const kidPa = h => h.sex === 'f' ? '媽' : '爸';
const kidP = c => ({ id:'kid', seed:sprSeed(c), name:c.name, sex:c.sex, age:Math.floor(kidAge(c)), role:'ret', title:'出外闖蕩的孩子' });
const kidLv = c => Math.min(14, 4 + Math.floor((S.day - c.out) / 3));   // 在外面學到的本事
const kidAt = h => !!h && !!h.child && h.child.out != null ? h.child : null;
const KID_L = {
  first:['我到了。路上很順利，只迷路兩次。床有點硬，飯還可以。不用擔心。你偷塞在我包包裡的藥水，我看到了。一共六瓶，好重。'],
  calm:['我很好。今天打倒三隻史萊姆。其實是兩隻，有一隻是自己跑掉的。', '這裡的人聽說我是{勇者}的孩子，都叫我打給他們看。我打了。他們說還好。', '我學會煮湯了。第一鍋倒掉，第二鍋也倒掉，第三鍋有喝完。', '這裡下雨下了好幾天。我有穿暖，也有把襪子晾乾。你以前一直唸的，我都有做。',
    '我今天才知道，你以前每天回家還陪我玩，是很累的事。我打完怪只想睡覺。', '今天有個小孩問我，當勇者要先學什麼。我說先學會跑。是你教我的。', '同隊的人問我，晚上睡覺為什麼要把劍放在左邊。我說我家都這樣。原來別人家不是。', '幫我跟老闆問好。他一定還是老樣子，不用問也知道。'],
  money:['這是我第一次自己賺的錢，{錢}金。你拿去買好吃的，不要存起來。', '這個月接到好委託，寄{錢}金回家。我有留飯錢，真的有。', '寄{錢}金給你。小時候打破的那個花瓶，我賠你。'],
  gift:['這裡的糖很有名，寄一包給你。有一顆是我先試吃的，所以少一顆。', '天氣變冷了，寄一條圍巾給你。是我自己做的，洞是本來就有的。', '寄兩瓶藥水給你。比你塞給我的少，可是我有慢慢還。', '打怪打到一塊不錯的石頭，我用不到，你拿去請鐵匠打東西。'],
  ask:['我這個月的房租差一點點。……差{錢}金。我下個月會省一點。', '我的劍斷了。不是我亂砍，是那隻怪太硬。家裡有沒有用不到的？', '藥水用完了。我沒有受傷，只是用完了。你不要多想。', '我想換去大一點的城，路費不夠。如果你覺得太早，我就再等等。', '我想要家裡那個舊杯子。這裡的杯子喝水都怪怪的。'],
  bad:['先說，我沒事。只是腳斷了。字是我自己寫的，你看，手沒事。', '我幫朋友簽了一張紙，結果朋友不見了，紙還在。上面寫{錢}金。', '我買了一把「傳說的劍」，下雨就生鏽了。錢要不回來。……你可以笑，我自己也笑了。', '我的隊伍輸了，大家都還活著，只是散了。現在我一個人。我想再待幾天看看。'],
  good:['我升到{級}級了！這裡的人現在叫我的名字，不叫「{勇者}的孩子」了。', '我上報紙了。很小一格，在賣菜的廣告下面。我寄一份給你。', '我認識一個人。他笑起來很好看，打怪比我厲害。先跟你說，你不要寫信去問他問題。', '我要結婚了。很簡單，就是吃一頓飯。你教過我，答應人家的事要做到，所以我答應他了。', '你當{爺}了！他很小，很會哭。我現在才知道，你以前都沒睡。'],
  home:['我想回家幾天。沒事，就是想喝家裡的湯。'] };
const KID_M = { first:['{孩子}寄信來了！他說他很好。……我再看一次。'], calm:['{孩子}寄信來了！他說他很好。……我再看一次。', '{孩子}寫字還是歪歪的。跟我一樣。', '{孩子}這封信好短。我看了十遍。', '{孩子}寫信來了。他過得還可以。……還可以就好。'],
  money:['{孩子}寄錢給我……這個錢我怎麼捨得花。', '小時候跟我討糖的人，現在寄錢給我了。'], gift:['{孩子}寄了東西來！……包得好醜。我很喜歡。', '你看你看，{孩子}寄給我的。別人沒有喔。'],
  good:['{孩子}比我那時候還快。……我有點高興，也有點不服氣。', '{孩子}比我那時候還快。……我有點高興，也有點不服氣。', '他說不要問。我就問一個。一個就好。', '{孩子}要結婚了。昨天不是才剛學會走路嗎？', '我當{爺}了。我看起來有老嗎？……你不用回答。'], home:['{孩子}說要回來住幾天！家裡有湯，我去多煮一點。'] };
const KID_A = { ask:'{孩子}寫信來，說想跟家裡拿點東西。', bad:'老闆……{孩子}那邊出事了。你幫我看一下這封信。' };
const KID_AO = ['寄給他，再多放一點', '寄他要的就好', '這次讓他自己想辦法'], KID_CUP = ['寄給他', '你留著，等他回家用'], KID_BO = ['你去看看他，委託我來排', '寄錢和藥過去', '寫信跟他說，你相信他'], KID_JOKE = '跟他說，你也買過';
const KID_R = [['叫他記得吃飯', '我有吃飯。今天吃兩碗。', 4], ['說家裡沒有他比較安靜', '騙人。你一定很無聊。', 4], ['說他做得很好', '你上次那句話，我貼在牆上了。', 4]];   // 看完信回一句 → 孩子下一封的開頭
const kidFill = (t, h, x = {}) => String(t).replace(/\{孩子\}/g, (h.child || {}).name || '').replace(/\{勇者\}/g, h.name).replace(/\{爸媽\}/g, kidPa(h)).replace(/\{爺\}/g, h.sex === 'f' ? '奶奶' : '爺爺').replace(/\{錢\}/g, x.g || '').replace(/\{級\}/g, x.lv || '');

// 勇者現在方便說話：人在村子、醒著、沒別的事
const kidFree = () => { const h = H(); return byeFree() && !sleeping() && !heroHidden(h) && !bqSleep(h) && !h.jailed && !h.mission && heroMap(h) === 'vil' && !BYS; };
// 一封信：整封收在紀錄的「信」
function kidMail(h, body, r){ const c = h.child; addMsg('ev', `${c.name}寄來「${body}」`, '信'); const m = S.msgs[S.msgs.length - 1]; m.to = kidPa(h); if (r === 1) m.kr = c.name; m.rd = r === 0 ? 1 : 0; return m; }   // r：1＝可以回一句、0＝他會當面跟你說（標成看過）、2＝只是新的一封
const kidBody = (c, t) => { const p = c.pre ? c.pre : ''; c.pre = null; return p + t; };
// 這次寄哪一種、哪一封
function kidPick(h){ const c = h.child, sn = c.sn = c.sn || {}, mo = S.day % 12, lv = kidLv(c), left = k => { const a = KID_L[k].map((_, i) => i).filter(i => !(sn[k] || []).includes(i)); return a; };
  if (!sn.first) return { k:'first', i:0 };
  if (c.wed != null && c.baby == null && S.day - c.wed >= 12) return { k:'good', i:4 };
  if (c.love != null && c.wed == null && S.day - c.love >= 8 && chance(.6)) return { k:'good', i:3 };
  const W = [['calm', 40], ['money', S.day - c.out >= 4 ? 10 : 0], ['gift', 13], ['ask', 14], ['bad', S.day - c.out >= 6 ? 8 : 0], ['good', S.day - c.out >= 5 ? 13 : 0], ['home', S.day - (c.homeAt ?? c.out) >= 12 ? 8 : 0]];
  let r = Math.random() * W.reduce((a, x) => a + x[1], 0), k = 'calm'; for (const [a, w] of W) { r -= w; if (r <= 0) { k = a; break; } }
  let L = left(k); if (k === 'good') L = L.filter(i => i < 3); if (k === 'gift' && ![10, 11, 0, 1].includes(mo)) L = L.filter(i => i !== 1); if (k === 'home') L = [0];
  if (k === 'money' && !(sn.money || []).length) L = [0];   // 「第一次自己賺的錢」一定是第一封
  if (!L.length) { if (k === 'good') { k = 'calm'; L = left(k); } if (!L.length) { sn[k] = k === 'money' ? [0] : []; L = KID_L[k].map((_, i) => i).filter(i => !(k === 'money' && !i) && !(k === 'gift' && i === 1)); } }
  return { k, i:pick(L), lv }; }
function kidSend(h){ const c = h.child, o = kidPick(h), { k, i } = o, lv = kidLv(c), x = { lv, g:k === 'money' ? 20 + lv * 6 : k === 'ask' ? 30 + lv * 5 : 60 + lv * 10 };
  (c.sn[k] = c.sn[k] || []).push(i); c.last = S.day; const body = kidBody(c, kidFill(KID_L[k][i], h, x));
  if (k === 'ask' || k === 'bad') { const m = kidMail(h, body, 0); c.q = { k, i, g:x.g, b:body, wk:dk() }; return m; }
  kidMail(h, body, 1);
  if (k === 'money') { h.wallet += x.g; wlAdd(h, 'kid', x.g, `${c.name}寄回來的`); } if (k === 'gift') { if (i < 2) adj('mood', 6); else if (i === 2) h.pots = Math.min(POT_MAX, (h.pots || 0) + 2); else { const mk = matKey(clamp(topZ(), 0, 3), 1); S.mat = S.mat || {}; S.mat[mk] = (S.mat[mk] || 0) + 1; } }
  if (k === 'good') { if (i === 2) c.love = S.day; if (i === 3) { c.wed = S.day; c.wn = pick((c.sex === 'm' ? FEMALE : MALE).filter(n => n !== c.name && n !== h.name && !/^老/.test(n) && !S.npcs.some(v => v.name === n))) || '小葉'; } if (i === 4) c.baby = S.day; adj('mood', 4); if (i > 2) logLife(i === 3 ? `${c.name}結婚了` : `當${h.sex === 'f' ? '奶奶' : '爺爺'}了`); }
  if (k === 'home') { c.home = { at:dk() + 1, s:0 }; c.homeAt = S.day; }
  adj('mood', 2); say(kidFill(k === 'good' ? KID_M.good[i] : pickS(KID_M[k]), h)); }

// ---------- 要你決定的（？） ----------
const kidNeed = q => q.k === 'ask' ? [q.i === 4 ? 0 : q.g * 2, q.i === 4 ? 0 : q.g] : [0, q.g];
function kidAskNow(h){ const c = h.child, q = c.q, N = kidNeed(q); let o;
  if (q.k === 'ask') o = q.i === 4 ? KID_CUP : [`${KID_AO[0]}（${N[0]} 金）`, `${KID_AO[1]}（${N[1]} 金）`, KID_AO[2]]; else o = [KID_BO[0], `${KID_BO[1]}（${N[1]} 金）`, q.i === 2 ? KID_JOKE : KID_BO[2]];
  ask('kid', `${kidFill(KID_A[q.k], h)}信上寫：「${q.b}」${q.k === 'ask' ? '老闆，你覺得呢？' : ''}`, o, { n:c.name, k:q.k, i:q.i, g:q.g }); c.q = null; }
QH.kid = function(i, d){ const h = H(), c = kidAt(h); if (!c || c.name !== d.n) return; const seen = !!(S.bq && S.bq.open && S.bq.q.key === 'kid');   /* 信給你看過了，只是沒回 */ const N = kidNeed(d), pay = v => { S.gold -= v; finAdd('shop', -v); }, later = (t, s) => { c.say = { d:dk() + 1, t, s:s || 0 }; }, rp = t => { c.rp = { d:dk() + 2, t:kidFill(t, h) }; }, up = v => { c.ka = clamp((c.ka ?? 40) + v, 0, 100); };
  if (d.k === 'ask' && d.i === 4) { if (i === 1) { say('也對。杯子在，他就會回來喝水。'); up(1); } else { up(8); if (i === 0) say('我就知道你會這樣說。我去包！'); else later('我把杯子寄給他了。包了三層布。'); rp('杯子收到了！這樣喝水才對。'); } return; }
  if (d.k === 'ask') { const R = ['收到了！{爸媽}，你寄太多了。……謝謝。', d.i === 0 || d.i === 3 ? '收到了，剛剛好。你怎麼知道我會多報？' : d.i === 1 ? '收到了！這把很順手。我會好好磨它。' : '收到了。這次我會省著喝。', '沒關係，我自己想到辦法了。我去洗了三天盤子。'];
    if (i < 0) { const give = (hx(h, 'E') + hx(h, 'A') > 1 || dw(h, 'family')) && h.wallet >= N[1]; if (give) { h.wallet -= N[1]; wlAdd(h, 'kid', -N[1], `寄給${c.name}`); up(6); later('我寄給他了。放心，花我自己的。'); rp(R[1]); } else { up(-4); later('我叫他自己想辦法。……我昨天沒什麼睡。'); rp(R[2]); } return; }
    if (i < 2) pay(N[i]); up([12, 7, -6][i]); say(['我就知道你會這樣說。我去包！', '好，剛剛好就好。他要學會自己算。', '……好。我寫信跟他說。我會寫得好聽一點。'][i]); if (i === 0) adj('trust', 2); rp(R[i]); return; }
  const R = ['你走了以後，隔壁床的人說，我{爸媽}好會唸。我說對啊。……你下次再來。', '藥很苦，我有喝完。錢我會還，你不要說不用。', '你那封信我放在口袋。打怪之前會摸一下。'], R2 = ['你走了以後，這裡的人說，我{爸媽}好會唸。我說對啊。……你下次再來。', '收到了，夠用了。錢我會還，你不要說不用。'];
  const rr = k => k < 2 && d.i ? R2[k] : R[k];
  if (i < 0) { const g = h.wallet >= N[1]; if (g) { h.wallet -= N[1]; wlAdd(h, 'kid', -N[1], `寄給${c.name}`); } up(g ? 6 : 4); later(!seen ? '他沒事了。我昨天沒跟你說，怕你也擔心。' : g ? '我後來寄了錢給他。他說好多了。' : '我後來寫了信給他。他說好多了。'); rp(rr(g ? 1 : 2)); return; }
  if (i === 0) { up(15); adj('trust', 4); say('可以嗎？……謝謝。我明天一早就走。'); h.visit = 3; h.kidGo = c.name; c.rp = { go:1, d:1e9, t:kidFill(rr(0), h) }; return; }   // 回來以後才開始算（kidBack）
  if (i === 1) { pay(N[1]); up(10); say('好。我再寫一張紙條放進去。'); rp(rr(1)); return; }
  up(5); say(d.i === 2 ? '我買過兩把！好，我跟他說。' : '我寫了「我相信你」。寫完才發現手在抖。'); rp(d.i === 2 ? '你也買過？……我好多了。我們家的人都這樣。' : rr(2)); };

// 看完孩子回來（sim.js visitReturn）；那趟被別的事取消就當沒去
function kidBack(h){ const k = h.kidGo, c = kidAt(h); delete h.kidGo; setAct('rest'); adj('mood', 8); adj('stress', -6); if (c && c.rp && c.rp.go) { delete c.rp.go; c.rp.d = dk() + 2; } sys(`${h.name}看完${k}，回來了`); say('他沒事。……他還跟我說，叫我不要擔心。'); }
function kidGoOff(h){ if (!h || !h.kidGo) return; const c = kidAt(h); delete h.kidGo; if (c && c.rp && c.rp.go) c.rp = null; sysSee(`（${h.name}有別的事，這次沒去看孩子，先寫了信過去）`); }
meV({ '寄給他':['寄！現在就寄！', '寄給他吧。', '寄給他。', '寄……給他。'], '你留著，等他回家用':['留著！等他回家用！', '你先留著，等他回家用吧。', '留著。他回家再用。', '留著……他會回來的。'],
  '這次讓他自己想辦法':['這次讓他自己闖！', '這次先讓他自己想辦法，好嗎？', '讓他自己想辦法。', '讓他……自己想一下。'], '你去看看他，委託我來排':['去看他！委託交給我！', '你去看看他吧，委託我來排。', '你去。委託我排。', '你去看他……委託我來弄。'],
  '寫信跟他說，你相信他':['寫信跟他說，你相信他！', '寫封信吧，跟他說你相信他。', '寫信。說你相信他。', '寫信……說你相信他。'], '跟他說，你也買過':['跟他說，你也買過！', '跟他說你也買過，他會好過一點。', '跟他說，你也買過。', '你也買過……跟他說。'] });
meVP({ '寄給他，再多放一點（*）':['寄！再多放一點！', '寄給他吧，再多放一點。', '寄。多放一點。', '寄給他……多放一點點。'], '寄他要的就好（*）':['好！寄他要的就好！', '寄他要的就好喔。', '寄他要的就好。', '他要多少……就寄多少。'], '寄錢和藥過去（*）':['寄錢和藥過去！快！', '先寄錢和藥過去吧。', '寄錢和藥過去。', '錢……還有藥，寄過去。'] });

// ---------- 看完信回一句（ui.js mailOpen） ----------
const kidCanR = m => { const c = kidAt(H()); return !!(m && m.kr && c && c.name === m.kr && !m.ra && S.day - m.d <= 3); };
function kidReply(m, i){ const c = kidAt(H()), r = KID_R[i]; if (!kidCanR(m) || !r) return; m.ra = r[0]; c.pre = r[1]; c.ka = clamp((c.ka ?? 40) + r[2], 0, 100); addMsg('me', meSay(`回信給${c.name}，${r[0]}`)); save(); renderAll(); }

// ---------- 出門、回家（事務所裡，跟熟面孔道別同一個畫面） ----------
function kidScene(h, steps, end){ const k = kidP(h.child); byeScene({ draw:(g, W, Hh, now, st) => byeOffice(g, W, Hh, now, h, st === 1 ? null : k), steps, end }); }
function kidLeave(h){ const c = h.child, k = kidP(c), f = t => kidFill(t, h); c.out = S.day; c.ka = 40; c.last = S.day - 2; c.sn = {}; h.kidPlay = null; logLife(`${c.name}出去闖蕩了`);
  kidScene(h, [{ p:k, t:f('老闆，我{爸媽}就拜託你了。他說他沒哭，你就當作沒看到。'), st:0 }, { t:`（${c.name}背上包包，走出了村子。）`, st:1 }, { p:h, t:f('他說要自己闖，不要我送。……我送到村口，又多送了一段。'), st:1 }]); }
function kidHome(h){ const c = h.child, k = kidP(c), f = t => kidFill(t, h); c.home.s = 1; c.home.end = dk() + 2; vilPos.set('kid', { v:177, x:VD.office, tx:VD.office, y:V_WALK, ty:V_WALK, w:3, t:VT.office || 0, byeB:1 });   /* 從事務所門口走回家 */ adj('mood', 10); adj('stress', -6); c.ka = clamp((c.ka ?? 40) + 5, 0, 100);
  kidScene(h, [{ p:k, t:'我回來了。……門怎麼變矮了？', st:0 }, { p:h, t:'是你變高了！站好，我看看。瘦了。你瘦了。', st:0 }, { p:k, t:'老闆，你真的都沒變。我小時候還以為，是我記錯。', st:0 }, { p:k, t:f('{爸媽}最近有沒有好好休息？……我就知道。我來唸他。'), st:0 }]); }
function kidBye(h){ const c = h.child, k = kidP(c); c.home = { s:2, d:dk(), hr:hourOf() }; c.last = S.day; vilPos.set('kid', { v:177, x:VD.office, tx:VD.office, y:V_WALK, ty:V_WALK, w:3, t:VT.office || 0 });   /* 從事務所走到村口離開 */ kidScene(h, [{ p:k, t:'我走了。這次藥水不要放六瓶。', st:0 }, { p:h, t:'好，我放了八瓶。', st:0 }]); }
// 回家住的那幾天，白天在村子裡碰得到（map.js 村民那一圈、openNpcPop）
function kidVis(){ const c = kidAt(S && H()); return c && c.home && c.home.s > 0 ? [{ ...kidP(c), id:'kid', aff:60, ret:1, kidh:c.home.s, khr:c.home.hr }] : []; }
const KID_SAY = ['你坐下，我來洗碗。', '今天的湯，我喝了三碗。', '你走慢一點，我現在走得比你快喔。'];   // 他在村子裡說的（對勇者說）
const KID_POP = ['家裡的湯還是一樣好喝。我喝了三碗。', '村子變小了。……是我變大了。', '我跟他說不用煮那麼多。他又煮了那麼多。'];

// ---------- 換人接班（sim.js makeCands、nextGen） ----------
function kidCand(h){ const c = kidAt(h); if (!c) return null; const ok = (c.ka ?? 40) >= (S.day - c.out < 12 ? 40 : KID_BACK),   /* 出門還不到一年，來不及寫幾封信：沒有鬧不愉快就會回來 */ lv = kidLv(c), f = t => kidFill(t, h);
  if (ok) { if (h.act === 'retired' && !(c.home && c.home.s === 1)) kidMail(h, f('聽說你要退下來了。我在外面學了很多，現在想回家用。跟老闆說，如果他還缺人，我明天就出發。不缺人，我也回來看你。'), 2);
    return { kidAge:Math.floor(kidAge(c)), name:c.name, sex:c.sex, trait:pick([h.trait, h.trait2]), perks:h.perks.filter(p => !PERKS[p].bad).slice(0, 1), tag:`${h.name}的${c.sex === 'm' ? '兒子' : '女兒'}`, trust:75, kid:1, lv0:lv, seed:c.seed, kidOut:1, kwn:c.wed != null ? c.wn : null, kbb:c.baby, pro:`在外面闖過才回來，${lv} 級起跳，接下爸媽的武器和馬` }; }
  if (h.act === 'retired') { kidMail(h, '聽說你要退下來了。辛苦了。我在這裡過得還可以，就不回去了。你要好好吃飯。', 2); addMsg('hero', '他說過得還可以。……那就好。我應該多寫幾封信的。'); }
  else if (h.act === 'dead') { const m = kidMail(h, f('我收到消息了。謝謝你一直陪著我{爸媽}。我還沒辦法回去，對不起。'), 2); m.to = ''; }
  return null; }
// 在外面結了婚的，另一半和小孩一起回來
function kidWed(n){ if (!n.kwn) return; const id = 'kw' + S.day, p = mkNpc({ id, title:'村民', name:n.kwn, sex:n.sex === 'm' ? 'f' : 'm', role:'villager', age:n.age0 }, 80); S.npcs.push(p); n.partner = id; n.married = S.day; if (n.kbb != null) { const s = chance(.5) ? 'm' : 'f'; n.child = { name:pick((s === 'm' ? MALE : FEMALE).filter(x => x !== n.name && x !== n.kwn && !/^老/.test(x))), sex:s, born:n.kbb }; } delete n.kwn; delete n.kbb; }
// 前代還小就留在村子的孩子：滿 20 歲也出去闖（照舊會回來報名接班）
// 回來報名但沒選上：再出去闖，下次換人照樣會來（連另一半、小孩一起記著）
function kidLeft(n, old){ const c = old && kidAt(old); if (!c || n.name === c.name && n.kid || (c.ka ?? 40) < (S.day - c.out < 12 ? 40 : KID_BACK)) return; (S.wards = S.wards || []).push({ name:c.name, sex:c.sex, born:c.born, parent:old.name, out:c.out + 1, lv0:kidLv(c), seed:c.seed, kwn:c.wed != null ? c.wn : null, kbb:c.baby }); news('', `${c.name}回來看了${old.name}，又出去闖蕩了`, true); }
function kidWards(){ (S.wards || []).forEach(w => { if (!w.pupil && !w.out && kidAge(w) >= KID_OUT) { w.out = S.day + 1; w.lv0 = 4; news('', `前代${w.parent}的孩子${w.name}長大了，出去闖蕩了`, true); } else if (w.out && !w.pupil) w.lv0 = Math.min(14, 4 + Math.floor((S.day - w.out) / 3)); }); }

setInterval(() => { try { if (!S || offline || !H()) return; const h = H(), c = h.child, hr = hourOf(); kidWards();
    if (!c || (c.out == null && kidAge(c) < KID_OUT) || hr < 8 || hr >= 20 || !kidFree()) return;
    if (c.out == null) { if (hr < 17) kidLeave(h); return; }
    if (c.say && dk() >= c.say.d) { const t = c.say.t; c.say = null; say(t); return; }
    if (c.home && c.home.s === 2) { if (dk() > c.home.d) c.home = null; return; }
    if (c.rp && c.rp.go && !h.kidGo) c.rp = null;
    if (c.home) { if (c.home.s === 0 && dk() >= c.home.at && hr >= 9 && hr < 17) kidHome(h); else if (c.home.s === 1 && dk() >= c.home.end && hr >= 9 && hr < 17) kidBye(h); return; }
    if (c.q) { if (dk() - c.q.wk > 4) { const q = c.q; c.q = null; TALKN++; try { QH.kid(-1, { n:c.name, k:q.k, i:q.i, g:q.g }); } finally { TALKN--; } }   /* 一直沒空問：他自己決定，還是有下文 */ else if (!(h.visit > 0) && qUsed() < 1 && hr < 18) kidAskNow(h); return; }
    if (c.rp && dk() >= c.rp.d) { const t = c.rp.t; c.rp = null; kidMail(h, t, 2); say(kidFill('{孩子}回信了。……我收好了。', h)); return; }
    if (!c.rp && !c.say && !(h.visit > 0) && S.day - c.last >= 3 && hr < 17) kidSend(h); } catch (e) { console.error(e); } }, 900);
