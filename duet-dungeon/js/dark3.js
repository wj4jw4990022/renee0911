// §惡-10　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · dark3.js：黑暗故事怎麼排、「賣掉的路線」「他簽的名字」「回來的只有他」（方絢 12/25「你先繼續做，數值我們晚點討論」；順序表 專案資料夾 黑暗故事三個_1225/事件順序表.md）
//   h.dq＝{ n:走進過幾個, last:上一個哪一週結束, seen:{ 遇過的 }, plan:{ k:下一個, w:哪一週 }, cur:{ k, s:下一段, at:哪一週, … }, cold:冷淡到哪一週, noHeart:不再說心事 }
//   S.dqB＝傭兵走了、村子還不知道的那一週；S.dqM＝那位傭兵的樣子；S.dqL＝錢頁最下面那一行；S.dqF＝{ p:受傷的朋友, sit:坐在診所門口, g:哪一代 }；場景 dark3room.js、話 dark_lines.js；每週輪到誰排在 fallguy.js 後面
//   數值全部集中在 DK3.N（錢和「還清」那條方絢 12/25 定案，信任心情壓力還是暫定）
'use strict';
const DK3 = {};
(() => {
const nmd = (b, nm) => Object.assign(b, { t:b.t.replace(/\{名\}/g, nm) });
const { me, np, nar } = CKB.T, L = CKB.L, A = window.D3ART;
const N = DK3.N = { max:2 /* 一位勇者最多走進幾個 */, gap:24 /* 兩個中間隔幾週 */, first:12 /* 遊戲第幾個月後 */, join:6 /* 新勇者來滿幾個月 */, wait:[2, 10] /* 條件都對了，再過幾週才來 */,
  sell:{ aff:40, pay:5000 /* 方絢 12/25 定案 */, hurt:2, book:3, end:4, cold:4, tell:{ trust:-30, mood:-20, stress:10 }, tellEnd:{ trust:8, mood:8 }, lie:{ trust:-3, stress:4 }, lieEnd:{ mood:-8, stress:8 }, give:{ trust:-15, mood:-12, stress:6 }, giveEnd:{ trust:4, mood:8 }, hit:{ mood:-15, stress:10 } },
  debt:{ meet:8 /* 先來玩，過幾週才來借錢 */, hold:16 /* 這段時間那袋錢不來插隊 */, meetFx:{ mood:6 }, owe:6000, lend:2000, ok:.5 /* 他自己還清的機會 */, okFx:{ trust:10 }, br:{ v:10 /* 打怪攻擊 +% */, t:96 /* 兩年 */, ev:12 /* 幾週送一次 */ }, /* 以上方絢 12/25 定案 */ find:6 /* 簽了以後幾週，討債的人來 */, look:2 /* 幾週後找到阿正 */, end:4, mail:8, wkMax:2, wk:{ stress:4 }, wkAff:-1 /* 每週村民交情 */, sign:{ trust:4 }, no:{ trust:-4, mood:-4 }, lend_:{ trust:3, mood:4 }, come:{ mood:-10, stress:8 }, pay:{ trust:6, stress:-6 }, payEnd:{ trust:6, mood:12 }, tell:{ trust:-8, mood:-15, stress:10 }, tellEnd:{ mood:-10, stress:8 }, move:{ trust:-15, mood:-15, stress:6 }, moveEnd:{ trust:2, mood:-4 }, mailEnd:{ mood:10 } },
  last:{ aff:50, pay:6000, less:1500, /* 這兩個方絢 12/25 定案 */ sis:4 /* 下一週知道他過世，喪事辦完再來 */, end:[6, 6, 8], less_:{ trust:5, mood:6 }, lessAff:6, truth:{ trust:6, mood:-4 }, truthFame:-15, truthEnd:{ trust:4, mood:6, stress:-6 }, brave:{ trust:-12, stress:6 }, braveEnd:{ mood:-8, stress:6 }, self:{ trust:-6, mood:-10, stress:6 }, wk:{ stress:2 }, wkMax:8, selfEnd:{ trust:8, stress:-8, mood:6 }, fruit:{ mood:-4 } } };
const fx = o => Object.entries(o).forEach(([k, v]) => adj(k, v));
const gone = h => !h || ['dead', 'retired', 'left', 'dying'].includes(h.act);
const Q = h => h.dq || (h.dq = { n:0, seen:{} }), cur = h => h && h.dq && h.dq.cur || null;
DK3.cur = cur;
const owes = () => typeof DKR !== 'undefined' && DKR.lock() || !!S.pay && S.pay.g === S.gen && S.pay.owe > 0;
const cant = g => owes() ? `要付 ${fmt(g)} 金・先補上欠他的薪水` : S.gold < g ? `要付 ${fmt(g)} 金・錢不夠` : '';
const SURE = '再按一次才算。真的要？';
const step = (h, s, w) => { const c = cur(h); c.no = null; c.s = s; c.at = dk() + w; };
const begin = (h, k, o) => { const q = Q(h); S.agTasks = (S.agTasks || []).filter(x => !x.ug || x.last); q.seen[k] = 1; q.plan = null; q.n++; q.cur = Object.assign({ k }, o); };
const skip = (h, k) => { const q = Q(h); q.seen[k] = 1; q.plan = null; q.last = dk(); };   // 第一段就拒絕：不算名額，一樣要隔 24 週
const over = h => { const q = Q(h); q.cur = null; q.last = dk(); };
const noComp = id => { (S.queue || []).forEach(x => { if (x.comp === id) x.comp = null; }); const h = H(); if (h.offMis && h.offMis.o && h.offMis.o.comp === id) h.offMis.o.comp = null; if (h.mission && h.mission.comp === id) h.mission.comp = null; };   // 已經約好一起去的，那個人不在了
const PG = DK3.PG = {}, OPN = {}, T = DK3.T = {};

// ================= 一 賣掉的路線 =================
const moon = () => { const n = npc('rival2'); return n && n.alive && !n.gone ? n : null; }, FN = () => S.dqF ? S.dqF.p.name : '朋友', sl = N.sell;
T.sell = { first:'sl1', can:h => { const n = moon(); return !!n && n.aff >= sl.aff && n.id !== h.partner && (n.age || 0) < 57 && !((n.sick || 0) > dk()); },
  ok:(h, c) => c.s !== 'sl2' || !!moon() && moon().name === c.nm };   // 等的時候那個人過世、換人了：故事停住
Object.assign(PG, {
  sl1:h => { const M = moon(), nm = M.name; return { n:'買消息的人', at:'晚上・事務所', seq:[nar('sa', { p:0 }, '一個戴帽子的人走進來，把一袋錢放在桌上。', { min:2600 }), np('sa', { p:1 }, '戴帽子的人', 'n買消息_開口')],
    ask:{ sc:'sa', c:{ p:1 }, t:`${nm}是${h.name}的朋友。${h.name}上次吃飯時，跟你提過${nm}下下週要走哪條路。`, sure:SURE, o:[['bag', '告訴他', `收 ${fmt(sl.pay)} 金，${nm}可能會受傷`], ['back', '不說', `他會走，${h.name}不會知道這件事`]] },
    pick:i => { if (i) { skip(h, 'sell'); return [nar('sa', { p:3 }, '你搖搖頭。他把錢袋收回去，走了。', { min:3200 })]; }
      begin(h, 'sell', { nm, got:sl.pay }); step(h, 'sl2', sl.hurt); S.gold += sl.pay; finEv(sl.pay, '不認識的人'); return [nar('sa', { p:2 }, '他把那條路記在紙上，沒有再說話。', { min:2300 }), nar('sa', { p:2 }, '錢袋留在桌上。', { r0:2300, min:2400 })]; },
    end:() => { const c = cur(h); ev(c ? 'warn' : '', '買消息的人', c ? `你說出了${nm}要走的路，收了 ${fmt(sl.pay)} 金` : '你沒有說。那個人走了'); } }; },
  sl2:h => { const M = moon(), nm = M.name; keepF(M); return { must:1, n:'掉在路上的劍', at:'村外的路上', ats:{ sc:'診所' }, seq:[nar('sb', {}, `${nm}一個人走那條路。有人在等。|早上經過的人，只看到掉在地上的劍。`, { min:2200 }), nar('sc', { m:'in' }, `${nm}被送到我們村的診所。|${h.name}一直坐在床邊。`, { min:2000 }), np('sc', { doc:1 }, '醫生', 'n醫生_手'), ckHush(nm), np('sc', { talk:1 }, nm, 'n朋友_幸好有你'), me('sc', {}, '賣床邊')],
    end:() => { S.dqF = S.dqF || {}; S.dqF.sit = 1; S.dqF.g = S.gen; noComp('rival2'); succeed(M, `${M.title}${nm}手受了傷，不能再當勇者`); fx(sl.hit); logLife(`${nm}在路上被人埋伏，再也拿不了劍`); step(h, 'sl3', sl.book); ev('bad', '出事了', `${nm}的手受了傷，以後拿不了劍。他留在我們村養傷，${h.name}每週都去看他`); } }; },
  sl3:h => ({ must:1, n:'帳本裡的一行', at:'晚上・事務所', ats:{ sc:'診所', sf:'診所' }, seq:[me('se', { e:'無言' }, '賣整理帳本'), nar('sd', { v:fmt(slG()) }, `有一行寫著「不認識的人」。|日期，是${FN()}出事的兩週前。`, { min:1900 }), me('se', { e:'緊張' }, '賣什麼錢'), ckHush('你')],
    ask:{ sc:'se', c:{ e:'緊張' }, t:'他在等你說話。', sure:SURE, o:[['say', '說實話', '他會很難過，好幾週不想跟你說話'], ['hand', '說是跑業務的錢', '他會相信你，可是以後不再跟你說心事'], ['bag', `把錢全部給${FN()}`, `付 ${fmt(slG())} 金，他們會知道是你說的`, cant(slG())]] },
    pick:i => { const c = cur(h); c.ch = i; const nm = FN(); step(h, 'sle', sl.end);
      if (i === 0) { fx(sl.tell); Q(h).cold = dk() + sl.cold; if (S.dqF) S.dqF.sit = 0; logLife(`知道了是老闆說出${nm}要走的路`); return [nar('se', { e:'難過' }, '你把那天晚上的事，全部告訴他。|他聽完了。一句都沒有問。', { min:1400 }), ckHush(h.name), me('se', { e:'難過' }, '賣去說'), me('se', { key:1 }, '賣放鑰匙', { min:5000 }), nar('sf', { m:'in' }, `他去跟${nm}說了。|後來，診所的簾子一直拉著，沒有人開門。`, { min:2600 })]; }
      if (i === 1) { fx(sl.lie); Q(h).noHeart = 1; logLife('問過老闆一筆錢是哪裡來的'); return [me('se', { shut:1 }, '賣那就好', { min:5800 })]; }
      S.gold -= slG(); finEv(-slG(), `給${nm}的錢`); fx(sl.give); Q(h).cold = dk() + sl.cold; if (S.dqF) S.dqF.sit = 0; logLife(`跟老闆一起把錢拿去給${nm}`);
      return [nar('se', { e:'難過' }, '你告訴他，有人用這筆錢，跟你買了那條路。', { min:1400 }), me('se', { e:'難過' }, '賣知道了'), ckHush('你'), nar('sc', { bag:1 }, `你們一起去診所。|你把錢袋放在${nm}的床邊。`, { min:1500 }), np('sc', { bag:1 }, nm, 'n朋友_是你們', { r0:1500, min:900 }), ckHush(h.name), nar('sc', { bag:1, turn:1 }, `${nm}收下了。|然後，把臉轉向牆壁。`, { min:2400 })]; },
    end:() => { const i = cur(h).ch; ev(i === 1 ? '' : 'warn', '帳本裡的一行', [`${h.name}把事務所的鑰匙放在桌上，好幾週不想說話`, `${h.name}說：「喔。那就好。」`, `${FN()}收下了錢，不想再見你們`][i]); } }),
  sle:h => { const i = cur(h).ch, nm = FN(), fin = () => { if (S.dqF) S.dqF = null; over(h); };
    if (i === 0) return { must:1, n:'桌上的鑰匙', at:'早上・事務所', seq:[nar('sg', { m:'in' }, `${nm}搬走了，沒有說要去哪裡。|那把鑰匙，還在桌上。`, { min:1900 }), me('sg', {}, '賣看鑰匙'), nar('sg', { tk:1 }, '他把鑰匙收回口袋。', { min:1300 })], end:() => { fin(); Q(h).cold = 0; fx(sl.tellEnd); logLife('把事務所的鑰匙拿回去了'); ev('', '桌上的鑰匙', `${h.name}把鑰匙拿回去了。他說，他還沒有原諒你`); } };
    if (i === 1) return { must:1, n:'交給他的劍', at:'早上・驛馬車站', seq:[nar('sh', { p:0 }, `${nm}要回老家了。|他把自己的劍交給${h.name}。`, { min:2600 }), np('sh', { p:0 }, nm, 'n朋友_送劍', { r0:2600 }), nar('sh', { p:1 }, `馬車走遠了。|${h.name}抱著劍，看了你一眼。`, { min:[2600, 5600] }), me('sh', { p:1 }, '賣沒有問', { r0:5600 })], end:() => { fin(); fx(sl.lieEnd); logLife(`${nm}回老家了，把劍留給他`); ev('warn', '交給他的劍', `${nm}回老家了。${h.name}沒有再問那筆錢`); } };
    return { must:1, n:'沒有寫字的信', at:'早上・事務所', seq:[nar('sj', { nm }, `郵差送來一封信。裡面沒有寫字，只有一張畫。|${nm}開了一間小店。`, { min:1600 }), nar('sj', { nm }, '招牌的字歪歪的，是用左手寫的。', { r0:1600, min:900 }), nar('si', {}, `${h.name}把畫貼在牆上。`, { min:1600 }), me('si', {}, '賣貼畫', { r0:1600 })], end:() => { fin(); Q(h).cold = 0; fx(sl.giveEnd); logLife(`收到${nm}寄來的畫，他開了一間小店`); ev('good', '沒有寫字的信', `${nm}用那筆錢開了一間小店`); } }; },
});
Object.assign(OPN, { sl1:{ h:[19.5, 22], l:'老闆，有人找你。我先出去。', e:'疑惑' }, sl2:{ h:[6.5, 10], m:1, l:'老闆……他出事了。', e:'緊張' }, sl3:{ h:[19, 22.3], l:'老闆，我幫你整理了帳本。', e:'無言' }, sle:{ h:[6.5, 10], m:1, l:'老闆，你來一下。', e:'無言' } });
const slG = () => (cur(H()) || {}).got ?? 1500;   // 當初收了多少（舊存檔收的是 1,500）
function keepF(n){ if (S.dqF && S.dqF.p) return; const p = JSON.parse(JSON.stringify(n)); p.seed = n.seed ?? n.id; p.id = 'dqf' + S.day; S.dqF = { p, sit:0, g:S.gen }; }
// 說謊的那條：之後他不再說心事；冷淡的那幾週也不說
const shutUp = h => !!(h && h.dq && (h.dq.noHeart || dk() < (h.dq.cold || 0)));
{ const m0 = heartMsg; heartMsg = function(h){ if (shutUp(h)) return; return m0.apply(this, arguments); }; }
{ const d0 = heartDate; heartDate = function(h){ if (shutUp(h)) return; return d0.apply(this, arguments); }; }
{ const o0 = heartOpen; heartOpen = function(h){ if (shutUp(h)) { say(L('賣沒什麼')); return; } return o0.apply(this, arguments); }; }

// ================= 二 他簽的名字 =================
const de = N.debt, ZH = '阿正', COLN = '討債的人', chO = (h, a) => a[(cur(h) || {}).ch] ?? a[0];
T.debt = { first:'sg1', can:() => S.dqZ == null || S.dqZ === S.gen };   // 先來玩一次（sg0），過 8 週才來借錢；同一家人一個存檔只遇到一次
const oweC = () => (cur(H()) || {}).owe ?? 1800;   // 簽的時候寫多少就是多少（舊存檔簽的是 1,800）
const payOff = () => { S.gold -= oweC(); finEv(-oweC(), `替${ZH}還的錢`); fx(de.pay); }, PAID = [nar('gb', { paid:1 }, '討債的人數完錢，把那張紙撕掉。', { min:3300 }), np('gb', { paid:1 }, COLN, 'n討債_走', { r0:3300, min:900 }), nar('gb', { paid:2 }, '他走了。門口的椅子空了。', { r0:3300, min:2000 })];
// 他自己還清了（一半機會）：開頭跟「不見了」一樣，讓人先以為完了
const back = h => ({ must:1, n:'門口的人', at:'早上・事務所門口', seq:[nar('gb', {}, `一個拿算盤的人，坐在事務所門口。|他把紙攤開。上面有${h.name}的名字。`, { min:1800 }), np('gb', {}, COLN, 'n討債_今天'), me('gb', {}, '債自己扛'), nar('gm', { p:0 }, '路的那一頭，有人一直跑過來。', { min:2600 }), np('gm', { p:0 }, ZH, 'n阿正_錢在這', { r0:2600 }), nar('gm', { p:1 }, '討債的人數了很久。|一個都沒有少。他把那張紙撕掉。', { min:[2400, 7400] }), np('gm', { p:2 }, ZH, 'n阿正_每天怕'), me('gm', { p:2 }, '債還了', { r0:1200 }), nar('gm', { p:3 }, '孩子從後面跑出來，手上抱著麵包。|這次，一聲都沒有咳。', { min:[2200, 2600] }), np('gm', { p:3 }, `${ZH}的孩子`, 'n孩子_我揉的', { r0:2600 }), me('gm', { p:4 }, '債接麵包', { min:1500 })],
  end:() => { over(h); fx(de.okFx); h.dqBr = { w:dk(), n:0, v:de.br.v, t:de.br.t }; kinPop(h, `攻擊 +${de.br.v}%`, '打怪時・兩年'); logLife(`${ZH}把錢還清了，孩子的病也好了`); ev('good', `${ZH}還清了`, `吃了他家的麵包，兩年內打怪攻擊 +${de.br.v}%（守門和魔王不算）`); } });
Object.assign(PG, {
  sg0:h => ({ must:1, n:'老朋友來了', at:'早上・事務所門口', seq:[np('gk', { m:'in' }, ZH, 'n阿正_好久', { min:2400 }), me('gk', {}, '債小時候'), nar('gk', { br:1 }, `${ZH}把麵包分成兩半，大的那一半給${h.name}。`, { min:1900 }), np('gk', { half:1 }, `${ZH}的孩子`, 'n孩子_來玩'), np('gk', { bye:1 }, ZH, 'n阿正_寫信', { min:1400 }), nar('gk', { bye:2 }, '孩子一邊揮手，一邊咳嗽。', { min:5200 })],
    end:() => { S.agTasks = (S.agTasks || []).filter(x => !x.ug || x.last); Q(h).plan = { k:'debt', w:dk() + de.meet, s0:dk() }; S.dqZ = S.gen; fx(de.meetFx); logLife(`老朋友${ZH}帶著孩子來看他`); ev('good', '老朋友來了', `${ZH}帶著孩子來看${h.name}，還帶了麵包`); } }),
  sg1:h => ({ n:'他簽的名字', at:'傍晚・事務所', seq:[nar('ga', { p:0 }, `上次帶麵包來的${ZH}又來了。|這次沒有麵包。只有他一個人，和一張紙。`, { min:1800 }), np('ga', { p:1 }, ZH, 'n阿正_借錢'), me('ga', { p:1 }, '債想簽')],
    ask:{ sc:'ga', c:{ p:1 }, t:'他們在等你說話。', sure:SURE, o:[['hand', '讓他簽', `${ZH}可能會還，也可能不會。不會的話，要我們還 ${fmt(de.owe)} 金`], ['back', '不讓他簽', `${ZH}會走，${h.name}會有點失望`], ['coin', `直接借他 ${fmt(de.lend)} 金`, `付 ${fmt(de.lend)} 金，可能不會還`, cant(de.lend)]] },
    pick:i => { h.dqSg = i;
      if (i === 0) { begin(h, 'debt', { owe:de.owe, ok:chance(de.ok) ? 1 : 0 }); step(h, 'sg2', de.find); fx(de.sign); logLife(`在${ZH}的借據上簽了名字`); return [nar('ga', { p:2 }, `${h.name}在${ZH}的名字下面，簽了自己的名字。`, { min:2200 }), np('ga', { p:2 }, ZH, 'n阿正_簽了', { r0:2200, min:1000 }), nar('ga', { p:3 }, '他把紙折好，走了。', { min:3400 })]; }
      if (i === 1) { skip(h, 'debt'); fx(de.no); logLife(`沒有幫${ZH}簽名`); return [np('ga', { p:1 }, ZH, 'n阿正_沒關係', { min:900 }), nar('ga', { p:3 }, `${ZH}把紙折起來，走了。`, { min:3400 }), me('ga', { p:3 }, '債不會再來', { r0:3800 })]; }
      skip(h, 'debt'); S.gold -= de.lend; finEv(-de.lend, `借給${ZH}的錢`); fx(de.lend_); Q(h).mail = dk() + de.mail; logLife(`把錢借給${ZH}`); return [nar('ga', { p:4 }, `你把錢袋推過去。${ZH}一直鞠躬。`, { min:2600 }), np('ga', { p:4 }, ZH, 'n阿正_謝謝', { r0:2600 })]; },
    end:() => { const i = h.dqSg; delete h.dqSg; ev(i === 0 ? 'warn' : '', '老朋友來借錢', [`${h.name}在借據上簽了名。${ZH}不還的話，要我們還 ${fmt(de.owe)} 金`, `你沒有讓${h.name}簽名。${ZH}走了`, `你借給${ZH} ${fmt(de.lend)} 金`][i]); } }),
  sgl:h => ({ must:1, n:'一張小孩的畫', at:'早上・事務所', seq:[nar('gj', {}, `郵差送來一封信，是${ZH}寄的。`, { min:1600 }), nar('gj', {}, '裡面沒有錢，只有一張小孩畫的圖。|背面寫著：「藥買到了。」', { r0:1600, min:1600 }), me('gj', {}, '債畫', { r0:3200 })], end:() => { Q(h).mail = 0; Q(h).ml = null; fx(de.mailEnd); logLife(`收到${ZH}的孩子畫的圖`); ev('good', '一張小孩的畫', `${ZH}的孩子有藥吃了。錢沒有寄回來`); } }),
  sg2:h => cur(h).ok ? back(h) : ({ must:1, n:'門口的人', at:'早上・事務所門口', seq:[nar('gb', {}, '一個拿算盤的人，坐在事務所門口。|他坐得很舒服，好像在自己家。', { min:1800 }), np('gb', {}, COLN, 'n討債_名字'), me('gb', {}, '債他不見了')],
    ask:{ sc:'gb', c:{}, t:`${COLN}說，要還 ${fmt(oweC())} 金。`, sure:SURE, o:[['coin', '現在就還清', `付 ${fmt(oweC())} 金，他今天就走`, cant(oweC())], ['look', `先找到${ZH}`, '他會一直坐在門口，村民會繞開']] },
    pick:i => { const c = cur(h); if (i === 0) { c.ch = 0; payOff(); step(h, 'sge', de.end); logLife(`替${ZH}還清了錢`); return PAID; }
      fx(de.come); step(h, 'sg3', de.look); c.sit = 1; c.wn = 0; return [np('gb', {}, COLN, 'n討債_每週'), me('gb', {}, '債去找')]; },
    end:() => { const c = cur(h); ev('warn', '門口的人', c.sit ? `${COLN}會一直坐在事務所門口，等你們還 ${fmt(oweC())} 金` : `你們替${ZH}還了 ${fmt(oweC())} 金`); } }),
  sg3:h => ({ must:1, n:'隔壁村的小屋', at:'晚上・事務所', ats:{ gc:'晚上・隔壁村', gf:'晚上・隔壁村' }, seq:[nar('gd', { m:'in' }, `${h.name}剛從隔壁村回來。`, { min:1700 }), me('gd', {}, '債找到了'), nar('gc', {}, '一間小屋，燈還亮著。', { min:1800 }), nar('gc', {}, `${ZH}抱著生病的孩子。${h.name}站在外面，沒有敲門。`, { r0:1800, min:2200 }), me('gd', {}, '債怎麼辦')],
    ask:{ sc:'gd', c:{}, t:'他在等你說話。', sure:SURE, o:[['coin', `替${ZH}還清`, `付 ${fmt(oweC())} 金`, cant(oweC())], ['say', '說出他在哪裡', `${ZH}會被帶走，孩子會留下來`], ['bag', `讓他們搬${h.name}的東西`, `${h.name}的東西會全部被拿走，信任會少很多`]] },
    pick:i => { const c = cur(h); c.ch = i; c.sit = 0; step(h, 'sge', de.end);
      if (i === 0) { payOff(); logLife(`替${ZH}還清了錢`); return [me('gd', { e:'無言' }, '債還清')].concat(PAID); }
      if (i === 1) { fx(de.tell); logLife(`說出了${ZH}躲在哪裡`); return [nar('gd', {}, `${h.name}看著你，點了頭。`, { min:1600 }), nar('gf', { p:0 }, `這一週，${COLN}把${ZH}帶走，要他去做工還錢。`, { min:5200, tn:'sad' }), nar('gf', { p:1 }, `孩子一個人站在門口。${h.name}把外套披在他身上。`, { min:2800 }), me('gf', { p:1 }, '債帶你去', { r0:2800 }), nar('gf', { p:1 }, '你們帶他去了神殿。', { r0:2800 }), ckHush('你')]; }
      fx(de.move); logLife('放在事務所的東西，全部被搬走了'); return [nar('ge', {}, `這一週，他們來搬${h.name}的櫃子和劍架。`, { min:5600 }), nar('ge', {}, `最後，連他從小蓋的被子也拿走了。`, { r0:5600, min:2600 }), me('ge', { done:1 }, '債空了', { min:1000 }), ckHush('你')]; },
    end:() => { const i = cur(h).ch; ev('warn', '隔壁村的小屋', [`你們替${ZH}還了 ${fmt(oweC())} 金`, `${ZH}被帶去做工。他的孩子住在神殿`, `${h.name}的櫃子、劍架和被子都被搬走了`][i]); } }),
  sge:h => { const i = cur(h).ch;
    if (i === 0) return { must:1, n:'一朵花', at:'早上・事務所門口', seq:[nar('gh', { m:'in' }, `${ZH}帶著孩子來了。|孩子的病好了。`, { min:2400 }), nar('gh', {}, `${ZH}說不出話，一直低著頭。`, { min:1400 }), nar('gh', { fl:1 }, `孩子把一朵花放在${h.name}手上。`, { min:1700 }), me('gh', { fl:1 }, '債花', { r0:1700 })], end:() => { over(h); fx(de.payEnd); logLife(`${ZH}的孩子送了他一朵花`); ev('good', '一朵花', `${ZH}的孩子病好了，送了${h.name}一朵花`); } };
    if (i === 1) return { must:1, n:'神殿的階梯', at:'早上・神殿', seq:[nar('gg', { m:'in' }, `${h.name}去神殿看${ZH}的孩子。`, { min:2400 }), np('gg', { ask:1 }, `${ZH}的孩子`, 'n孩子_爸爸', { min:1000 }), ckHush(h.name, { ask:0 }), nar('gg', { e:'難過' }, `${h.name}一直坐在旁邊，沒有走。`, { min:2400 })], end:() => { over(h); fx(de.tellEnd); logLife(`在神殿陪${ZH}的孩子坐著`); ev('bad', '神殿的階梯', '孩子還在等爸爸回來'); } };
    return { must:1, n:'摺好的被子', at:'早上・事務所門口', seq:[nar('gi', {}, `門口放著${h.name}的被子，摺得很整齊。`, { min:2600 }), nar('gi', {}, '旁邊有一張紙條：「我去做工，換回來了。」', { r0:2600, min:2200 }), nar('gi', {}, '遠遠的路上，一大一小兩個人走遠了。', { r0:4600, min:1600 }), me('gi', {}, '債被子', { r0:7000 })], end:() => { over(h); fx(de.moveEnd); logLife('被子回來了'); ev('', '摺好的被子', `${ZH}去做工，把${h.name}的被子換回來了`); } }; },
});
Object.assign(OPN, { sg0:{ h:[6.5, 11], m:1, l:'老闆，我的老朋友來了！', e:'開心' }, sg1:{ h:[17.5, 21.5], l:'老闆，阿正來了。你可以聽他說一下嗎？', e:'疑惑' }, sgl:{ h:[6.5, 10], m:1, l:'老闆，有信。', e:'疑惑' }, sg2:{ h:[6.5, 10], m:1, l:'老闆，門口有人坐著。', e:'緊張' }, sg3:{ h:[19, 22.3], l:'老闆，我找到他了。', e:'難過' },
  sge:{ h:[6.5, 10], m:1, get l(){ return chO(H(), ['老闆，有人來找我們。', '老闆，陪我去一趟神殿好不好？', '老闆，門口有東西。']); }, e:'無言' } });
// 討債的人白天坐在事務所門口：村民繞開，他走過去會停一下
const CX = () => VD.office + 37, sitC = h => { const c = cur(h); return !!(c && c.k === 'debt' && (c.s === 'sg3' && c.sit || c.s === 'sg2' && dk() >= c.at)); };
function drawC(now){ if (!sitC(H()) || !seen(CX())) return; const a = day(7, 19); if (!a) return; const x = CX(), t = VT.office || 0, y = V_BASE + VOFF[t] + 6; ctx.save(); ctx.globalAlpha = a; sit(A.stool())(x, y + 2); drawSprite(ctx, A.COL, x, y - 2, false, now, { moving:false, noEmo:true, crouch:true, left:true, expr:'normal' }); sit(A.abac())(x - 7, y + 5); ctx.restore();
  if (a === 1) for (const p of vilPos.values()) { if (p.in || p.cl || (p.t || 0) !== t) continue; if (Math.abs(p.x - x) < 24) { p.ty = 138; p.dq = 1; } else if (p.dq) { p.ty = 130; p.dq = 0; } } }

// ================= 三 回來的只有他 =================
const la = N.last, mc = () => { const n = npc('merc'); return n && n.alive && !n.gone ? n : null; }, busyM = h => (S.queue || []).some(x => x.comp === 'merc') || !!(h.mission && h.mission.comp === 'merc') || !!(h.offMis && h.offMis.o && h.offMis.o.comp === 'merc');
const MN = () => S.dqM ? S.dqM.p.name : (mc() || { name:'他' }).name, SIS = () => `${MN()}的姊姊`;
T.last = { first:'lo1', can:h => { const n = mc(); return !!n && n.aff >= la.aff && n.id !== h.partner && !n.mate && !((n.sick || 0) > dk()) && !busyM(h); }, ok:(h, c) => c.s !== 'low' || !!mc() && mc().name === c.nm, stop:(h, c) => ev('', '今晚的委託', `${c.nm}不在了，那件委託退回去了`) };
Object.assign(PG, {
  lo1:h => { const M = mc(), nm = M.name; return { n:'今晚的委託', at:'傍晚・事務所', seq:[nar('la', {}, `桌上有一張委託：今晚帶一車藥過山，${fmt(la.pay)} 金。`, { min:1800 }), nar('la', {}, `${nm}的手還包著，是上次出任務弄傷的。`, { r0:1800, min:1000 }), me('la', {}, '回等一週')],
    ask:{ sc:'la', c:{}, t:'他在等你說話。', sure:SURE, o:[['go', '今晚就去', `收 ${fmt(la.pay)} 金，可能有人回不來`], ['back', '等一週', `報酬剩 ${fmt(la.less)} 金，這週不能雇${nm}`]] },
    pick:i => { noComp('merc');
      if (i) { begin(h, 'last', { nm, ch:9 }); Q(h).n--; step(h, 'low', 1); return [np('la', { p:2 }, nm, 'n傭兵_好好吃飯', { min:900 }), me('la', { p:2 }, '回謝謝')]; }
      const p = JSON.parse(JSON.stringify(M)); p.seed = M.seed ?? M.id; p.id = 'dqm' + S.day; S.dqM = { p, g:S.gen }; begin(h, 'last', { nm }); M.gone = 'dq'; S.dqB = { nm, w:dk() + 1, g:S.gen }; noLz(h); step(h, 'lo2', la.sis); S.gold += la.pay; finEv(la.pay, '帶藥過山的委託'); (S.dqL = S.dqL || []).push({ n:nm, g:la.pay });
      return [nar('la', { p:1 }, '他們拿起燈籠，出門了。', { min:3000 }), nar('lb', { p:0 }, '兩個人拉著藥車，走進山裡。', { min:6000 }), nar('lb', { p:1 }, '燈籠的光越來越小。', { min:4600 }), nar('lb', { p:2 }, '深夜。|只有一盞燈，走回來。', { min:[1500, 6000] }), nar('lc', {}, `${h.name}手上拿著${nm}的外套。`, { min:1600 }), me('lc', {}, '回送到了'), nmd(me('lc', {}, '回回不來'), nm), ckHush('你'), me('lc', {}, '回叫我先走'), ckHush('你')]; },
    end:() => { if (S.dqB) ev('bad', '今晚的委託', `藥送到了，收到 ${fmt(la.pay)} 金。只有${h.name}一個人回來`); else ev('', '今晚的委託', `你們說好等一週，等${nm}的手好一點`); } }; },
  low:h => { const M = mc(), nm = M.name; return { must:1, n:'三碗燉肉', at:'傍晚・事務所', seq:[nar('le', {}, `這週${h.name}和${nm}一起把藥送過山，都回來了。`, { min:1600 }), np('le', {}, nm, 'n傭兵_肉'), nar('le', {}, '三個人一起吃燉肉，吃到很晚。')], end:() => { over(h); S.gold += la.less; finEv(la.less, '帶藥過山的委託'); affAdd('merc', la.lessAff); fx(la.less_); logLife(`跟${nm}一起帶藥過山，平安回來`); ev('good', '三碗燉肉', `${h.name}和${nm}平安回來，收到 ${fmt(la.less)} 金`); } }; },
  lo2:h => { const nm = MN(); return { must:1, n:'他的姊姊', at:'早上・事務所', seq:[nar('ld', {}, `${nm}的姊姊坐在事務所裡。|她抱著他的外套，抱得很緊。`, { min:1800 }), np('ld', {}, SIS(), 'n姊姊_怎麼走的', { min:1000 }), ckHush(h.name), ckHush('你')],
    ask:{ sc:'ld', c:{}, t:'她在等你說話。', sure:SURE, o:[['say', '說實話：是我急著要錢', '名聲會變差'], ['hand', '說他很勇敢，救了大家', `${h.name}會聽到，信任會少很多`], ['back', `讓${h.name}自己說`, `${h.name}會一個人扛下來，壓力每週多一點`]] },
    pick:i => { const c = cur(h); c.ch = i; step(h, 'loe', la.end[i]);
      if (i === 0) { fx(la.truth); addFame(la.truthFame); logLife(`老闆對${nm}的姊姊說了實話`); return [nar('ld', { bag:1 }, '你說，是你急著要錢。|你把那袋錢推過去。', { min:2200 }), nar('ld', { go1:1 }, '她看著那袋錢，沒有收。|她站起來，走了。', { min:3600 }), me('ld', { go1:1 }, '回沒有騙', { r0:3600 })]; }
      if (i === 1) { fx(la.brave); logLife(`老闆跟${nm}的姊姊說，他很勇敢`); return [np('ld', { cry:1 }, SIS(), 'n姊姊_謝謝', { min:900 }), nar('ld', { cry:1, out:1 }, `${h.name}一直低著頭。話還沒說完，他就走出去了。`, { r0:1800, min:2600 })]; }
      fx(la.self); c.wn = 0; logLife(`跟${nm}的姊姊說，是他沒有等`); return [nar('ld', { back:1 }, `你退到後面，讓${h.name}自己說。`, { min:1400 }), me('ld', { back:1 }, '回沒有等他', { min:1800 }), ckHush(SIS()), nar('ld', { back:1, pat:1 }, '她拍拍他的手，走了。', { min:2600 })]; },
    end:() => { const i = cur(h).ch; ev('warn', '他的姊姊', ['她沒有收你的錢，走了', '她哭著跟你們道謝', `${h.name}說，是他沒有等${nm}`][i]); } }; },
  loe:h => { const i = cur(h).ch, nm = MN(), fin = () => { over(h); S.dqM = null; };
    if (i === 0) return { must:1, n:'留給你們的位子', at:'早上・墓園', seq:[nar('lf', { m:'in' }, `你們去墓園看${nm}。|他的姊姊，已經在那裡了。`, { min:2800 }), nar('lf', { mv:1 }, '她沒有說話，往旁邊讓了一步。', { min:3400 }), me('lf', { mv:1 }, '回帶花', { r0:3400 }), ckHush('你')], end:() => { fin(); fx(la.truthEnd); logLife(`去墓園看${nm}`); ev('', '留給你們的位子', `${nm}的姊姊讓了一個位子給你們`); } };
    if (i === 1) return { must:1, n:'一籃水果', at:'早上・事務所門口', seq:[nar('lg', {}, `${nm}的姊姊寄來一籃水果。|卡片上寫著：「謝謝你們陪他。」`, { min:2400 }), nar('lg', { off:1 }, `${h.name}把籃子放下，走開了。`, { min:3600 }), ckHush('你')], end:() => { fin(); Q(h).fruit = dk(); Q(h).fn = nm; fx(la.braveEnd); logLife(`${nm}的姊姊寄來一籃水果`); ev('warn', '一籃水果', `卡片上寫「謝謝你們陪他」。${h.name}沒有吃`); } };
    return { must:1, n:'還亮著的燈', at:'深夜・事務所', seq:[nar('lh', {}, `事務所的燈還亮著。|${h.name}一個人坐著，${nm}的外套放在膝蓋上。`, { min:2400 }), me('lh', {}, '回睡不著'), nar('lh', { sit:1 }, '你坐到他旁邊。', { min:1500 }), ckHush(h.name), ckHush('你'), nar('lh', { sit:1 }, '你們坐了很久，沒有說話。', { r0:3000, min:1000 })], end:() => { fin(); fx(la.selfEnd); logLife('睡不著的那天晚上，老闆陪他坐著'); ev('', '還亮著的燈', `你陪${h.name}坐了很久`); } }; },
});
Object.assign(OPN, { lo1:{ h:[17.5, 21.5], l:'老闆，有件急的委託。', e:'緊張' }, low:{ h:[17.5, 21.5], l:'老闆，藥送到了！', e:'開心' }, lo2:{ h:[6.5, 10], m:1, l:'老闆……他的姊姊來了。', e:'難過' },
  loe:{ get h(){ return chO(H(), [[6.5, 10], [6.5, 10], [20.5, 22.5]]); }, get m(){ return chO(H(), [1, 1, 0]); }, get l(){ return chO(H(), ['老闆，今天可以陪我去墓園嗎？', '老闆，有人寄東西來。', '……老闆，你還沒睡嗎？']); }, e:'難過' } });
// 那一週他就不在村子裡了；下一週早上村子才知道，照遊戲原本的喪事走
const noLz = h => { if (S.lz && S.lz.id === 'merc') S.lz = null; if (h.lzWant && h.lzWant.id === 'merc') h.lzWant = null; };
function bury(){ const b = S.dqB, n = npc('merc'); S.dqB = null; if (!n || n.gone !== 'dq') return; n.gone = null; noComp('merc'); if (n.alive && n.name === b.nm) npcDies(n, '走了那條山路，沒有回來'); }
{ const c0 = canComp; canComp = function(n){ const c = cur(H()); return n && n.role === 'merc' && c && c.s === 'low' ? false : c0.apply(this, arguments); }; }
// 錢頁最下面那一行，換勇者也留著
{ const m0 = moneyView; moneyView = function(){ return m0.apply(this, arguments) + (S.dqL || []).map(x => `<div class="f12 mu bzc" style="padding:6px 0 2px">${esc(x.n)}沒有回來的那一晚　${fmt(x.g)} 金</div>`).join(''); }; }
// 每過一週（離線的週不算）
CKB.week = h => { const q = h && h.dq, c = cur(h); if (!q || gone(h)) return;
  if (sitC(h) && c.sit && c.wn < de.wkMax) { c.wn++; fx(de.wk); (S.npcs || []).forEach(n => { if (n.alive && !n.gone && n.role !== 'rival' && n.id !== h.partner) n.aff = clamp(n.aff + de.wkAff, 0, 100); }); ev('warn', '門口的人', '討債的人又坐了一週，村民都繞開事務所'); }
  if (c && c.k === 'last' && c.s === 'loe' && c.ch === 2 && c.wn < la.wkMax) { c.wn++; fx(la.wk); }
  if (q.fruit && dk() - q.fruit >= 48 && CKB.okH(h) && !h.jl) { q.fruit = dk(); fx(la.fruit); ev('', '一籃水果', `${q.fn}的姊姊又寄來一籃水果。${h.name}把籃子放下，走開了`); } };

// ================= 每週輪到誰 =================
const mourn = on => !!(S.graveGo || (S.byeL || []).length || !on && S.byeV /* 老村民來道別：只擋開始，不擋演到一半的 */ || (S.lfeQ || []).some(x => x.k === 'grave'));
const dkbOn = h => { const b = h.dkb; return !!(b && (b.job || b.pot && dk() >= b.pot - 4) || h.jl || h.fg && !h.fg.end); };   // 那袋錢、頂罪的人還有事沒完
const lastW = h => Math.max((h.dq && h.dq.last) ?? -99, (h.dkb && h.dkb.last) ?? -99, h.fg && h.fg.e || -99, h.tag ? h.tag.d * 4 : -99);   // 頂罪的人演完、關完出來那天也算
const used = h => (h.dq ? h.dq.n : 0) + (DKB.n(h) > 0 ? 1 : 0);
const calm = h => !CKB.on(h) && !DKB.stopK(h) && !(h.ck && h.ck.s === 0 && !h.ck.end) && !(h.qr && h.qr.s != null) && !(h.hb && !h.hb.end && h.hb.s < 3) && !DKR.poor() && !S.dkQ && !DKB.busy() && !mourn();
function start(h){ if (S.day < N.first || S.day - (h.joined || 0) < N.join || (h.age || 0) < 21 || youth(h) || h.jl || used(h) >= N.max || dk() - lastW(h) < N.gap || dkbOn(h) || (S.queue || []).some(x => x.ug && !x.last) || S.dqB || !calm(h)) return null; const q = Q(h);
  if (q.plan && q.seen[q.plan.k]) q.plan = null; if (!q.plan) { const K = Object.keys(T).filter(k => !q.seen[k] && T[k].can(h)); if (!K.length) return null; q.plan = { k:pick(K), w:dk() + ri(...N.wait) }; }
  if (dk() < q.plan.w) return null; if (!T[q.plan.k].can(h)) { q.plan = null; return null; } return wkOf() !== 1 ? null : q.plan.k === 'debt' && !q.plan.s0 ? 'sg0' : T[q.plan.k].first; }   // 只在換月後第一週開始：接下來幾段才不會碰到換月那週
function due(h){ const c = cur(h); if (!c || !c.s || dk() < c.at) return null; if (T[c.k].ok && !T[c.k].ok(h, c)) { if (T[c.k].stop) T[c.k].stop(h, c); over(h); return null; } if (S.dkQ || (S.debtDays || 0) >= 2 || S.dqB || mourn(1)) return null; return T[c.k].when && !T[c.k].when(h, c) ? null : c.s; }
{ const m0 = CKB.more; CKB.more = h => { const k = m0(h); if (gone(h) || offline) return k; if (h.dq && h.dq.mail && dk() >= h.dq.mail && !cur(h) && !mourn() && (S.debtDays || 0) < 2) return k || 'sgl'; if (cur(h)) return due(h) || (['dkh', 'dkc', 'dkg'].includes(k) ? k : null); return k || start(h); }; }
Object.assign(CKB.PG, PG); Object.assign(CKB.OPN, OPN);
DK3.add = () => { Object.assign(CKB.PG, PG); Object.assign(CKB.OPN, OPN); };
{ const o0 = CKB.other; CKB.other = h => !!cur(h) || o0(h); }   // 演到一半：徽章故事、吵架、受傷硬撐先不開始
const room = h => !!(h && h.dq) && !!(h.dq.plan && h.dq.plan.s0 && dk() - h.dq.plan.s0 < N.debt.hold) || !!(h && h.dq) && DKB.n(h) === 0 && (h.dq.n >= N.max || dk() - (h.dq.last ?? -99) < N.gap);   // 那袋錢還沒開始過：名額滿了、還沒隔 24 週，都不來
{ const k0 = DKB.ok; DKB.ok = h => !cur(h) && !room(h) && k0(h); }   // 那袋錢也先不來；已經走進兩個的，不再有新的
{ const u0 = DKB.ugPush; DKB.ugPush = h => cur(h) || room(h) ? true : u0(h); }
// 第 2 段以後，「！」一直沒有點：第一次沒點的那週記下來，之後的週直接演
let T0 = 0;
function late(h){ const q = h.dq, c = cur(h) || (q && q.mail && dk() >= q.mail ? q.ml = q.ml || { s:'sgl', at:q.mail } : null), O = c && c.s && CKB.OPN[c.s], hr = hourOf(), no = S.ckNo; if (O && no === dk() && dk() >= c.at && c.no == null) c.no = dk();
  if (!O || c.no == null || dk() <= c.no || S.ckEw === dk() || hr < O.h[0] + .4 || hr >= O.h[1] || heroMap(h) !== 'vil' || S.agOut || S.tut && S.tut.on && (S.tut.line || S.tut.fk) || ckPageOn() || hidOpening() || !crisFree() || sleeping()) { T0 = 0; return; }
  if ((T0 += 1000) < 3000) return; T0 = 0; S.ckNo = null; if (CKB.due() !== c.s || CKB.play(c.s) === false) S.ckNo = no; }

// ================= 村子裡看得到的 =================
const err = e => { if (!DK3.err) { DK3.err = 1; console.error(e); } }, seen = x => Math.abs(x - cam.x) < 180 / cam.z + 40, sit = c => (x, y) => ctx.drawImage(c, Math.round(x - c.width / 2), Math.round(y - c.height));
const day = (a, b) => { const hr = hourOf(); return hr >= a && hr < b ? clamp(Math.min(hr - a, b - hr) / .4, 0, 1) : 0; }, near = (x, d) => V.x != null && !V.inside && (V.t || 0) === (DK3.ft || 0) && heroMap(H()) === 'vil' && Math.abs(V.x - x) < d;
const FX = () => VD.clinic + 30, FY = () => V_BASE + VOFF[VT.clinic || 0] + 6;
// 受傷的朋友：白天坐在診所門口，劍靠在旁邊
function drawF(now){ const f = S.dqF; if (!f || !f.sit || f.g !== S.gen || gone(H()) || !seen(FX())) return; const a = day(8, 17); if (!a) return; const x = FX(), y = FY(); ctx.save(); ctx.globalAlpha = a; sit(A.stool())(x, y + 2); sit(A.sword())(x + 13, y + 1); drawSprite(ctx, f.p, x, y - 2, false, now, { moving:false, noEmo:true, crouch:true, left:true, expr:'normal' }); const q = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); }; A.wrap(q, x + 2, y - 7); ctx.restore(); }
DK3.draw = [drawF, drawC];
{ const c0 = DKB.chair; DKB.chair = now => { c0(now); DK3.draw.forEach(f => { try { f(now); } catch (e) { err(e); } }); }; }
{ const c0 = chatter; chatter = function(){ const h = H(); if (h && h.dq && dk() < (h.dq.cold || 0)) { say(L('賣冷淡')); return; } return c0.apply(this, arguments); }; }
let SAY = -1e9, HOLD = 0; { const t0 = ydHold; ydHold = function(){ return performance.now() < HOLD || t0.apply(this, arguments); }; }   // 他停下來，跟坐著的人說話
 DK3.walk = [h => { const p = h.dq && h.dq.plan, w = p && p.s0 ? dk() - p.s0 : 0; if (!(w >= 4 && w < N.debt.meet) || p.th || !day(8, 18)) return null; p.th = 1; return '債想朋友'; }, h => sitC(h) && day(7, 19) && (V.t || 0) === (VT.office || 0) && Math.abs(V.x - CX()) < 34 ? '債門口' : null, h => S.dqF && S.dqF.sit && day(8, 17) && (V.t || 0) === (VT.clinic || 0) && Math.abs(V.x - FX()) < 40 ? '賣看朋友' : null];
