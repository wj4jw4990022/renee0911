// 勇者經紀人 · youth.js：v21.50（開發者 12/13 選乙「全部換成少年版事件」）
// 少年勇者（12～19 歲，data.js youth()）碰到大人的事情，全部換成少年版：
//   喝酒 → 果汁、點心（請喝一杯 → 請吃點心）　套圈圈 → 不花錢，套中有糖果　緋聞 → 同齡的純純傳聞（crush）
//   酒後鬧事 → 玩過頭（prank）　喝悶酒 → 吃悶點心；今天我請 → 請朋友吃點心、欠小莎點心錢
//   地下門路 → 地下勢力不跟小孩談（不送檯面下的案子）　夜班 → 不派酒館顧場子
// 長到青年（20 歲）就照原本的大人版。改的地方都標「v21.50 少年」。
'use strict';
// ---- v21.53（開發者 12/13 看草圖說「換果汁」）：果汁杯，酒館裡他和你手上的杯子（map.js）、頭上「要不要一起」的泡泡（bubq.js） ----
const Y_JUICE = ['......%%....', '.....%%.....', '##########..', '##########..', '##$$%%$$##..', '##&&%%&&##..', '##&&&&&&##..', '##&&&&&&##..', '##&&&&&&##..', '##&&&&&&##..', '.########...', '..######....'], Y_JUICE_PAL = ['#3f2631', '#fff6e0', '#e5484d', '#f08a24'];
if (typeof ART !== 'undefined' && ART.room) ART.room.juice = { w:12, h:12, pal:Y_JUICE_PAL, px:Y_JUICE.join('').replace(/\./g, ' ') };
const Y_JUICE_SVG = '<svg viewBox="-1 0 12 12" width="24" height="24" shape-rendering="crispEdges" aria-hidden="true">' + Y_JUICE.map((r, y) => [...r].map((c, x) => c === '.' ? '' : `<path fill="${Y_JUICE_PAL['#$%&'.indexOf(c)]}" d="M${x} ${y}h1v1h-1z"/>`).join('')).join('') + '</svg>';
const yH = () => { try { return youth(H()); } catch (e) { return false; } };
// ---- 每週的小事題（life.js DQ）：少年版（原本的三題在 life.js 加了 !youth(h)） ----
DQ.push(
  { id:'pubY', pm:1, c:h => youth(h) && friendsN() >= 1, t:() => '朋友約我去廣場玩，可以晚點回家嗎？', o:['去吧', '去吧，買點心吃（20 金）', '早點休息'], def:0,
    r:[h => { const n = dqFriend(h); h.lzWant = { day:dk(), k:'chat', id:n ? n.id : null, nm:n ? n.name : '朋友' }; adj('mood', 2); },
       h => { const n = dqFriend(h); adj('mood', 5); h.lzWant = { day:dk(), k:'chat', id:n ? n.id : null, nm:n ? n.name : '朋友', treat:'chat' }; },
       h => { h.lzWant = { day:dk(), k:'sleep' }; adj('mood', hx(h, 'X') > .6 ? -4 : -1); }] },
  { id:'diceY', pm:1, c:h => youth(h) && !tvNight(h) && !h.treat && !h.wash && !h.ring && hx(h, 'C') < .45, t:() => '市集有套圈圈，套中有糖果。我可以去玩嗎？', o:['去玩吧', '一起去', '今天先回家'], def:0,   // 方絢 12/24：不花錢也不賺錢；套中抱糖回來分你一顆，沒套中老闆送一顆（ringTick）
    r:[h => ringSet(h, 0), h => ringSet(h, 1), h => { h.lzWant = { day:dk(), k:'sleep' }; adj('mood', -1); }] },
  { id:'baddayY', pm:1, heart:1, c:h => youth(h) && h.mood < 40, t:() => '今天什麼都不順……', o:['說來聽聽', '吃點甜的就好了（20 金）', '明天會更好'], def:0,
    r:[h => { adj('stress', -6); adj('trust', 2); adj('mood', 3); }, h => { const p = S.gold >= 20 ? 1 : 0; if (p) { S.gold -= 20; finAdd('treat', -20); adj('mood', 4); } h.lzWant = { day:dk(), k:'shop', paid:p }; }, h => { adj('mood', hx(h, 'C') > .5 ? 1 : -2); }] });
