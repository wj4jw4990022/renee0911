// §惡-9　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · fallguy.js：「頂罪的人」（方絢 12/25 選先做這一個、「維持 16+，寫到最黑」；方案由 Claude 自己定、數值由方絢定）
//   接在「那袋錢」第 5、6 次中間：衛兵抓錯人，抓了只是搬東西的年輕人。說不說，你來選。這段演完，第 6 次的袋子才會出現
//   偷偷送錢（方絢 12/25）：每個月付「送兩次箱子賺到的錢」，付 3 個月；事務所和勇者照當初拿到的比例一起付
//   h.fg＝{ ch:0 去說實話｜1 偷偷送錢｜2 什麼都不說, w:哪一週選的, k:問過幾次, n:送了幾次, lw:上一次哪一週, amt:每月多少, r:他出幾成, sc:有沒有收到圍巾, end:結尾演過了 }；沒有 k 的是舊存檔，照舊等 12 週；S.fgHouse＝從哪一週起那間屋子不亮了（跟著村子，下一位勇者也看得到）；S.fgGen＝哪一代遇到的（同一家人只會遇到一次）
//   場景 fallroom.js、話 dark_lines.js；每週輪到誰排在 darkbag.js 的那袋錢後面。換勇者：送錢的當作平安回家了，不說的只留下那間屋子
'use strict';
const FGB = {};
(() => {
const { me, np, nar } = CKB.T, L = CKB.L, BOY = '搬貨工', MOM = '搬貨工的媽媽';
// ================= 數值：每月付多少、付幾個月方絢 12/25 定案；信任、心情、壓力還是暫定 =================
const N = FGB.N = { gap:4 /* 第 5 次做完過幾週 */, x:2 /* 每月付幾次箱子的錢（方絢 12/25 定案） */, m:3 /* 付幾個月（定案） */, box:950 /* 舊存檔沒記到賺多少時用 */, back:12 /* 送錢：幾週後他回來 */, wait:4 /* 不說：媽媽等幾週 */,
  say:{ trust:8, stress:-6 }, sayEnd:{ trust:4, mood:10 }, give:{ trust:-2, stress:8 }, more:{ trust:2, stress:2 }, skip:{ trust:-3, mood:-4, stress:3 }, giveEnd:{ mood:-6, stress:4 }, lessEnd:{ trust:-2, mood:-10, stress:6 }, hush:{ trust:-8, mood:-12, stress:10 }, hushEnd:{ trust:-4, mood:-15, stress:8 } };
const DEATH = 1;   // 1＝不說的結尾：他死在外面（不演過程，方絢 12/25 選的）；0＝只是沒有再回來
const fx = o => Object.entries(o).forEach(([k, v]) => adj(k, v));
const gone = h => !h || ['dead', 'retired', 'left', 'dying'].includes(h.act);
const winter = () => S.weather === 'snow' ? 1 : 0;
const used = () => S.fgGen != null && S.fgGen !== S.gen;   // 上一位勇者遇過了：這一位不會再遇到同一家人
FGB.done = h => !!(h && h.fg && h.fg.end) || used();
FGB.wait = h => !!(h && h.fg && h.fg.ch > 0 && !h.fg.end);   // 送錢、不說之後，等結尾的那段時間
// 每月多少、誰出多少：照箱子當初真的分到的比例；他錢包不夠的由事務所補（暫定）
function plan(h){ const g = h.fg || {}, e = h.dkb && h.dkb.earn, ok = e && e.n > 0 && e.h + e.o > 0, amt = g.amt || Math.max(10, Math.round((ok ? (e.h + e.o) / e.n : N.box) * N.x / 10) * 10), r = g.r != null ? g.r : ok ? e.h / (e.h + e.o) : (100 - cutOf('board')) / 100, his = Math.min(Math.max(0, Math.floor(h.wallet || 0)), Math.round(amt * r)); return { amt, r, his, mine:amt - his }; }
const poor = () => { const P = S.pay; return typeof DKR !== 'undefined' && DKR.lock() || !!P && P.g === S.gen && P.owe > 0; };
const why = p => poor() ? `要付 ${fmt(p.amt)} 金・先補上欠他的薪水` : S.gold < p.mine ? `要付 ${fmt(p.amt)} 金・錢不夠` : '';
const split = (h, p) => p.his > 0 && p.mine > 0 ? `事務所 ${fmt(p.mine)}、${h.name} ${fmt(p.his)}` : p.his > 0 ? `${h.name}出` : '事務所出';
const after = p => { if (typeof DKR === 'undefined') return ''; const g = S.gold; S.gold -= p.mine; let d = 0; try { d = DKR.gap(); } finally { S.gold = g; } return d > 0 ? `。付了以後，月底還差 ${fmt(d)} 金` : ''; };
function give(h){ const g = h.fg, p = plan(h); g.amt = p.amt; g.r = p.r; g.n = (g.n || 0) + 1; S.gold -= p.mine; if (p.mine) finEv(-p.mine, '半夜送到搬貨工家的錢'); if (p.his) { h.wallet -= p.his; wlAdd(h, 'other', -p.his, '半夜送到搬貨工家的錢'); } }
// 第 2、3 次（ask 完馬上算）
const month = (h, k) => { let sent = 0; const p = plan(h), no = why(p), last = k === N.m - 1; return { must:1, n:`第 ${k + 1} 次，共 ${N.m} 次`, at:'晚上・事務所', ats:{ fd:'半夜・搬貨工家門口' }, seq:(last ? [nar('fb', {}, '這是最後一次了。|這次過後，搬貨工就快回來了。', { min:900 })] : []).concat([me('fb', {}, last ? '頂第三次' : '頂第二次', { min:600 })]),
  ask:{ sc:'fb', c:{}, t:'他在等你說話。', sure:'再按一次才算。真的要？', o:[['bag', '送過去', `付 ${fmt(p.amt)} 金（${split(h, p)}）${after(p)}`, no], ['back', no ? '這個月送不出去' : '這個月不送', '他媽媽那裡，這個月什麼都沒有']] },
  pick:i => { const g = h.fg; g.k = k + 1; g.lw = dk();
    if (i === 0) { sent = 1; give(h); fx(N.more); if (last) g.sc = 1; logLife('半夜又把錢放在搬貨工家門口'); const G = last ? 'scarf' : 'soup', c = { p:0, g:G };
      return [nar('fd', c, '半夜，他又跑到搬貨工家門口。', { min:2400 }), nar('fd', c, last ? '門口疊著一條圍巾，是手織的。|紙條上寫著：「給你的。冬天可以戴。」' : '門口放著一碗湯，還在冒煙。|紙條上寫著：「跑這麼遠，喝一點再走。」', { r0:2500 }), me('fd', c, last ? '頂圍巾' : '頂湯', { r0:3000 }), ckHush('你')]; }
    fx(N.skip); logLife('這個月，沒有送錢去搬貨工家'); const c = { p:1, no:last ? 'scarf' : 'soup' };
    return [nar('fd', c, last ? '門又開了。這次，他媽媽手上拿著剛織好的圍巾。|路上沒有人，也沒有錢袋。' : '半夜，他媽媽端著一碗湯，把門打開。|門口沒有人，也沒有錢袋。', { min:[2000, 2600] }), nar('fd', Object.assign({ sh:1 }, c), last ? '她抱著圍巾走回去，門輕輕關上了。' : '她站了很久，才把門關上。', { min:4300 }), me('fb', {}, last && g.n < 2 ? '頂又沒送' : '頂沒送', { min:600 }), ckHush('你')]; },
  end:() => { const g = h.fg; ev('warn', last ? '最後一次' : '又一個月', sent ? `你們又把 ${fmt(g.amt)} 金放在搬貨工家門口` : '這個月，搬貨工家門口什麼都沒有'); } }; };
const PG = {
  // ①② 衛兵抓錯人 → 晚上他來問你
  fg1:h => { const p = plan(h), no = why(p);
    return { must:1, n:'頂罪的人', at:'村子裡', ats:{ fb:'晚上・事務所', fc:'早上・衛兵所', fd:'半夜・搬貨工家門口' }, seq:[nar('fa', { p:0 }, '村口圍著一群人。|衛兵攔下一個搬貨工。', { min:[1200, 3400], sfx:'arrive' }), np('fa', { p:1 }, BOY, 'n搬貨工_喊冤', { min:900, sfx:'door_slam' }), np('fa', { p:1 }, '衛兵', 'n衛兵_帶走', { r0:3000 }), nar('fa', { p:2 }, `地上那個箱子，跟${h.name}送過的一模一樣。|他站在最後面，低著頭。`, { min:3000 }), nar('fb', {}, `回到事務所，飯都涼了。|${h.name}一口都沒有動。`, { min:1200 }), me('fb', {}, '頂他們抓錯')],
      ask:{ sc:'fb', c:{}, t:'他在等你說話。', sure:'再按一次才算。真的要？', o:[['go', '去說實話', '他會被關 1 個月，搬貨工可以回家'], ['bag', '偷偷送錢過去', `每月付 ${fmt(p.amt)} 金，付 ${N.m} 個月（這個月${split(h, p)}）${after(p)}。搬貨工還是要關 ${N.back / 4} 個月`, no], ['back', '什麼都不說', '搬貨工會被趕出村子']] },
      pick:i => { h.fg = { ch:i, w:dk() }; S.fgGen = S.gen; h.dkb.help = null; S.dkAsk = null; h.dkb.ugO = 0;
        if (i === 0) { DKB.jail(h); fx(N.say); infamyAdd(-6, '自己去說了實話'); logLife('去衛兵所說了實話，讓搬貨工回家');
          return [nar('fc', { p:0 }, '天亮以後，你陪他走到衛兵所。他把徽章放在桌上。', { min:3000 }), me('fc', { p:0 }, '頂去說', { r0:3000 }), nar('fc', { p:1 }, '門開了。搬貨工走出來，他走進去。', { min:5600 }), np('fc', { p:1 }, BOY, 'n搬貨工_擦身', { r0:5700 }), nar('fc', { p:1 }, '他被關 1 個月。每週可以去看他一次。', { r0:5700 })]; }
        if (i === 1) { h.fg.k = 1; h.fg.lw = dk(); give(h); fx(N.give); logLife('半夜把錢放在搬貨工家門口');
          return [nar('fd', { p:0 }, '半夜，他把錢袋放在搬貨工家門口，轉身就跑。', { min:4600 }), me('fd', { p:0 }, '頂跑掉', { r0:4600 }), nar('fd', { p:1 }, '門開了。他媽媽撿起錢袋，對著空空的路，一直鞠躬。', { min:3000 }), np('fd', { p:1 }, MOM, 'n媽媽_鞠躬', { r0:3000 }), nar('fd', { p:1 }, `搬貨工還是要關 ${N.back / 4} 個月。|你們說好，每個月都送。`, { r0:3000 })]; }
        fx(N.hush); S.fgHouse = dk() + N.wait; logLife('看著別人替他頂罪，什麼都沒說');
        return [me('fb', { off:0 }, '頂不說', { min:900 }), nar('fb', { off:1 }, '他沒有再說話。|燈，暗了。', { min:3200 }), np('fe', { hold:1 }, '衛兵', 'n衛兵_趕走'), nar('fe', {}, '天亮以後，搬貨工被趕出了村子。|他一直回頭，看那間屋子。', { min:5600 }), np('fe', {}, MOM, 'n媽媽_追', { r0:5700 })]; },
      end:() => { const c = h.fg && h.fg.ch; ev(c === 0 ? 'good' : 'bad', '頂罪的人', c === 0 ? `${h.name}去衛兵所說了實話，要關 1 個月。每週可以去看他一次` : c === 1 ? `你們把 ${fmt(h.fg.amt)} 金放在搬貨工家門口。他還是要關 ${N.back / 4} 個月` : '你們什麼都沒說。搬貨工被趕出了村子'); } }; },
  // ⑤ 送錢：他回來了
  fg4:h => month(h, 1),
  fg5:h => month(h, 2),
  // 三次都送：說謝謝；少送過：家裡的桌子賣掉了
  fg2:h => { const g = h.fg, full = g.k == null || g.n >= g.k, sc = g.sc ? `|那條圍巾，${h.name}收在抽屜裡，一次都沒有戴過。` : ''; return { must:1, n:'他回來了', at:'村口', ats:{ fm:'搬貨工家門口' }, seq:[nar('fg', { m:'in' }, '搬貨工關完了，回來了。|瘦了一大圈。', { min:3400 })].concat(full ? [np('fg', {}, BOY, 'n搬貨工_回來'), me('fg', {}, '頂瘦了'), ckHush('你'), nar('fg', {}, '他們一家一直不知道，錢是誰送的。|你們也沒有說。' + sc)]
    : [nar('fm', { m:'in' }, '回到家門口，他停了下來。', { min:2600 }), np('fm', { m:'in' }, BOY, 'n搬貨工_桌子', { r0:2600 }), np('fm', {}, MOM, 'n媽媽_賣掉了'), me('fm', {}, '頂賣桌子'), ckHush('你'), nar('fm', {}, '有的月份，門口什麼都沒有。|他們一直不知道為什麼。' + sc)]),
    end:() => { over(h); fx(full ? N.giveEnd : N.lessEnd); logLife(full ? '搬貨工回來了，跟他說謝謝' : '搬貨工回來了，家裡的桌子賣掉了'); ev('warn', '他回來了', full ? `搬貨工回家了，瘦了很多。${h.name}一整晚都沒說話` : `搬貨工回家了。他家能賣的，都賣掉了`); } }; },
  // ⑤ 不說：村口的椅子空了
  fg3:h => ({ must:1, n:DEATH ? '一頂帽子' : '空了的椅子', at:'傍晚・村口', seq:(DEATH ? [nar('fh', { er:0, sn:winter() }, '衛兵走進村子。她抬起頭，以為是兒子。|衛兵手上，只有一頂帽子。', { min:[1200, 2600] }), np('fh', { er:0, sn:winter() }, '衛兵', 'n衛兵_帽子', { r0:2600 }), nar('fh', { er:1, sn:winter() }, '她接過帽子，抱在胸前。', { min:1700 }), ckHush(MOM), np('fh', { er:1, sn:winter() }, MOM, 'n媽媽_帽子', { r0:1700 }), me('fh', { er:1, sn:winter() }, '頂帽子', { r0:1700 }), nar('fi', { cap:1 }, '從那之後，她沒有再來村口。|椅子還在。', { min:2200 })] : [nar('fi', {}, '搬貨工沒有回來。村口的椅子，今天是空的。', { min:2200 }), me('fi', {}, '頂椅子空', { r0:2200 })]).concat([nar('fj', {}, '她家的門鎖起來了。|從窗戶看進去，桌上還擺著碗筷。', { min:1800 }), me('fj', {}, '頂兩副碗'), nar('fk', {}, '那間屋子，晚上再也沒有亮過。', { min:2400, tn:'sad' }), me('fk', {}, '頂不亮', { r0:2400 })]), end:() => { over(h); fx(N.hushEnd); if (!S.fgHouse) S.fgHouse = dk(); logLife(DEATH ? '搬貨工死在外面。只有帽子被送回來' : '搬貨工沒有回來，他家的燈再也沒有亮過'); ev('bad', DEATH ? '一頂帽子' : '空了的椅子', '搬貨工的家鎖起來了，晚上再也不亮'); } }),
};
FGB.PG = PG;
function over(h){ h.fg.end = 1; h.fg.e = dk(); if (h.dkb) h.dkb.help = { w:dk() + 2, e:dk() + 10 }; }
// 出來那天，最後多一段：搬貨工拿麵包來（darkbag.js jo 接在後面）
FGB.bread = h => [nar('ff', { m:'in' }, '回到事務所門口，搬貨工來了，手上拿著麵包。', { min:2000 }), np('ff', { gv:1 }, BOY, 'n搬貨工_麵包', { min:1300 }), me('ff', { gv:1 }, '頂麵包', { r0:1300 }), Object.assign(nar('ff', { gv:1 }, '那條麵包，你們三個人分著吃完了。', { r0:1300 }))];
Object.keys(PG).forEach(k => { CKB.PG[k] = PG[k]; });
// 送錢那幾次的「！」沒點，拖過期限：待辦那一條收掉時寫一句（crook.js missOld）；期限跟下面 due 同一個
const fgLate = (h, k) => { const g = h && h.fg; return !g || g.ch !== 1 || g.end || g.k !== k ? null /* 那一次已經過了 */ : dk() - g.w >= N.back + 4 ? `拖太久了，搬貨工快回來了，${k === N.m - 1 ? '最後這次' : '剩下'}的錢沒有送成` : ''; };
Object.assign(CKB.OPN, { fg1:{ h:[17.5, 21.5], l:'老闆，村口圍了好多人……我們去看一下。', e:'緊張' }, fg4:{ gone:h => fgLate(h, 1), h:[19.5, 22], l:'……老闆，這個月到了。', e:'無言' }, fg5:{ gone:h => fgLate(h, 2), h:[19.5, 22], l:'……老闆，該去了。', e:'無言' }, fg2:{ h:[8, 17], l:'……村口好像有人回來了。', e:'緊張' }, fg3:{ h:[16.5, 20], l:'……衛兵又來了。', e:'難過' } });
if (!DEATH) CKB.OPN.fg3.l = '……她今天沒有坐在那裡。';
// ================= 這週輪到誰 =================
function due(h){ const b = h && h.dkb; if (gone(h) || h.jl || offline || !b) return null; const g = h.fg;
  if (!g) return !used() && b.n === 5 && !b.job && !h.tag && (h.age || 0) >= 21 && !youth(h) && !DKB.stopK(h) && dk() - (b.last || 0) >= N.gap && wkOf() <= 2 && !DKB.busy() ? 'fg1' : null;   // 只在第 1、2、3 週的前面演：去說實話的話，關滿 4 週出來不碰到換月
  if (g.end || !(g.ch > 0)) return null;
  if (g.ch === 1 && g.k != null) { const gap = dk() - (g.lw ?? g.w);   // 用第一次那週當基準，晚了會自己追回來；至少隔 2 週、不同月
    if (g.k < N.m && dk() - g.w < N.back + 4 /* 拖太久（你離開很多個月）：剩下的不問了，直接演他回來 */) return dk() >= g.w + 4 * g.k && gap >= 2 && dkMo(dk()) !== dkMo(g.lw) && (wkOf() >= 3 || !why(plan(h))) /* 付不出來的先等，等到月底前那週才問 */ ? g.k === 1 ? 'fg4' : 'fg5' : null;
    return dk() - g.w >= N.back && gap >= 2 ? 'fg2' : null; }
  return dk() - g.w >= (g.ch === 1 ? N.back : N.wait) ? g.ch === 1 ? 'fg2' : 'fg3' : null; }
// 「！」一直沒有點：下一週就直接演，不然後面的故事都等不到
let LT = 0;
function late(h){ const k = due(h), O = k && CKB.OPN[k], hr = hourOf(); if (O && S.ckNo === dk() && !(h.fgNo && h.fgNo[0] === k)) h.fgNo = [k, dk()]; const q = h.fgNo;
  if (!O || !q || q[0] !== k || dk() <= q[1] || S.ckEw === dk() || hr < O.h[0] + .4 || hr >= O.h[1] || heroMap(h) !== 'vil' || S.agOut || S.tut && S.tut.on && (S.tut.line || S.tut.fk) || ckPageOn() || hidOpening() || !crisFree() || sleeping()) { LT = 0; return; }
  if ((LT += 1000) < 3000) return; LT = 0; { const n0 = S.ckNo; S.ckNo = null; const du = CKB.due(); S.ckNo = n0; if (du !== k) return; } /* 這週不能演的就不冒 */ apStory('fg', O.w ? '……老闆，有人來找你。' : O.l, () => { const no = S.ckNo; S.ckNo = null; if (CKB.due() !== k || CKB.play(k) === false) S.ckNo = no; }); }   // §K3-1-4 先冒「！」
{ const o0 = CKB.other; CKB.other = h => FGB.wait(h) || o0(h); }   // 等結尾的那段時間，徽章故事先不開始
{ const m0 = CKB.more; CKB.more = h => { const k = m0(h); if (k === 'dkp' || k === 'dkj' || k === 'dko') return k; return due(h) || (FGB.wait(h) ? null : k); }; }   // 等結尾的那段時間，先不去幫忙搬東西
// ================= 村子裡：她家、村口的椅子 =================
const HX = 24 /* 學堂在 68～144（vbuild.js VBG），小屋放它左邊、階梯上來的地方 */, dark = () => { const h = H(); return !!S.fgHouse && (used() || dk() >= S.fgHouse) && !(h && h.fg && h.fg.ch === 2 && !h.fg.end); }; FGB.dark = dark;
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
function tick(){ if (!S || !S.hero || offline || typeof heroMap !== 'function') return; const h = H(); if (gone(h)) return; late(h); if (h.jl || heroMap(h) !== 'vil' || V.inside || V.x == null || BUB.cur || ckPageOn() || sleeping()) return; const now = performance.now();
  if (FGB.wait(h) && (V.t || 0) === 0 && now - SAY > 150000 && hourOf() >= 7.5 && hourOf() < 18 && Math.abs(V.x - MX) < 70) { if (Math.abs(V.x - MX) < 40 && !UP) return; SAY = now; say(L(UP ? '頂站起來' : '頂繞路')); return; }
  if (dark() && S.fgGen !== S.gen && h.fgSee == null && (V.t || 0) === 1 && Math.abs(V.x - HX) < 60 && hourOf() >= 19) { h.fgSee = 1; say(L('頂下一位')); } }
setInterval(() => { try { tick(); } catch (e) { err(e); } }, 1000);
})();
