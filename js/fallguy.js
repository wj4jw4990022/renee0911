// §惡-9　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · fallguy.js：「頂罪的人」（方絢 12/25 選先做這一個、「維持 16+，寫到最黑」；方案由 Claude 自己定、數值由方絢定）
//   接在「那袋錢」第 5、6 次中間：衛兵抓錯人，抓了只是搬東西的年輕人。說不說，你來選。這段演完，第 6 次的袋子才會出現
//   h.fg＝{ ch:0 去說實話｜1 偷偷送錢｜2 什麼都不說, w:哪一週選的, end:結尾演過了 }；S.fgHouse＝從哪一週起那間屋子不亮了（跟著村子，下一位勇者也看得到）；S.fgGen＝哪一代遇到的（同一家人只會遇到一次）
//   場景 fallroom.js、話 dark_lines.js；每週輪到誰排在 darkbag.js 的那袋錢後面。換勇者：送錢的當作平安回家了，不說的只留下那間屋子
'use strict';
const FGB = {};
(() => {
const { me, np, nar } = CKB.T, L = CKB.L, BOY = '搬貨工', MOM = '搬貨工的媽媽';
// ================= 數值：都是暫定值，等方絢談 =================
const N = FGB.N = { gap:4 /* 第 5 次做完過幾週 */, pay:600 /* 偷偷送多少 */, back:12 /* 送錢：幾週後他回來 */, wait:4 /* 不說：媽媽等幾週 */,
  say:{ trust:8, stress:-6 }, sayEnd:{ trust:4, mood:10 }, give:{ trust:-2, stress:8 }, giveEnd:{ mood:-6, stress:4 }, hush:{ trust:-8, mood:-12, stress:10 }, hushEnd:{ trust:-4, mood:-15, stress:8 } };
const DEATH = 1;   // 1＝不說的結尾：他死在外面（不演過程，方絢 12/25 選的）；0＝只是沒有再回來
const fx = o => Object.entries(o).forEach(([k, v]) => adj(k, v));
const gone = h => !h || ['dead', 'retired', 'left', 'dying'].includes(h.act);
const winter = () => S.weather === 'snow' ? 1 : 0;
const used = () => S.fgGen != null && S.fgGen !== S.gen;   // 上一位勇者遇過了：這一位不會再遇到同一家人
FGB.done = h => !!(h && h.fg && h.fg.end) || used();
FGB.wait = h => !!(h && h.fg && h.fg.ch > 0 && !h.fg.end);   // 送錢、不說之後，等結尾的那段時間
const PG = {
  // ①② 衛兵抓錯人 → 晚上他來問你
  fg1:h => { const P = S.pay, poor = typeof DKR !== 'undefined' && DKR.lock() || !!P && P.g === S.gen && P.owe > 0, no = poor ? `要付 ${fmt(N.pay)} 金・先補上欠他的薪水` : S.gold < N.pay ? `要付 ${fmt(N.pay)} 金・錢不夠` : '';
    return { must:1, n:'頂罪的人', at:'村子裡', seq:[nar('fa', { p:0 }, '村口圍著一群人。衛兵攔下一個搬貨工。', { min:3400, sfx:'arrive' }), np('fa', { p:1 }, BOY, 'n搬貨工_喊冤', { min:900, sfx:'door_slam' }), np('fa', { p:1 }, '衛兵', 'n衛兵_帶走', { r0:3000 }), nar('fa', { p:2 }, `地上那個箱子，跟${h.name}送過的一模一樣。他站在最後面，低著頭。`, { min:3000 }), nar('fb', {}, `回到事務所，${h.name}的飯一口都沒有動。`, { min:1200 }), me('fb', {}, '頂他們抓錯')],
      ask:{ sc:'fb', c:{}, t:'他在等你說話。', sure:'再按一次才算。真的要？', o:[['go', '去說實話', '他會被關 1 個月，搬貨工可以回家'], ['bag', '偷偷送錢過去', `付 ${fmt(N.pay)} 金，搬貨工還是要關 ${N.back / 4} 個月`, no], ['back', '什麼都不說', '搬貨工會被趕出村子']] },
      pick:i => { h.fg = { ch:i, w:dk() }; S.fgGen = S.gen; h.dkb.help = null; S.dkAsk = null; h.dkb.ugO = 0;
        if (i === 0) { DKB.jail(h); fx(N.say); infamyAdd(-6, '自己去說了實話'); logLife('去衛兵所說了實話，讓搬貨工回家');
          return [nar('fc', { p:0 }, '天亮以後，你陪他走到衛兵所。他把徽章放在桌上。', { min:3000 }), me('fc', { p:0 }, '頂去說', { r0:3000 }), nar('fc', { p:1 }, '門開了。搬貨工走出來，他走進去。', { min:5600 }), np('fc', { p:1 }, BOY, 'n搬貨工_擦身', { r0:5700 }), nar('fc', { p:1 }, '他被關 1 個月。每週可以去看他一次。', { r0:5700 })]; }
        if (i === 1) { S.gold -= N.pay; finEv(-N.pay, '半夜送到搬貨工家的錢'); fx(N.give); logLife('半夜把錢放在搬貨工家門口');
          return [nar('fd', { p:0 }, '半夜，他把錢袋放在搬貨工家門口，轉身就跑。', { min:4600 }), me('fd', { p:0 }, '頂跑掉', { r0:4600 }), nar('fd', { p:1 }, '門開了。他媽媽撿起錢袋，對著空空的路，一直鞠躬。', { min:3000 }), np('fd', { p:1 }, MOM, 'n媽媽_鞠躬', { r0:3000 }), nar('fd', { p:1 }, `搬貨工還是要關 ${N.back / 4} 個月。`, { r0:3000 })]; }
        fx(N.hush); S.fgHouse = dk() + N.wait; logLife('看著別人替他頂罪，什麼都沒說');
        return [me('fb', { off:0 }, '頂不說', { min:900, tn:'sad' }), nar('fb', { off:1 }, '他沒有再問。他自己走過去，把燈關掉。', { min:3200 }), np('fe', { hold:1 }, '衛兵', 'n衛兵_趕走'), nar('fe', {}, '天亮以後，搬貨工被趕出了村子。', { min:5600 }), np('fe', {}, MOM, 'n媽媽_追', { r0:5700 })]; },
      end:() => { const c = h.fg && h.fg.ch; ev(c === 0 ? 'good' : 'bad', '頂罪的人', c === 0 ? `${h.name}去衛兵所說了實話，要關 1 個月。每週可以去看他一次` : c === 1 ? `你們把 ${fmt(N.pay)} 金放在搬貨工家門口。他還是要關 ${N.back / 4} 個月` : '你們什麼都沒說。搬貨工被趕出了村子'); } }; },
  // ⑤ 送錢：他回來了
  fg2:h => ({ must:1, n:'他回來了', at:'村口', seq:[nar('fg', { m:'in' }, `${N.back / 4} 個月到了。搬貨工回來了，瘦了一大圈。`, { min:3400 }), np('fg', {}, BOY, 'n搬貨工_回來'), me('fg', {}, '頂瘦了', { tn:{ k:'sad', at:'……我' } }), ckHush('你'), nar('fg', {}, `他們一家一直不知道，錢是誰送的。`)], end:() => { over(h); fx(N.giveEnd); logLife('搬貨工回來了，跟他說謝謝'); ev('warn', '他回來了', `搬貨工回家了，瘦了很多。${h.name}一整晚都沒說話`); } }),
  // ⑤ 不說：村口的椅子空了
  fg3:h => ({ must:1, n:DEATH ? '一頂帽子' : '空了的椅子', at:'傍晚・村口', seq:(DEATH ? [nar('fh', { er:0, sn:winter() }, '衛兵走進村子，手上拿著一頂帽子。', { min:2600 }), np('fh', { er:0, sn:winter() }, '衛兵', 'n衛兵_帽子', { r0:2600, tn:{ k:'sad', at:'……對不起' } }), nar('fh', { er:1, sn:winter() }, '她接過帽子，抱在胸前。', { min:1700 }), ckHush(MOM), np('fh', { er:1, sn:winter() }, MOM, 'n媽媽_帽子', { r0:1700, tn:'sad' }), me('fh', { er:1, sn:winter() }, '頂帽子', { r0:1700 }), ckHush('你'), nar('fi', { cap:1 }, '從那之後，她沒有再來村口。椅子還在。', { min:2200 })] : [nar('fi', {}, '搬貨工沒有回來。村口的椅子，今天是空的。', { min:2200 }), me('fi', {}, '頂椅子空', { r0:2200 })]).concat([nar('fj', {}, '她家的門鎖起來了。從窗戶看進去，桌上還擺著兩副碗筷。', { min:1800 }), me('fj', {}, '頂兩副碗'), nar('fk', {}, '那間屋子，晚上再也沒有亮過。', { min:2400, tn:'sad' }), me('fk', {}, '頂不亮', { r0:2400 })]), end:() => { over(h); fx(N.hushEnd); if (!S.fgHouse) S.fgHouse = dk(); logLife(DEATH ? '搬貨工死在外面。只有帽子被送回來' : '搬貨工沒有回來，他家的燈再也沒有亮過'); ev('bad', DEATH ? '一頂帽子' : '空了的椅子', '搬貨工的家鎖起來了，晚上再也不亮'); } }),
};
FGB.PG = PG;
function over(h){ h.fg.end = 1; h.fg.e = dk(); if (h.dkb) h.dkb.help = { w:dk() + 2, e:dk() + 10 }; }
// 出來那天，最後多一段：搬貨工拿麵包來（darkbag.js jo 接在後面）
FGB.bread = h => [nar('ff', { m:'in' }, '回到事務所門口，搬貨工來了，手上拿著麵包。', { min:2000 }), np('ff', { gv:1 }, BOY, 'n搬貨工_麵包', { min:1300 }), me('ff', { gv:1 }, '頂麵包', { r0:1300 }), Object.assign(nar('ff', { gv:1 }, '那條麵包，他們三個人分著吃完了。', { r0:1300 }))];
Object.keys(PG).forEach(k => { CKB.PG[k] = PG[k]; });
Object.assign(CKB.OPN, { fg1:{ h:[17.5, 21.5], l:'老闆，村口圍了好多人……我們去看一下。', e:'緊張' }, fg2:{ h:[8, 17], l:'……村口好像有人回來了。', e:'緊張' }, fg3:{ h:[16.5, 20], l:'……衛兵又來了。', e:'難過' } });
if (!DEATH) CKB.OPN.fg3.l = '……她今天沒有坐在那裡。';
// ================= 這週輪到誰 =================
function due(h){ const b = h && h.dkb; if (gone(h) || h.jl || offline || !b) return null; const g = h.fg;
  if (!g) return !used() && b.n === 5 && !b.job && !h.tag && (h.age || 0) >= 21 && !youth(h) && !DKB.stopK(h) && dk() - (b.last || 0) >= N.gap && wkOf() <= 2 && !DKB.busy() ? 'fg1' : null;   // 只在第 1、2、3 週的前面演：去說實話的話，關滿 4 週出來不碰到換月
  if (g.end || !(g.ch > 0)) return null;
  return dk() - g.w >= (g.ch === 1 ? N.back : N.wait) ? g.ch === 1 ? 'fg2' : 'fg3' : null; }
{ const m0 = CKB.more; CKB.more = h => { const k = m0(h); if (k === 'dkp' || k === 'dkj' || k === 'dko') return k; return due(h) || (FGB.wait(h) ? null : k); }; }   // 等結尾的那段時間，先不去幫忙搬東西
// ================= 村子裡：她家、村口的椅子 =================
const HX = 108, dark = () => { const h = H(); return !!S.fgHouse && (used() || dk() >= S.fgHouse) && !(h && h.fg && h.fg.ch === 2 && !h.fg.end); }; FGB.dark = dark;
const A = window.FGART, blit = (c, x, y) => ctx.drawImage(c, Math.round(x - c.width / 2), Math.round(y - c.height));
{ const e0 = vilExtras; vilExtras = function(now){ e0(now); try { if (S && Math.abs(HX - cam.x) < 180 / cam.z + 60) blit(A.hut(dark() ? -1 : 0), HX, V_BASE + VOFF[1] + 4); } catch (e) { err(e); } }; }
const err = e => { if (!FGB.err) { FGB.err = 1; console.error(e); } };
const sitting = h => !!(h && h.fg && h.fg.ch === 1 && !h.fg.end) || !!S.fgHouse && !dark();   // 她在村口等
const MX = VD.gate - 62, MY = V_BASE + 6; let ST = 0, SAY = -1e9, UP = 0;
let LC = null; const litCv = () => LC || (LC = (() => { const c = document.createElement('canvas'), h0 = A.hut(1); c.width = h0.width; c.height = h0.height; const g = c.getContext('2d'); [[10, 30], [38, 30]].forEach(([x, y]) => { [[8, .1], [5, .14], [2, .2]].forEach(([d, a]) => { g.fillStyle = `rgba(255,200,110,${a})`; g.fillRect(x - d, y - d + 2, 9 + d * 2, 10 + d * 2 - 4); g.fillRect(x - d + 2, y - d, 9 + d * 2 - 4, 10 + d * 2); }); g.drawImage(h0, x, y, 9, 10, x, y, 9, 10); }); return c; })());
function wall(now){ const h = H(), hr = hourOf(), R = 180 / cam.z + 40;
  if (Math.abs(HX - cam.x) < R && !dark() && hr >= 18.5 && hr < 23) { const c = litCv(), T = ctx.getTransform(); BLD_LIT.push([c, T.a * (HX - c.width / 2) + T.e, T.d * (V_BASE + VOFF[1] + 4 - c.height) + T.f, c.width * T.a, c.height * T.d]); }   // 夜色蓋上去以後才補畫窗戶的光
  const on = sitting(h), day = hr >= 7 && hr < 18.5, a = day ? clamp(Math.min(hr - 7, 18.5 - hr) / .5, 0, 1) : 0; if (!on && !(S.fgHouse && dark())) return; if (Math.abs(MX - cam.x) > R) return;
  const c = A.mch(); blit(c, MX, MY + 2); if (!on || !(a > 0)) { UP = 0; return; }
  if (a < 1) { UP = 0; ctx.save(); ctx.globalAlpha = a; drawSprite(ctx, A.MOM, MX - (1 - a) * 40, MY + 5, false, now, { moving:true, noEmo:true, left:hr > 12, expr:'sad' }); ctx.restore(); return; }   // 早上走過來、傍晚走回家
  const near1 = V.x != null && !V.inside && (V.t || 0) === 0 && heroMap(h) === 'vil' && Math.abs(V.x - MX) < 40, near = near1 || [...vilPos.values()].some(p => !p.in && (p.t || 0) === 0 && Math.abs(p.x - MX) < 26); if (near) ST = now; const up = now - ST < 2600; UP = up && near1 ? 1 : 0;   // 有人經過就站起來，看清楚不是他，又坐下
  drawSprite(ctx, A.MOM, up ? MX + 11 : MX, up ? MY + 5 : MY + 1, false, now, { moving:false, noEmo:true, crouch:!up, expr:up ? 'normal' : 'sad' }); if (up && now - ST > 1500 || !up && Math.floor(now / 5000) % 3 === 0) emoAt('難過', up ? MX + 11 : MX, MY - 20, now); }
{ const c0 = DKB.chair; DKB.chair = now => { c0(now); try { wall(now); } catch (e) { err(e); } }; }
// 他經過村口、經過那間屋子的時候
function tick(){ if (!S || !S.hero || offline || typeof heroMap !== 'function') return; const h = H(); if (gone(h) || h.jl || heroMap(h) !== 'vil' || V.inside || V.x == null || BUB.cur || ckPageOn() || sleeping()) return; const now = performance.now();
  if (FGB.wait(h) && (V.t || 0) === 0 && now - SAY > 150000 && hourOf() >= 7.5 && hourOf() < 18 && Math.abs(V.x - MX) < 70) { if (Math.abs(V.x - MX) < 40 && !UP) return; SAY = now; say(L(UP ? '頂站起來' : '頂繞路')); return; }
  if (dark() && S.fgGen !== S.gen && h.fgSee == null && (V.t || 0) === 1 && Math.abs(V.x - HX) < 60 && hourOf() >= 19) { h.fgSee = 1; say(L('頂下一位')); } }
setInterval(() => { try { tick(); } catch (e) { err(e); } }, 1000);
})();