// ---- 套圈圈（方絢 12/24 順序表「三」）：不花錢。套中抱一包糖回來、分你一顆；沒套中，攤子老闆送他一顆安慰糖 ----
// h.ring＝{ wk 哪一週, w 你有沒有一起去 }；數字都在這一格
const RING = { from:17.5, till:21.9, hit:.45, mood:6, miss:2, dur:12200 };
function ringSet(h, w){ h.ring = { wk:dk(), w }; h.lzWant = { day:dk(), k:'shop', paid:1 }; }
function ringPay(h, win, seen){ const w = h.ring && h.ring.w; h.ring = null; tav().aw = dk(); /* 今晚演過一段了，酒館那題改天再問 */ adj('mood', win ? RING.mood : RING.miss); if (w) adj('trust', 1);
  ev(win ? 'good' : '', '套圈圈', win ? `${h.name}在市集套中一大包糖，分了你一顆` : `${h.name}在市集沒套中，攤子老闆送了一顆安慰糖`); if (!seen && !offline) say(win ? '套中了！我留了一顆給你。' : '沒套中。可是攤子老闆送我一顆糖！'); }
const RG = { bag:() => haSpr('rgBag', ['..rr..rr..', '...rrrr...', '..pppppp..', '.ppywwppp.', '.pppwwppy.', '.pyppppgp.', '..pppppp..'], { r:'#e8404a', p:'#f7b8d0', y:'#f7c94a', w:'#ffffff', g:'#6fcf97' }), sweet:() => haSpr('rgSweet', ['y.pp.y', 'yppwpy', 'y.pp.y'], { y:'#f7c94a', p:'#f07aa0', w:'#ffffff' }),
  ring:() => haSpr('rgRing', ['..oooooo..', 'oo......oo', 'oo......oo', '..oooooo..'], { o:'#f7c94a' }), peg:() => haSpr('rgPeg', ['.rr.', '.ww.', '.rr.', '.ww.', 'bbbb'], { r:'#e8404a', w:'#fff6e8', b:'#8a5a36' }),
  tab:() => haSpr('rgTab', ['tttttttttttttttttttttttttttttttttttttttttt', 'dddddddddddddddddddddddddddddddddddddddddd', 'rrrrwwwwrrrrwwwwrrrrwwwwrrrrwwwwrrrrwwwwrr', 'rrrrwwwwrrrrwwwwrrrrwwwwrrrrwwwwrrrrwwwwrr', '.rr..ww..rr..ww..rr..ww..rr..ww..rr..ww..r', '.bb....................................bb.', '.bb....................................bb.'], { t:'#eaa56c', d:'#bd6c4a', r:'#e8404a', w:'#fff6e8', b:'#8a5a36' }) };