// 還清之後：每 12 週，孩子早上抱著麵包來事務所門口，共 8 次
const KX = () => VD.office + 50, brOn = h => { const b = h.dqBr; return !!b && b.v0 === dk() && !gone(h) && !h.jl && !(h.bedDays > 0); }, brGo = h => brOn(h) && !h.dqBr.sd && !offline && !!day(7, 12);   // 今天早上還沒跟孩子說到話
function bread(h){ const b = h.dqBr; if (!b || b.end) return; const all = Math.round(b.t / de.br.ev), i = Math.min(all, Math.floor((dk() - b.w) / de.br.ev)); if (i <= b.n) return; const m = i - b.n, now = dk() - b.w === i * de.br.ev; b.n = i; if (i >= all) b.end = 1; if (now) { b.v0 = dk(); b.sd = 0; }
  ev(b.end ? '' : 'good', b.end ? '最後一次麵包' : '麵包來了', (now && m === 1 ? `${ZH}的孩子送麵包來了` : `你不在的時候，${ZH}的孩子送了 ${m} 次麵包`) + (b.end ? `。他要去店裡幫忙了，打怪攻擊 +${b.v}% 到這裡結束` : '')); }
function drawK(now){ const h = H(); if (!brOn(h) || !seen(KX())) return; const a = day(7, 12); if (!a) return; const x = KX(), t = VT.office || 0, y = V_BASE + VOFF[t] + 7; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(.8, .8); drawSprite(ctx, A.KID, 0, Math.floor(now / 260) % 6 === 0 ? -2 : 0, false, now, { moving:false, noEmo:true, left:true, expr:'happy' }); ctx.restore(); ctx.save(); ctx.globalAlpha = a; sit(A.loaf(0))(x - 8, y - 1); ctx.restore(); }
DK3.draw.push(drawK);
DK3.walk.push(h => { const b = h.dqBr; if (!brOn(h) || b.sd || !day(7, 12) || (V.t || 0) !== (VT.office || 0) || Math.abs(V.x - KX()) > 62) return null; b.sd = 1; return b.end ? '債最後麵包' : '債麵包到了'; });
// 送麵包那天早上，他先走去事務所門口，說完才出門
{ const g0 = vilGoal; vilGoal = function(h){ const g = g0.apply(this, arguments); return brGo(h) && !sleeping() && hourOf() < 9.5 && !(g && ['office', 'clinic', 'arena'].includes(g[0])) ? ['office', 0] : g; }; }
{ const w0 = CKB.wake; CKB.wake = h => Math.max(w0(h), h === H() && brGo(h) ? 9.5 : 0); }
{ const c0 = chipsOf; chipsOf = function(h){ const c = c0.apply(this, arguments); if (brdMul(h) > 1) c.unshift(['g', `麵包・打怪攻擊 +${h.dqBr.v}%`]); return c; }; }
function tick(){ if (!S || !S.hero || offline) return; const h = H(); if (!gone(h)) bread(h); if (S.dqB && (S.dqB.g !== S.gen || dk() > S.dqB.w || dk() === S.dqB.w && hourOf() >= 7 && !ckPageOn() && !sleeping())) bury(); if (S.dqF && S.dqF.g !== S.gen) S.dqF = null; if (S.dqM && S.dqM.g !== S.gen) S.dqM = null; if (gone(h)) return;  if (cur(h) || h.dq && h.dq.mail) late(h); const now = performance.now(); if (h.jl || heroMap(h) !== 'vil' || V.inside || V.x == null || BUB.cur || ckPageOn() || sleeping() || now - SAY < 150000 && !brGo(h)) return; for (const f of DK3.walk) { const g = f(h); if (g) { SAY = now; HOLD = now + 4200; say(L(g)); return; } } }
setInterval(() => { try { tick(); } catch (e) { err(e); } }, 1000);
})();
