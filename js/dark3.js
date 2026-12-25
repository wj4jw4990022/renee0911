// §惡-10　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · dark3.js：黑暗故事怎麼排、「賣掉的路線」「他簽的名字」「回來的只有他」（方絢 12/25「你先繼續做，數值我們晚點討論」；順序表 專案資料夾 黑暗故事三個_1225/事件順序表.md）
//   h.dq＝{ n:走進過幾個, last:上一個哪一週結束, seen:{ 遇過的 }, plan:{ k:下一個, w:哪一週 }, cur:{ k, s:下一段, at:哪一週, … }, cold:冷淡到哪一週, noHeart:不再說心事 }
//   S.dqF＝{ p:受傷的朋友, sit:坐在診所門口, g:哪一代 }；場景 dark3room.js、話 dark_lines.js；每週輪到誰排在 fallguy.js 後面
//   數值全部集中在 DK3.N（暫定，等方絢談）
'use strict';
const DK3 = {};
(() => {
const { me, np, nar } = CKB.T, L = CKB.L, A = window.D3ART;
const N = DK3.N = { max:2 /* 一位勇者最多走進幾個 */, gap:24 /* 兩個中間隔幾週 */, first:12 /* 遊戲第幾個月後 */, join:6 /* 新勇者來滿幾個月 */, wait:[2, 10] /* 條件都對了，再過幾週才來 */,
  sell:{ aff:40, pay:1500, hurt:2, book:3, end:4, cold:4, tell:{ trust:-30, mood:-20, stress:10 }, tellEnd:{ trust:8, mood:8 }, lie:{ trust:-3, stress:4 }, lieEnd:{ mood:-8, stress:8 }, give:{ trust:-15, mood:-12, stress:6 }, giveEnd:{ trust:4, mood:8 }, hit:{ mood:-15, stress:10 } } };
const fx = o => Object.entries(o).forEach(([k, v]) => adj(k, v));
const gone = h => !h || ['dead', 'retired', 'left', 'dying'].includes(h.act);
const Q = h => h.dq || (h.dq = { n:0, seen:{} }), cur = h => h && h.dq && h.dq.cur || null;
DK3.cur = cur;
const owes = () => typeof DKR !== 'undefined' && DKR.lock() || !!S.pay && S.pay.g === S.gen && S.pay.owe > 0;
const cant = g => owes() ? `要付 ${fmt(g)} 金・先補上欠他的薪水` : S.gold < g ? `要付 ${fmt(g)} 金・錢不夠` : '';
const SURE = '再按一次才算。真的要？';
const step = (h, s, w) => { const c = cur(h); c.s = s; c.at = dk() + w; };
const begin = (h, k, o) => { const q = Q(h); q.seen[k] = 1; q.plan = null; q.n++; q.cur = Object.assign({ k }, o); };
const skip = (h, k) => { const q = Q(h); q.seen[k] = 1; q.plan = null; q.last = dk(); };   // 第一段就拒絕：不算名額，一樣要隔 24 週
const over = h => { const q = Q(h); q.cur = null; q.last = dk(); };
const noComp = id => { (S.queue || []).forEach(x => { if (x.comp === id) x.comp = null; }); const h = H(); if (h.offMis && h.offMis.o && h.offMis.o.comp === id) h.offMis.o.comp = null; };   // 已經約好一起去的，那個人不在了
const PG = DK3.PG = {}, OPN = {}, T = DK3.T = {};

// ================= 一 賣掉的路線 =================
const moon = () => { const n = npc('rival2'); return n && n.alive && !n.gone ? n : null; }, FN = () => S.dqF ? S.dqF.p.name : '朋友', sl = N.sell;
T.sell = { first:'sl1', can:h => { const n = moon(); return !!n && n.aff >= sl.aff && n.id !== h.partner && (n.age || 0) < 57 && !((n.sick || 0) > dk()); },
  ok:(h, c) => c.s !== 'sl2' || !!moon() && moon().name === c.nm };   // 等的時候那個人過世、換人了：故事停住
Object.assign(PG, {
  sl1:h => { const M = moon(), nm = M.name; return { n:'買消息的人', at:'晚上・事務所', seq:[nar('sa', { p:0 }, '一個戴帽子的人走進來，把一袋錢放在桌上。', { min:2600 }), np('sa', { p:1 }, '戴帽子的人', 'n買消息_開口')],
    ask:{ sc:'sa', c:{ p:1 }, t:`${nm}是${h.name}的朋友。${h.name}上次吃飯時，跟你提過${nm}下下週要走哪條路。`, sure:SURE, o:[['bag', '告訴他', `收 ${fmt(sl.pay)} 金，${nm}可能會受傷`], ['back', '不說', `他會走，${h.name}不會知道這件事`]] },
    pick:i => { if (i) { skip(h, 'sell'); return [nar('sa', { p:3 }, '你搖搖頭。他把錢袋收回去，走了。', { min:3200 })]; }
      begin(h, 'sell', { nm }); step(h, 'sl2', sl.hurt); S.gold += sl.pay; finEv(sl.pay, '不認識的人'); return [nar('sa', { p:2 }, '他把那條路記在紙上，沒有再說話。', { min:2300 }), nar('sa', { p:2 }, '錢袋留在桌上。', { r0:2300, min:2400 })]; },
    end:() => { const c = cur(h); ev(c ? 'warn' : '', '買消息的人', c ? `你說出了${nm}要走的路，收了 ${fmt(sl.pay)} 金` : '你沒有說。那個人走了'); } }; },
  sl2:h => { const M = moon(), nm = M.name; keepF(M); return { must:1, n:'掉在路上的劍', at:'村外的路上', seq:[nar('sb', {}, `有人在路上等${nm}。早上經過的人，只看到掉在地上的劍。`, { min:2200 }), nar('sc', { m:'in' }, `${nm}被送到我們村的診所。${h.name}一直坐在床邊。`, { min:2000 }), np('sc', { doc:1 }, '醫生', 'n醫生_手'), np('sc', { talk:1 }, nm, 'n朋友_幸好有你'), me('sc', {}, '賣床邊')],
    end:() => { S.dqF = S.dqF || {}; S.dqF.sit = 1; S.dqF.g = S.gen; noComp('rival2'); succeed(M, `${M.title}${nm}手受了傷，不能再當勇者`); fx(sl.hit); logLife(`${nm}在路上被人埋伏，再也拿不了劍`); step(h, 'sl3', sl.book); ev('bad', '出事了', `${nm}的手受了傷，以後拿不了劍。他留在我們村養傷，${h.name}每週都去看他`); } }; },
  sl3:h => ({ must:1, n:'帳本裡的一行', at:'晚上・事務所', seq:[me('se', { e:'無言' }, '賣整理帳本'), nar('sd', { v:fmt(sl.pay) }, `有一行寫著「不認識的人」。日期是${FN()}出事的兩週前。`, { min:1900 }), me('se', { e:'緊張' }, '賣什麼錢')],
    ask:{ sc:'se', c:{ e:'緊張' }, t:'他在等你說話。', sure:SURE, o:[['say', '說實話', '他會很難過，好幾週不想跟你說話'], ['hand', '說是跑業務的錢', '他會相信你，可是以後不再跟你說心事'], ['bag', `把錢全部給${FN()}`, `付 ${fmt(sl.pay)} 金，他們會知道是你說的`, cant(sl.pay)]] },
    pick:i => { const c = cur(h); c.ch = i; const nm = FN(); step(h, 'sle', sl.end);
      if (i === 0) { fx(sl.tell); Q(h).cold = dk() + sl.cold; if (S.dqF) S.dqF.sit = 0; logLife(`知道了是老闆說出${nm}要走的路`); return [nar('se', { e:'難過' }, '你把那天晚上的事，全部告訴他。', { min:1400 }), me('se', { key:1 }, '賣放鑰匙', { min:5000 }), nar('sf', { m:'in' }, `他去跟${nm}說了。後來，診所的簾子一直拉著，沒有人開門。`, { min:2600 })]; }
      if (i === 1) { fx(sl.lie); Q(h).noHeart = 1; logLife('問過老闆一筆錢是哪裡來的'); return [me('se', { shut:1 }, '賣那就好', { min:5800 })]; }
      S.gold -= sl.pay; finEv(-sl.pay, `給${nm}的錢`); fx(sl.give); Q(h).cold = dk() + sl.cold; if (S.dqF) S.dqF.sit = 0; logLife(`跟老闆一起把錢拿去給${nm}`);
      return [me('se', { e:'難過' }, '賣知道了'), nar('sc', { bag:1 }, `你們一起去診所。你把錢袋放在${nm}的床邊。`, { min:1500 }), np('sc', { bag:1 }, nm, 'n朋友_是你們', { r0:1500, min:900 }), nar('sc', { bag:1, turn:1 }, '他收下了。然後把臉轉向牆壁。', { min:2400 })]; },
    end:() => { const i = cur(h).ch; ev(i === 1 ? '' : 'warn', '帳本裡的一行', [`${h.name}把事務所的鑰匙放在桌上，好幾週不想說話`, `${h.name}說：「喔。那就好。」`, `${FN()}收下了錢，不想再見你們`][i]); } }),
  sle:h => { const i = cur(h).ch, nm = FN(), fin = () => { if (S.dqF) S.dqF = null; over(h); };
    if (i === 0) return { must:1, n:'桌上的鑰匙', at:'早上・事務所', seq:[nar('sg', { m:'in' }, `${nm}搬走了，沒有說要去哪裡。那把鑰匙還在桌上。`, { min:1900 }), me('sg', {}, '賣看鑰匙'), nar('sg', { tk:1 }, '他把鑰匙收回口袋。', { min:1300 })], end:() => { fin(); Q(h).cold = 0; fx(sl.tellEnd); logLife('把事務所的鑰匙拿回去了'); ev('', '桌上的鑰匙', `${h.name}把鑰匙拿回去了。他說，他還沒有原諒你`); } };
    if (i === 1) return { must:1, n:'交給他的劍', at:'白天・驛馬車站', seq:[nar('sh', { p:0 }, `${nm}要回老家了。他把自己的劍交給${h.name}。`, { min:2600 }), np('sh', { p:0 }, nm, 'n朋友_送劍', { r0:2600 }), nar('sh', { p:1 }, `馬車走遠了。${h.name}抱著劍，看了你一眼。`, { min:5600 }), me('sh', { p:1 }, '賣沒有問', { r0:5600 })], end:() => { fin(); fx(sl.lieEnd); logLife(`${nm}回老家了，把劍留給他`); ev('warn', '交給他的劍', `${nm}回老家了。${h.name}沒有再問那筆錢`); } };
    return { must:1, n:'沒有寫字的信', at:'白天・事務所', seq:[nar('sj', { nm }, `郵差送來一封信。裡面沒有寫字，只有一張畫。${nm}開了一間小店。`, { min:1600 }), nar('sj', { nm }, '招牌的字歪歪的，是用左手寫的。', { r0:1600, min:900 }), nar('si', {}, `${h.name}把畫貼在牆上。`, { min:1600 }), me('si', {}, '賣貼畫', { r0:1600 })], end:() => { fin(); Q(h).cold = 0; fx(sl.giveEnd); logLife(`收到${nm}寄來的畫，他開了一間小店`); ev('good', '沒有寫字的信', `${nm}用那筆錢開了一間小店`); } }; },
});
Object.assign(OPN, { sl1:{ h:[19.5, 22], l:'老闆，有人找你。我先出去。', e:'疑惑' }, sl2:{ h:[7, 17], l:'老闆……他出事了。', e:'緊張' }, sl3:{ h:[19, 22.3], l:'老闆，我幫你整理了帳本。', e:'無言' }, sle:{ h:[8, 17], l:'老闆，你來一下。', e:'無言' } });
function keepF(n){ if (S.dqF && S.dqF.p) return; const p = JSON.parse(JSON.stringify(n)); p.seed = n.seed ?? n.id; p.id = 'dqf' + S.day; S.dqF = { p, sit:0, g:S.gen }; }
// 說謊的那條：之後他不再說心事
{ const m0 = heartMsg; heartMsg = function(h){ if (h && h.dq && h.dq.noHeart) return; return m0.apply(this, arguments); }; }
{ const d0 = heartDate; heartDate = function(h){ if (h && h.dq && h.dq.noHeart) return; return d0.apply(this, arguments); }; }
{ const o0 = heartOpen; heartOpen = function(h){ if (h && h.dq && h.dq.noHeart) { say(L('賣沒什麼')); return; } return o0.apply(this, arguments); }; }

// ================= 每週輪到誰 =================
const mourn = () => !!(S.graveGo || (S.byeL || []).length || S.byeV || (S.lfeQ || []).some(x => x.k === 'grave'));
const dkbOn = h => { const b = h.dkb; return !!(b && (b.job || b.pot && dk() >= b.pot - 4) || h.jl || h.fg && !h.fg.end); };   // 那袋錢、頂罪的人還有事沒完
const lastW = h => Math.max((h.dq && h.dq.last) ?? -99, (h.dkb && h.dkb.last) ?? -99);
const used = h => (h.dq ? h.dq.n : 0) + (DKB.n(h) > 0 ? 1 : 0);
const calm = h => !CKB.on(h) && !DKB.stopK(h) && !(h.ck && h.ck.s === 0 && !h.ck.end) && !(h.qr && h.qr.s != null) && !(h.hb && !h.hb.end && h.hb.s < 3) && !DKR.poor() && !S.dkQ && !DKB.busy() && !mourn();
function start(h){ if (S.day < N.first || S.day - (h.joined || 0) < N.join || (h.age || 0) < 21 || youth(h) || h.jl || used(h) >= N.max || dk() - lastW(h) < N.gap || dkbOn(h) || !calm(h)) return null; const q = Q(h);
  if (q.plan && q.seen[q.plan.k]) q.plan = null; if (!q.plan) { const K = Object.keys(T).filter(k => !q.seen[k] && T[k].can(h)); if (!K.length) return null; q.plan = { k:pick(K), w:dk() + ri(...N.wait) }; }
  if (dk() < q.plan.w) return null; if (!T[q.plan.k].can(h)) { q.plan = null; return null; } return wkOf() === 1 || wkOf() === 2 ? T[q.plan.k].first : null; }
function due(h){ const c = cur(h); if (!c || !c.s || dk() < c.at) return null; if (T[c.k].ok && !T[c.k].ok(h, c)) { if (T[c.k].stop) T[c.k].stop(h, c); over(h); return null; } if (S.dkQ || (S.debtDays || 0) >= 2 || mourn()) return null; return T[c.k].when && !T[c.k].when(h, c) ? null : c.s; }
{ const m0 = CKB.more; CKB.more = h => { const k = m0(h); if (gone(h) || offline) return k; if (cur(h)) return due(h) || (['dkh', 'dkc', 'dkg'].includes(k) ? k : null); return k || start(h); }; }
Object.assign(CKB.PG, PG); Object.assign(CKB.OPN, OPN);
DK3.add = () => { Object.assign(CKB.PG, PG); Object.assign(CKB.OPN, OPN); };
{ const o0 = CKB.other; CKB.other = h => !!cur(h) || o0(h); }   // 演到一半：徽章故事、吵架、受傷硬撐先不開始
{ const k0 = DKB.ok; DKB.ok = h => !cur(h) && !(DKB.n(h) === 0 && h && h.dq && h.dq.n >= N.max) && k0(h); }   // 那袋錢也先不來；已經走進兩個的，不再有新的
{ const u0 = DKB.ugPush; DKB.ugPush = h => cur(h) ? true : u0(h); }
// 第 2 段以後，「！」一直沒有點：過一週就直接演
let T0 = 0;
function late(h){ const c = cur(h), O = c && c.s && CKB.OPN[c.s], hr = hourOf(); if (!O || dk() <= c.at || CKB.due() !== c.s || S.ckEw === dk() || hr < O.h[0] + .4 || hr >= O.h[1] || heroMap(h) !== 'vil' || S.agOut || S.tut && S.tut.on && (S.tut.line || S.tut.fk) || ckPageOn() || hidOpening() || !crisFree() || sleeping()) { T0 = 0; return; } if ((T0 += 1000) < 3000) return; T0 = 0; CKB.play(c.s); }

// ================= 村子裡看得到的 =================
const err = e => { if (!DK3.err) { DK3.err = 1; console.error(e); } }, seen = x => Math.abs(x - cam.x) < 180 / cam.z + 40, sit = c => (x, y) => ctx.drawImage(c, Math.round(x - c.width / 2), Math.round(y - c.height));
const day = (a, b) => { const hr = hourOf(); return hr >= a && hr < b ? clamp(Math.min(hr - a, b - hr) / .4, 0, 1) : 0; }, near = (x, d) => V.x != null && !V.inside && (V.t || 0) === (DK3.ft || 0) && heroMap(H()) === 'vil' && Math.abs(V.x - x) < d;
const FX = () => VD.clinic + 30, FY = () => V_BASE + VOFF[VT.clinic || 0] + 6;
// 受傷的朋友：白天坐在診所門口，劍靠在旁邊
function drawF(now){ const f = S.dqF; if (!f || !f.sit || f.g !== S.gen || !seen(FX())) return; const a = day(8, 17); if (!a) return; const x = FX(), y = FY(); ctx.save(); ctx.globalAlpha = a; sit(A.stool())(x, y + 2); sit(A.sword())(x + 13, y + 1); drawSprite(ctx, f.p, x, y - 2, false, now, { moving:false, noEmo:true, crouch:true, left:true, expr:'normal' }); const q = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); }; A.wrap(q, x + 2, y - 7); ctx.restore(); }
DK3.draw = [drawF];
{ const c0 = DKB.chair; DKB.chair = now => { c0(now); DK3.draw.forEach(f => { try { f(now); } catch (e) { err(e); } }); }; }
{ const c0 = chatter; chatter = function(){ const h = H(); if (h && h.dq && dk() < (h.dq.cold || 0)) { say(L('賣冷淡')); return; } return c0.apply(this, arguments); }; }
let SAY = -1e9; DK3.walk = [h => S.dqF && S.dqF.sit && day(8, 17) && (V.t || 0) === (VT.clinic || 0) && Math.abs(V.x - FX()) < 40 ? '賣看朋友' : null];
function tick(){ if (!S || !S.hero || offline) return; const h = H(); if (S.dqF && S.dqF.g !== S.gen) S.dqF = null; if (DK3.tick) DK3.tick(h); if (gone(h)) return; if (cur(h)) late(h); const now = performance.now(); if (h.jl || heroMap(h) !== 'vil' || V.inside || V.x == null || BUB.cur || ckPageOn() || sleeping() || now - SAY < 150000) return; for (const f of DK3.walk) { const g = f(h); if (g) { SAY = now; say(L(g)); return; } } }
setInterval(() => { try { tick(); } catch (e) { err(e); } }, 1000);
DK3.kit = { me, np, nar, L, N, fx, Q, cur, begin, skip, step, over, cant, owes, SURE, PG, OPN, T, noComp, day, seen, sit, err, mourn, gone };
})();