const RING_P = { seed:'ring-man', name:'', sex:'m', age:52, _cloth:'#c0563f' };   // 攤子老闆
function ringShow(h){ const win = chance(RING.hit) ? 1 : 0, wm = h.ring.w, X0 = VD.shop - 26, T0 = [3100, 4600, 6100], FL = 650, TE = T0[2] + FL + 250, put = (c, x, y) => c && ctx.drawImage(c, Math.round(x - c.width / 2), Math.round(y - c.height)); let sn = 0;
  g5Play({ leg:'在市集套圈圈', x:VD.shop, t:VT.shop || 0, dur:RING.dur, endX:X0, meT:wm ? () => '你在旁邊看' : undefined,
    start(){ soloZero(h); S.lz = { day:dk(), k:'shop', t0:hourOf(), asked:1, talk:1, done:1, g5:1, paid:1 }; },
    end(){ if (!S || H() !== h || !h.ring) return; ringPay(h, win, 1); renderAll(); save(); },
    draw(T, p, now, h){ const Y = T.y, k = dlyK(p, 0, 1600), x = X0 - 48 * (1 - k), mv = p < 1600, i = T0.reduce((a, t, j) => p >= t - 350 ? j : a, -1), q = i < 0 ? -1 : (p - T0[i]) / FL, up = i >= 0 && q < .25, jy = win && p > TE && p < TE + 1500 ? Math.abs(Math.sin((p - TE) / 130)) * 4 : 0, px = [X0 + 26, X0 + 38, X0 + 50], got = p > TE + 900;
      if (typeof SFX === 'function') T0.forEach((t, j) => { if (p > t && sn < j * 2 + 1) { sn = j * 2 + 1; SFX('ui_pick', { r:1.4 }); } if (p > t + FL && sn < j * 2 + 2) { sn = j * 2 + 2; SFX(j === 2 && win ? 'party' : 'knock', { v:.5 }); } });
      dlySp(RING_P, X0 + 62, Y - 5, now, { left:true, expr:p > TE ? 'happy' : undefined });
      put(RG.tab(), X0 + 38, Y + 3); px.forEach((a, j) => { put(RG.peg(), a, Y - 5); }); if (!(win && got)) put(RG.bag(), X0 + 38, Y - 13);
      // 套圈圈：第一個太近、第二個太遠，第三個才見真章
      const to = [[X0 + 17, Y + 3], [X0 + 60, Y + 2], win ? [px[1], Y - 6] : [px[1] + 7, Y - 4]]; to.forEach(([a, b], j) => { const u = (p - T0[j]) / FL; if (u < 0) return; const e = Math.min(1, u), sx = X0 + 8, sy = Y - 16; put(RG.ring(), sx + (a - sx) * e, sy + (b - sy) * e - Math.sin(e * Math.PI) * 16 - (u > 1 && u < 1.5 ? Math.abs(Math.sin((u - 1) * Math.PI * 2)) * 3 : 0)); });
      if (wm) dlySp(bossP(), x - 18, Y, now, { moving:mv, expr:p > TE ? 'happy' : undefined, armF:win && p > TE && p < TE + 1500 ? 'up' : undefined });
      const hold = win ? got : p > TE + 2300, give = win && wm && p > TE + 2700; dlySp(h, x, Y - jy, now, { moving:mv, left:give && p < TE + 4300, expr:win ? p > TE ? 'happy' : undefined : p > TE + 2300 ? 'happy' : p > TE ? 'sad' : undefined, armF:up ? 'up' : hold ? 'chest' : p > TE && win ? 'up' : undefined });
      if (i >= 0 && p < T0[i]) put(RG.ring(), x + 8, Y - 14);
      if (win && hold) put(RG.bag(), x + (give && p < TE + 4300 ? -5 : 6), Y - 3 - jy);
      if (give) { const u = clamp((p - TE - 2900) / 500, 0, 1); put(RG.sweet(), x - 6 - 7 * u, Y - 7 - Math.sin(u * Math.PI) * 6); }
      if (!win && p > TE + 1500) { const u = clamp((p - TE - 1700) / 650, 0, 1); put(RG.sweet(), X0 + 55 - (X0 + 55 - x - 7) * u, Y - 8 - Math.sin(u * Math.PI) * 14); }
      if (p > 1650 && p < 2950) g5Say(X0 + 58, Y - 30, '三個圈，套中就送！');
      if (win) { if (p > TE + 200 && p < TE + 2200) g5Say(x, Y - 30, '套中了！'); else if (p > TE + 2600) g5Say(x, Y - 30, wm ? '這顆給你！' : '留一顆給老闆！'); }
      else if (p > TE + 200 && p < TE + 1400) g5Say(x, Y - 30, '啊……差一點！'); else if (p >= TE + 1400 && p < TE + 3000) g5Say(X0 + 56, Y - 30, '這顆送你，再來玩。'); else if (p >= TE + 3000) g5Say(x, Y - 30, '哇，謝謝！'); } }); }
function ringTick(h, hr){ const C = RING, O = h.ring; if (h.bedDays > 0) { O.wk = dk(); return; }   // 躺在診所：等他好了那天再去
  if (dk() < O.wk) return; if ((dk() > O.wk || hr >= C.till) && tvLater(O)) { save(); return; }   // 那晚輪不到演：下一週再去
  if (dk() > O.wk || hr >= C.till) { if (heroMapRaw(h) !== 'vil') h.ring = null; else { O.w = 0; ringPay(h, chance(C.hit) ? 1 : 0); } save(); return; }   // 延兩次還是輪不到：他自己去玩了；人不在村子就算了
  if (h.date && h.date.day === dk()) { if (tvLater(O)) save(); return; }   // 今晚約好了：改天再去
  if (hr < C.from || hr >= 21.2 || S.q || S.bq || g5LzBusy() || popBusy() || typeof tutCur !== 'undefined' && !!tutCur || !g5Tav(() => g5Home(h, C.from))) return; ringShow(h); }
Object.assign(DQV, {
  pubY:() => ({ just:['朋友約我今晚去廣場玩。我問了三個人幾點結束。可以去嗎？', '老闆，今晚我想跟朋友去廣場。燈籠我帶兩個。可以嗎？'],
    vain:['朋友約我去廣場啦，也不是很想去。……可以去嗎？', '晚上想去廣場玩一下，行不行？我、我會早點回來啦！'],
    big:['朋友約我去廣場！那邊有烤地瓜！', '廣場！吼！可以晚點回家嗎！'],
    lazy:['朋友約我去廣場。下班後的人生，我想要有一點。', '……朋友約我。去一下下就回來。真的。'], timid:['朋友約我晚上去廣場……天黑前我就回來，可以嗎？', '我可以去廣場嗎？……不是想玩，是怕朋友一個人等。'], cheery:['朋友約我晚上去廣場，我先跟你請假，順便跟月亮請。', '可以去廣場嗎？我回來會把好玩的全部演給你看。'] }),
  diceY:() => ({ just:['市集有套圈圈，一次三個圈。規則我讀過了，可以去玩嗎？'], vain:['才不是小孩子才玩套圈圈！……可以去嗎？套中了給你。'],
    big:['市集有套圈圈！套中有一大包糖！可以去嗎可以去嗎！'], lazy:['市集有套圈圈……站著丟就好，不用跑。可以去嗎？'], timid:['市集有套圈圈……可以去嗎？我只套不會動的東西。'], cheery:['市集有套圈圈耶！我要去把月亮套回來。可以嗎？'] }),
  baddayY:() => ({ just:['今天什麼都不順。早餐掉了，掉的是有果醬的那一面。'], vain:['今天爛透了啦！……你別問，坐旁邊就好。'],
    big:['今天好慘……肚子也好餓……'], lazy:['……今天什麼都不想做。可以吃甜的嗎。'], timid:['今天好不順……我沒事。只是連影子都好像在躲我。'], cheery:['今天什麼都不順。沒關係，倒楣一次用完比較划算。'] }),
});
DQO.pubY = [['去吧', '去吧，玩得開心', '去，朋友要顧'], ['去吧，買點心吃', '去，點心錢我出', '去吧，請朋友吃點心'], ['早點休息', '早點休息吧', '今天先回家']];   // 方絢 12/23
meV({   // 你按的少年版選項（[熱血, 溫柔, 冷酷, 呆滯]）
  '去吧，買點心吃':['去！點心買大份的！', '去吧～買點心跟朋友一起吃喔。', '去。點心二十金。不找零也行。', '……去吧……買點心……可以幫我帶一個嗎……'],
  '去，點心錢我出':['去！點心錢我出！', '去玩吧～點心錢我出喔，別吃太撐。', '去。點心錢我付。', '……去……點心錢我出……我錢放哪裡了……'],
  '去吧，請朋友吃點心':['去！請朋友吃點心！大家一起吃！', '去吧～也請朋友吃點心喔。', '去。請朋友吃。做人情划算。', '……去吧……請朋友吃點心……朋友有幾個……'],
  '別玩太晚':['去吧！天黑前回來！衝啊！', '去玩吧～別玩太晚喔，回來我幫你熱牛奶。', '可以。九點前回來。', '欸……去吧……別玩太晚……我會等你……應該會睡著……'],
  '去玩吧':['去玩吧！套中最大的那個！', '去玩吧～慢慢丟，別急喔。', '去吧。八點前回來。', '……去玩吧……圈圈……要丟出去喔……'],
  '一起去':['一起去！我也要丟！', '一起去吧～我在旁邊幫你看著。', '一起去。我幫你算角度。', '……一起去……我會不會套到自己……'],
  '吃點甜的就好了（20 金）':['吃甜的！吃完就忘掉！', '吃點甜的就好了喔～我請你。', '吃甜的。二十金。', '……吃點甜的……就好了……我也要一塊……'],
});
// ---- 請吃點心（交情 › 請喝一杯的少年版）：他說的話 ----
LINES.drinkCheersY = { all:['老闆請客！這塊蛋糕好好吃', '其實……我一直很想跟你說聲謝謝', '小莎做的點心今天特別甜', '再一塊！最後一塊！', '吃了甜的，好像什麼煩惱都忘了'],
  just:['乾杯。這是蘋果汁，我確認過三次。祝你身體健康。', '我想說一件事。遇到你以後，每天都有東西可以寫。'],
  vain:['乾、乾杯啦！果汁又怎樣。……杯子再靠過來一點。', '喂。……遇到你還不錯。是果汁太甜了，我才亂講的！'],
  big:['再一塊！！再一盤！！', '乾杯！！碰太大力了……杯子剩一半。再倒！！'],
  lazy:['……甜的。可以每天都這樣嗎。', '……謝了。下次換成加零用錢也可以。'], timid:['乾、乾杯……要輕輕碰喔，我怕杯子會破。', '是在跟我乾杯嗎？……那我要喝慢一點。'], cheery:['乾杯！兩個杯子剛剛親了一下，嘿嘿。', '這果汁有夏天的味道。再乾一次，換我學你的聲音。'] };
// ---- 名字、休閒：少年時換說法 ----
(() => { const T = TALK.find(x => x.k === 'drink'); if (T) { const n0 = T.n; Object.defineProperty(T, 'n', { get:() => yH() ? '請吃點心' : n0, configurable:true }); }
  const d = LZ.drink, n0 = d.n, t0 = d.txt, s0 = LZ_SAY.drink, b0 = LZ.boss.txt;
  Object.defineProperty(d, 'n', { get:() => yH() ? '去酒館喝果汁' : n0, configurable:true });
  d.txt = z => yH() ? '在酒館喝果汁' : t0(z);
  Object.defineProperty(LZ_SAY, 'drink', { get:() => yH() ? ['今天想去酒館喝果汁', '喝一杯果汁就回家'] : s0, enumerable:true, configurable:true });
  LZ.boss.txt = z => { const t = b0(z); return yH() && t === '和老闆喝一杯' ? '和老闆吃點心' : t; }; })();
// ---- 隱藏事件：盤子不會動的人（方絢 12/24：跟大人版一樣，盤子換成點心盤）；傭兵的債 → 最後請的是熱牛奶 ----
(() => { const g = HID.find(e => e.id === 'gamble');
  if (g) { const y = s => s.replace('二十個盤子', '二十個點心盤').replace('整疊盤子', '整疊點心盤').replace('請大家吃飯。……我吃了兩碗', '請大家吃點心。……我吃了兩份'), t0 = g.text, r0 = g.res; g.text = h => youth(h) ? y(t0(h)) : t0(h); g.res = r0.map(f => h => { const s = f(h); return youth(h) && typeof s === 'string' ? y(s) : s; }); }
  const d = HID.find(e => e.id === 'debt');
  if (d) { const r0 = d.res; d.res = r0.map(f => h => { const s = f(h); return youth(h) && typeof s === 'string' ? s.replace('請我喝了一杯', '請我喝了一杯熱牛奶') : s; }); } })();
// ---- 醜聞：酒後鬧事 → 玩過頭（prank）、緋聞 → 少年緋聞（crush）；sim.js revealScandal 遇到少年會換 ----
SCANDALS.push(
  { k:'prank', n:'玩過頭',   w:h => youth(h) ? hx(h, 'E') * (h.act === 'drink' ? 2 : .6) + (1 - hx(h, 'C')) * .3 : 0, t:h => `${h.name}半夜玩鬧，撞翻了市集的攤子`, fame:12 },
  { k:'crush', n:'純情緋聞', w:h => youth(h) ? (hx(h, 'X') * .5 + dw(h, 'romance')) * .6 : 0, t:h => `${h.name}被拍到天天和同齡的孩子一起逛市集`, fame:8 });
Object.assign(SC_LEAN, { prank:[.9, 1.2, 1], crush:[1, 1.1, .9] });
Object.assign(SC_UNFAIR, { prank:['只是玩鬼抓人而已，他們寫得像我拆了市集', '攤子本來就沒放穩好嗎'], crush:['就一起吃個糖葫蘆而已，哪來的初戀？', '跟朋友逛市集也要上報紙？'] });
Object.assign(SCNEWS, {
  prank:[
    { head:v => `見習勇者深夜玩鬧，市集攤子倒成一排`, body:v => `前天晚上十一點，${v.n}和幾個孩子在市集玩鬼抓人，一路撞翻了三個攤子，滿地都是滾來滾去的蘋果。`,
      wit:['水果攤老闆：「蘋果滾到隔壁村去了。」', '一起玩的孩子：「是他當鬼，他追太快了。」'],
      sorry:'……老闆，報紙上那個撞翻攤子的，是我。', unfair:'三個？是兩個！第三個是自己倒的！……好啦，是被我撞到才倒的。', shrug:'攤子本來就沒放穩嘛，蘋果還滿好撿的。',
      fake:'市集？那天晚上我在事務所睡覺，你還叫我關燈耶。',
      truth:'大家說勇者當鬼一定抓不到人。我就……很認真地抓。最後撞到攤子是我跑太快，對不起。', dodge:'就……大家玩太開心了嘛。誰先撞的我記不清楚。',
      half:'一半。鬼抓人是真的，第一個攤子是別人撞的。', alibi:'我十點就睡了。不信你去問水果攤老闆，他那天根本沒看到我。',
      joke:'所以最後抓到人了嗎？', jokeR:'……抓到一顆蘋果。',
      cR:['一起玩的孩子說，確實是他當鬼', '水果攤老闆說他後來有回來幫忙撿蘋果', '那幾個孩子本來就常在市集玩到很晚'], cF:['那天晚上十點以後，事務所的燈是他關的', '水果攤老闆說那天根本沒看到他', '報上說的「一起玩的孩子」，村裡沒人認識'] },
    { head:v => `見習勇者半夜敲鐘，吵醒半個村子`, body:v => `昨天半夜，${v.n}和朋友打賭敢不敢摸神殿的鐘，結果不只摸了，還敲了三下。半個村子以為魔物來了，全跑出家門。`,
      wit:['麵包店老闆：「我凌晨三點要起來揉麵，他兩點半敲的。」', '神殿見習生：「鐘是用來祈福的，不是用來打賭的。」'],
      sorry:'……鐘是我敲的。我本來只想摸一下。手自己動了。', unfair:'我只敲了一下！另外兩下是鐘自己晃的！', shrug:'大家都跑出來看星星了啊，那天星星很漂亮。',
      fake:'敲鐘？我昨天在野外紮營耶，離村子半天路。',
      truth:'朋友說我不敢。我說勇者什麼都敢。……後來我發現，勇者也會被祭司罵到哭。', dodge:'就是……打個賭嘛。敲個鐘也不行喔。',
      half:'摸是我摸的。敲……是我手滑。三次。',
      alibi:'我那天根本不在村子裡，野外的營火還是我自己生的。不信你去問公會，出門紀錄都有。',
      joke:'敲得好聽嗎？', jokeR:'（認真想）……第二下最好聽。',
      cR:['好幾戶人家都說，鐘響之後看到他在跑', '神殿說鐘真的被敲了三下', '他的朋友承認是他們打賭'], cF:['公會的出門紀錄寫著，那天他人在野外', '有人說敲鐘的那個孩子「戴著帽子，看不清楚臉」', '報社收到的稿子，是一封沒署名的信'] },
    { head:v => `見習勇者偷溜出門，在池塘邊睡到天亮`, body:v => `今天清晨，村民在池塘邊發現睡著的${v.n}，手上還握著釣竿。附近的鴨子圍著他叫了一個早上，事務所還以為他走丟了。`,
      wit:['養鴨的大嬸：「我的鴨子嚇到今天都不下水。」', '路過的小孩：「勇者在跟鴨子睡覺耶！」'],
      sorry:'……老闆，我今天早上是在池塘邊醒來的。旁邊有鴨子。很多鴨子。', unfair:'我不是偷溜！是想去釣一下下就回來！……一下下有點長。', shrug:'池塘邊其實滿涼的。',
      fake:'池塘？我今天早上明明在床上醒來的啊……對吧？對吧？',
      truth:'聽說半夜會有金魚王出來。我等啊等……就不記得了。', dodge:'我只是累了，躺一下而已。',
      half:'有偷溜出去，可是沒有睡到天亮。……是睡到天快亮。',
      alibi:'我昨天十點就睡了，事務所的門是你鎖的耶。早上也是你叫我起床的。',
      joke:'鴨子有沒有跟你要簽名？', jokeR:'有一隻啄了我的頭。我覺得那是簽名。',
      cR:['釣具店說他前一天問了很多金魚王的事', '好幾個村民都看到他躺在池塘邊', '養鴨的大嬸說，他起來後還跟鴨子道歉'], cF:['那天晚上事務所的門是鎖著的', '池塘邊那個孩子穿的衣服，跟他的不一樣', '報上的圖是畫的，不是照片'] },
  ],
  crush:[
    { head:v => `見習勇者初戀？天天和同齡孩子逛市集`, body:v => `本報記者連續三天看到${v.n}和村裡一個同齡的孩子一起逛市集，兩個人分吃一串糖葫蘆，還在花店前面站了很久。`,
      wit:['糖葫蘆攤：「他們買一串，分著吃。」', '路過的村民：「兩個人都在笑。」'],
      sorry:'……報紙上那個是我。我不知道會被寫。好丟臉。', unfair:'我們只是一起買糖葫蘆！哪來的「初戀」？', shrug:'一起逛市集又怎樣？糖葫蘆很好吃啊。',
      fake:'市集？那三天我都在公會幫忙整理卷軸耶。',
      truth:'……我們是好朋友。我只是……跟他在一起很開心。不要笑我。對不起，讓事務所上了報紙。', dodge:'就朋友啊。朋友一起吃個糖葫蘆而已。',
      half:'逛市集是真的。天天是真的。……可是我們真的只有吃糖葫蘆。',
      alibi:'那三天我在公會整理卷軸，櫃台的人記得，他還分我餅乾。',
      joke:'糖葫蘆好吃嗎？', jokeR:'（臉紅）……你很煩耶。',
      cR:['糖葫蘆攤說他們確實常一起來', '那個孩子的爸媽也說，孩子最近常提到勇者', '他最近常常一個人偷笑'], cF:['公會說那三天他都在整理卷軸', '照片上的人背對鏡頭，只看得到披風', '寫稿的人不是週報的記者'] },
    { head:v => `見習勇者在花店前站了半小時，手上握著一朵花`, body:v => `昨天下午，${v.n}在花店門口站了快半個小時，手上握著一朵小花，一直看著對面的麵包店。最後花沒送出去，插在劍鞘上走了。`,
      wit:['花店的小薇：「他站了好久，我都想拿椅子給他了。」', '麵包店的孩子：「我不知道他在看誰耶。」'],
      sorry:'……那朵花是我買的。沒送出去。可以不要再提了嗎。', unfair:'我只是在等花店開門！……花店有開。好啦。', shrug:'花插在劍鞘上很好看啊。',
      fake:'花店？我昨天下午在鬥技場練劍，一步都沒離開。',
      truth:'……我想送給一個朋友。走到一半就不敢了。勇者也有不敢的事啦。', dodge:'就……覺得花很漂亮。買一朵也不行喔。',
      half:'花是我買的。發呆……沒有半小時。二十九分鐘。',
      alibi:'我昨天下午在鬥技場練劍，教練可以作證，他還罵我揮太慢。',
      joke:'那朵花後來呢？', jokeR:'……插在我房間的水杯裡。還活著。',
      cR:['花店的小薇說他是真的站了很久', '麵包店的孩子說他最近常經過', '劍鞘上的花，好幾個村民都看到了'], cF:['鬥技場教練說那天下午他一直在練劍', '照片上的花店，招牌跟村裡的不一樣', '報社收到的稿子沒署名'] },
    { head:v => `見習勇者交換信件！信封上畫了愛心`, body:v => `神殿的見習生說，最近常看到${v.n}把一封信塞進廣場的樹洞，隔天又從樹洞拿走一封回信。信封上畫著歪歪的愛心。`,
      wit:['神殿見習生：「我沒有偷看。只看了信封。」', '廣場的老爺爺：「我小時候也這樣。」'],
      sorry:'……樹洞的信是我的。老闆，可以叫他們不要再寫了嗎。', unfair:'那不是愛心！是蘋果！我畫畫很爛而已！', shrug:'寫信又不犯法。字還寫得滿漂亮的。',
      fake:'樹洞？我連那棵樹在哪都不知道耶。',
      truth:'……我們在當筆友。寫一些打怪的事、天氣的事。真的只有這樣。被寫成這樣，我好想挖個洞躲起來。', dodge:'就寫寫信嘛。朋友之間的。',
      half:'信是我寫的。愛心……是不小心畫的。三次。',
      alibi:'那幾天我都在野外紮營，公會的出門紀錄都有。',
      joke:'回信寫了什麼？', jokeR:'……不告訴你。（耳朵紅了）',
      cR:['神殿見習生說他真的常去樹洞', '廣場的人看過他在樹下等', '他最近常跟你借紙'], cF:['公會的出門紀錄寫著，那幾天他人在野外', '樹洞裡的信，筆跡跟他的不一樣', '報上的「見習生」說他根本沒接受採訪'] },
  ],
});
// ---- v21.51：打完硬仗說的那句「今晚要喝一杯」，少年換掉 ----
{ const a0 = LINES.agWinHard.all, aY = a0.map(t => t === '活著回來了，今晚要吃頓好的' ? '活著回來了，今晚要吃兩份晚餐' : t); Object.defineProperty(LINES.agWinHard, 'all', { get:() => yH() ? aY : a0, enumerable:true, configurable:true }); }
// ---- v21.51（檢查員 12/13 找到的漏網）：他說的、村裡的人對他說的喝酒話 ----
DQ.push({ id:'cookY', pm:1, c:h => youth(h) && !!(h.house || h.married), t:() => '今晚想自己煮飯，要來吃嗎？', o:['好啊', '改天吧', '我帶甜點過去（30 金）'], def:0, r:DQ.find(x => x.id === 'cook').r });
meV({ '我帶甜點過去（30 金）':['我帶甜點！今晚吃個痛快！', '我帶甜點過去喔～你們不用準備。', '我帶甜點。三十金。', '……我帶甜點過去……三十金……路上可能會少一塊……'] });
const Y_SAY = { '乾杯！今天不醉不歸！':'乾杯！果汁喝到飽！', '今天不醉不歸！':'今天吃飽才回家！', '我戒酒第三十天了':'我連續三十天早睡了', '你說賣武器好還是開酒館好？':'你說賣武器好還是開甜點店好？' };
{ const a0 = heroSay; heroSay = (t, h) => yH() && Y_SAY[t] ? Y_SAY[t] : a0(t, h); }
const yNpc = t => yH() ? t.replace('吃飯還是喝酒', '吃飯還是喝果汁').replace('請{h}一杯', '請{h}一杯果汁').replace('今晚的酒我請', '今晚的果汁我請') : t;
// ---- 方絢 12/30「照建議」（年紀小的勇者不碰酒字、賭字，大人的話留著）：最後一道保險 ----
//   少年勇者自己說的話（頭上泡泡、訊息列）：一堆句子隨機挑時，先跳過講到酒、喝醉、賭錢的；只有那一句可說、或換口氣後才冒出來的，把字換掉
//   不動的：酒館（地名）、喜酒、酒窩、藥酒、賭氣、打賭這類說法；村民和大人勇者的話；你（老闆）的選項
const Y_BAD = /酒(?![館窖窩])|醉|賭(?![氣上他有])/, Y_OK = /喜酒|藥酒|打賭/g;
const yBad = t => typeof t === 'string' && Y_BAD.test(t.replace(Y_OK, ''));
const Y_SWAP = [['不醉不歸', '吃飽才回家'], ['喝醉', '吃太飽'], ['宿醉', '吃太撐'], ['戒酒', '早睡'], ['酒量', '食量'], ['啤酒', '果汁'], ['蘋果酒', '蘋果汁'], ['烈酒', '果汁'], ['好酒', '好喝的果汁'], ['喝酒', '喝果汁'], ['喝悶酒', '吃悶點心'], ['酒錢', '點心錢'], ['酒桶', '果汁桶'], ['賭場', '遊戲攤'], ['賭錢', '玩遊戲'], ['賭博', '玩遊戲'], ['賭盤', '比賽'], ['醉', '撐']];
const yFix = t => { if (!yBad(t)) return t; let x = t; Y_SWAP.forEach(([a, b]) => { x = x.split(a).join(b); }); return x.replace(/(喜|藥)?酒(?![館窖窩])/g, (m, p) => p ? m : '果汁'); };
{ const p0 = pickS; pickS = function(arr){ try { if (yH() && Array.isArray(arr) && arr.some(yBad)) { const ok = arr.filter(t => !yBad(t)); if (ok.length) arr = ok; } } catch (e) {} return p0(arr); }; }
{ const a1 = heroSay; heroSay = (t, h) => { const r = a1(t, h); try { return (h ? youth(h) : yH()) ? yFix(r) : r; } catch (e) { return r; } }; }
