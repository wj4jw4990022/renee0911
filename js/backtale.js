// §A1-4 離線-5　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · backtale.js：你回來時他講一件趣事（方絢 12/22「可以」→ 草圖看過「馬鈴薯畫像不用 其他可以」）
//   草圖、事件順序表：專案資料夾 回來講趣事/。順序：他走進事務所打招呼 → 講一件你不在時的趣事（會動的小畫面）→「你不在的這段時間」卡片
//   什麼時候講：這次補算滿 1 個月（現實 15 分鐘）、至少種了 1 週田、沒有受傷生病或難過的事、他沒有出遠門。其他時候照舊：招呼和卡片一起出現
//   不送獎勵、不發通知、不記進動態。新畫的東西外框一律兩格粗（haSpr 自動描）
'use strict';
// 台詞：四種說話風格（sim.js voiceOf）各一句；sea＝只在哪一季講、no＝哪一季不講（春夏秋冬照 wallet.js MONTH_T）
const BT = [
  { id:'radish', L:{ just:'我種的蘿蔔有三隻腳！我寫了紀錄，吃起來是一隻的味道。', vain:'蘿蔔醜又怎樣！……很甜啦，這根給你，不吃算了。', big:'我種的蘿蔔歪七扭八！！可是超好吃！！', lazy:'蘿蔔長歪了……跟我一樣，懶得長直。', timid:'蘿蔔長歪了……是不是我澆水的時候，嚇到它了？', cheery:'蘿蔔長歪了，它一定是在偷看隔壁田。' } },
  { id:'hen', L:{ just:'有一隻雞跟著我。我停牠也停。我說明過，我不是牠的媽媽。', vain:'是雞一直跟著我，我才沒有餵牠！……今天只餵一次。', big:'有隻雞一直跟著我！！趕都趕不走！！我沒有要吃牠！！', lazy:'有隻雞一直跟著我……牠都不用上班嗎。', timid:'有隻雞一直跟著我……我等牠，牠好像也會怕。', cheery:'有隻雞一直跟著我，我封牠當護衛隊長了。' } },
  { id:'hat', c:() => !!btMayor(), L:{ just:'我釣到村長的帽子。我問村長要不要放回去，等它長大。', vain:'才不是故意釣他帽子的！……我有幫村長擰乾啦。', big:'我釣到村長的帽子！！晚餐沒了！！', lazy:'釣了一下午……釣到村長的帽子。還他了。', timid:'釣、釣到村長的帽子……我還回去了，用跑的還。', cheery:'釣了一下午，釣到村長的帽子！今天是帽子魚日。' } },
  { id:'scare', L:{ just:'我跟稻草人聊了很久。他很會聽，一次都沒有打斷我。', vain:'我才沒有跟稻草人講話！……他一個人站在那邊很無聊嘛。', big:'我跟稻草人講了好多話！！他一句都不回！！', lazy:'我跟稻草人站了一下午……他比我認真。', timid:'我陪稻草人站了一下午……晚上他一個人會怕吧。', cheery:'我跟稻草人比賽不動，他贏了，可是他作弊。' } },
  { id:'frog', no:'冬', L:{ just:'青蛙坐在我頭上。大家在笑，我不敢動，牠好像在休息。', vain:'頭上有青蛙怎麼都不跟我說！……我有輕輕放回去啦。', big:'青蛙跳到我頭上！！呱呱叫了一整天！！', lazy:'青蛙坐在我頭上……算了，牠也累了。', timid:'青蛙坐在我頭上……我不敢動，怕牠掉下去摔到。', cheery:'青蛙坐在我頭上，我現在是牠的石頭了，呱。' } },
  { id:'boot', L:{ just:'我挖到一隻舊靴子，裡面開了花。另一隻我還在找。', vain:'靴子裡開花耶。……送、送你啦！我又沒有很喜歡。', big:'挖到東西了！！以為是寶箱！！結果是開花的靴子！！', lazy:'挖到一隻靴子……裡面還開花。它過得比我好。', timid:'挖、挖到一隻靴子……我以為下面有腳。只有花。', cheery:'挖到一隻會開花的靴子，我跟它說午安了。' } },
  { id:'cat', L:{ just:'貓睡在我的籃子裡。我問牠要睡多久，菜先用衣服包著。', vain:'那是我的籃子耶！……算了，牠睡得好香，你小聲一點。', big:'貓把我的籃子睡走了！！我小聲講話一整天！！好難！！', lazy:'貓睡在我的籃子裡……我看了一下午。好羨慕。', timid:'貓睡在我的籃子裡……我就不去採果子了，不吵牠。', cheery:'貓在我的籃子裡睡覺，籃子今天升級成床了。' } },
  { id:'pump', sea:'秋', L:{ just:'南瓜滾走了，我追了半個村子。它停下來的時候也很喘。', vain:'我沒追南瓜！……它自己滾到你門口，就、就給你了。', big:'南瓜滾走了！！我一路追！！追到肚子餓！！', lazy:'南瓜滾走了……害我跑起來。這個月的份跑完了。', timid:'南瓜滾走了……我追到一半，怕它是自己想走。', cheery:'南瓜滾走了，我追好久，它是今年跑最快的南瓜。' } },
  { id:'mole', L:{ just:'我補好一個洞，地鼠又挖一個。我補了九個，牠挖了九個。', vain:'地鼠很煩耶！……冬天牠要住哪啦，我就留一個洞給牠。', big:'地鼠一直冒出來！！我補這邊牠挖那邊！！吼！！', lazy:'地鼠一直挖洞……補到第三個，我就跟牠和好了。', timid:'地鼠一直挖洞……我補好就道歉，牠也要有家住。', cheery:'地鼠挖一個，我補一個，我們在玩遊戲，只是牠不知道。' } },
  { id:'snow', sea:'冬', L:{ just:'我堆了一個雪人。大家說像我，我站在旁邊讓他們比。', vain:'雪人像我？才沒有！……旁邊那個小的，是你啦。', big:'我堆了超大的雪人！！它的鼻子我忍住沒吃！！', lazy:'我堆了一個雪人……站著不動就有人誇。真好。', timid:'我堆了一個雪人……晚上開窗看到，又嚇、嚇我一跳。', cheery:'我堆了一個雪人，鼻子歪歪的，跟你有點像。' } },
  { id:'sheep', L:{ just:'我在乾草上睡著，羊把枕頭吃掉了。牠吃完，也睡著了。', vain:'羊把我的枕頭吃掉了啦！……牠是不是沒吃飽啊？', big:'羊把我的乾草枕頭吃掉了！！我都還沒吃飯！！', lazy:'我在乾草上睡午覺……羊把枕頭吃了。我繼續睡。', timid:'我在乾草上睡午覺，羊把枕頭吃了……下次會不會換我？', cheery:'羊把我的枕頭吃了，換我拿牠當枕頭，很公平。' } },
];
const BT_W = 120, BT_H = 78, BT_CX = 14, BT_CY = 20, BT_CW = 92, BT_CH = 58;   // 畫在 120×78 的場景，只露出中間 92×58（人比較大）
const BT_T = 4000, BT_G = 1500, BT_LOOP = 6200;   // 趣事演 4 秒 → 性格小動作 1.5 秒 → 停一下重播
// ---- 新畫的東西 ----
const BT_P = {
 radish:[['g..gg..g....','gg.gg.gg....','.gggggg.....','..gggg......','..wwwwww....','.wwwwwwww...','.wwwwwwwp...','.wwlwwwwp...','..wwwwwwp...','...wwwwwp...','....wwwwwp..','.....wwwwwp.','......wwwwww','.......ww.ww','........w..w'],{g:'#5cb83a',w:'#fdf3ee',p:'#e79ab0',l:'#e6c8c8'}],
 hen:[['...rr.......','..wwww......','..wewww...ww','oowwwww..www','..rwwwwwwwww','...wwwwwwwww','...wwwwsswww','....wwwwwww.','.....wwwww..','.....o..o...'],{r:'#e0483a',w:'#fbf6ea',e:'#3f2631',o:'#f0a030',s:'#ddd0bc'}],
 hat:[['...bbbbbb...','..bbbbbbbb..','..bbbbbbbb..','..rrrrrrrr..','bbbbbbbbbbbb'],{b:'#8a5a34',r:'#d8a040'}],
 frog:[['.ww....ww.','.we....we.','gggggggggg','gggggggggg','gmmmmmmmmg','.gggggggg.','gg.gggg.gg'],{w:'#f8fbe8',e:'#3f2631',g:'#6cc04a',m:'#3a7a2a'}],
 boot:[['....y.y....','...ypppy...','....yoy....','.....g.....','...bbbbb...','...ddddd...','...bbbbb...','...bbbbb...','...bbbbbbb.','...bbbbbbbb','...dddddddd'],{y:'#ffd84a',p:'#ffd84a',o:'#f08a2a',g:'#5aa83a',b:'#9a6438',d:'#6a4228'}],
 cat:[['..o...o.......','..ooooo.......','..ooooo..ooo..','..eoeoo.ooooo.','..ooooooosoos.','...oooooooooo.'],{o:'#f0a04a',e:'#3f2631',s:'#c87a2e'}],
 basket:[['bbbbbbbbbbbbbbbb','bdbdbdbdbdbdbdbd','.dbdbdbdbdbdbdb.','.bdbdbdbdbdbdbd.','..bbbbbbbbbbbb..'],{b:'#c8964e',d:'#94642e'}],
 pump:[['.....gg.....','......g.....','..oodoodoo..','.oodoooodoo.','oodooooooldo','oodooooooldo','oodoooooodoo','oodoooooodoo','.oodoooodoo.','..oodoodoo..'],{g:'#4a8a34',o:'#f08c2e',d:'#c8641c',l:'#ffb45a'}],
 mole:[['..bbbbbb..','.bbbbbbbb.','.bebbbbeb.','bbbppppbbb','bbbbnnbbbb','pbbbbbbbbp','ppbbbbbbpp'],{b:'#8a6a5a',e:'#231418',p:'#f0b8a0',n:'#e0483a'}],
 mound:[['...dddddddd...','.dddddddddddd.','dddddddddddddd'],{d:'#8a5a38'}],
 sheep:[['....wwwwwww...','..wwwwwwwwwww.','kkwwwwwwwwwww.','kekwwwwwwwwwww','kkkwwwwwwwwwww','kk.wwwwwwwwww.','....wwwwwwww..','....k.k..k.k..','....k.k..k.k..'],{w:'#f8f4ea',k:'#5a4a50',e:'#ffffff'}],
 hayb:[['.......yyyyyyyy.......','....yyyyyylyyyyyyy....','..yyylyyyyyyyydyyyyy..','.yyyyyyydyyyyyyyylyyy.','yyydyyyyyyylyyyyyyyyyy','yyyyyylyyyyyyyydyyyyyy','yyyyyyyyyyyyyyyyyyydyy'],{y:'#ecc75a',l:'#fbe48e',d:'#c89a38'}],
 straw:[['yyy','yly','yyy'],{y:'#ecc75a',l:'#fbe48e'}],
 scare:[['....yyyyyy....','...yyyyyyyy...','.yyyyyyyyyyyy.','....ssssss....','....sessse....','....ssssss....','.....skks.....','rrrrrrrrrrrrrr','ssrrrbrrbrrrss','....rrrrrr....','....rrrrrr....','....r.rr.r....','......oo......','......oo......','......oo......','......oo......','......oo......','......oo......'],{y:'#e0b048',s:'#f4dca4',e:'#3f2631',k:'#b06a3a',r:'#5a8ac8',b:'#8ab4e4',o:'#8a5a34'}],
 bird:[['..bbb...','.bebbb..','obbbbbbb','..bbbb..'],{b:'#5a96d8',e:'#231418',o:'#f0a030'}]};
const btS = k => haSpr('bt_' + k, BT_P[k][0], BT_P[k][1]);
const btPut = (g, k, x, yb, flip) => haPut(g, btS(k), x, yb, 1, flip);
const btMayor = () => { const n = typeof npc === 'function' && npc('mayor'); return n && n.alive !== false ? n : null; };
const btWf = (t, ms = 140) => Math.floor(t / ms) % 4;
// 講完的小動作：照主性格（跟撤退、受傷那套動作同一個樣子，§D4-4）。a＝演完趣事後過了幾毫秒
function btAct(k, a){ const o = { dx:0, dy:0 }; if (!(a > 0) || a >= BT_G) return o; const hop = (n, h) => -Math.round(Math.abs(Math.sin(a / BT_G * Math.PI * n)) * h);
  if (k === 'brave') o.up = Math.min(4, a / 60);
  if (k === 'careful') o.kind = 'crouch';
  if (k === 'hot') o.dy = hop(2, 6);
  if (k === 'calm') o.dy = a > 300 && a < 700 ? 1 : 0;
  if (k === 'curious') o.dx = Math.min(5, a / 90);
  if (k === 'loyal') o.dy = a > 200 && a < 500 || a > 700 && a < 1000 ? 1 : 0;
  if (k === 'proud') { o.expr = 'angry'; o.left = true; }
  if (k === 'rash') o.left = Math.floor(a / 170) % 2 === 0;
  if (k === 'timid') o.dx = Math.floor(a / 80) % 2 ? 1 : -1;
  if (k === 'cheery') { o.dy = hop(4, 4); o.dx = a / 250; }
  return o; }
// 場景裡的勇者：不拿武器（在田裡幹活）；演小動作時蓋掉原本的姿勢
function btHero(g, x, yb, o, q){ o = o || {}; q = q || {}; const X = Math.round(x + (q.dx || 0)), dy = (o.dy || 0) + (q.dy || 0), left = q.left != null ? q.left : o.left;
  const c0 = kenCanvas(H(), q.kind || o.kind || 'idle', o.f || 0, q.expr || o.expr || 'normal', false), cv = o.arm && !q.kind ? flArmCv(c0, H(), o.arm, o.arm) : c0;
  g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(X, yb, 8, 2, 0, 0, 7); g.fill();
  g.save(); g.translate(X, Math.round(yb + dy)); if (left) g.scale(-1, 1); g.drawImage(cv, -24, -KEN_FOOT, KEN_W, KEN_H); g.restore(); }
const btLine = (g, a, b, c, d, w, col) => { const n = Math.max(1, Math.abs(c - a), Math.abs(d - b)), o = w >> 1; for (let i = 0; i <= n; i++) haR(g, a + (c - a) * i / n - o, b + (d - b) * i / n - o, w, w, col); };
const btZz = (g, x, y) => haPut(g, haSpr('bt_z', ['zzzz', '..z.', '.z..', 'zzzz'], { z:'#ffffff' }), x, y);
function btField(g, now, o = {}){ const W = BT_W, gy = 56; haSky(g, W, gy, o.sky || ['#8fd0f0', '#a0d8f2', '#b4e0f4', '#c8e8f6']); haClouds(g, W, now, '#eef8ff'); haHills(g, W, gy, o.hill || '#5a9a4e');
  haGround(g, W, BT_H, gy, o.g1 || '#6aaa52', o.g2 || '#84c066');
  if (o.fence !== 0) for (let x = 4; x < W; x += 16) { haR(g, x - 2, gy - 13, 7, 15, HA_INK); haR(g, x, gy - 11, 3, 11, '#b07a48'); haR(g, x + 5, gy - 9, 9, 6, HA_INK); haR(g, x + 3, gy - 7, 13, 2, '#b07a48'); }
  if (o.soil !== 0) { haR(g, 0, gy + 8, W, BT_H - gy - 8, '#9a6640'); haR(g, 0, gy + 8, W, 1, HA_INK); for (let y = gy + 13; y < BT_H; y += 6) haR(g, 0, y, W, 1, '#7a4c30');
    if (o.sprout !== 0) for (let x = 5; x < W; x += 12) { const s = Math.sin(now / 600 + x) > 0 ? 1 : 0; haR(g, x, gy + 14, 1, 4, '#4a8a34'); haR(g, x - 2 + s, gy + 13, 2, 2, '#6cc04a'); haR(g, x + 1 + s, gy + 12, 2, 2, '#6cc04a'); } }
  return gy; }
// 每一件的小畫面：t＝0～4000 毫秒；q＝講完的小動作（還沒講完是空的）；a＝小動作演了多久、k＝主性格
const BT_SC = {
  radish(g, t, now, q, a, k){ const gy = btField(g, now), y = gy + 7;
    if (t < 1300) { const p = Math.floor(t / 220) % 2; btHero(g, 56, y, { kind:'crouch', dy:p }); btPut(g, 'radish', 72, y + 11 - p); haR(g, 60, y + 4, 26, BT_H - y, '#9a6640'); haR(g, 62, y + 4, 20, 1, HA_INK); return; }
    const u = Math.min(1, (t - 1300) / 250), hop = t < 1800 ? Math.round(Math.sin(Math.PI * Math.min(1, (t - 1300) / 400)) * 5) : 0;
    let rx = (1 - u) * 14, ry = -16 + (1 - u) * 16;   // 舉在頭上；謹慎放下來檢查、探路湊近看、忠誠遞給你
    if (a > 0 && a < BT_G) { const s = Math.min(1, a / 200); if (k === 'careful') { rx = 18 * s; ry = -16 + 22 * s; } if (k === 'curious') { rx = 18 * s - q.dx; ry = -16 + 18 * s; } if (k === 'loyal') { rx = 17 * s; ry = -16 + 15 * s; } if (q.up) ry -= q.up; }
    btHero(g, 56, y, { dy:-hop, expr:'happy', arm:u >= 1 && rx === 0 ? 'up' : u > .3 ? 'diag' : 0 }, q); btPut(g, 'radish', 56 + rx + q.dx, y + ry - hop + q.dy); if (t > 1700 && !(a > 0)) haSpark(g, 76, y - 20, now, 4); },
  hen(g, t, now, q){ const gy = btField(g, now, { soil:0 }), y = gy + 9, stop = t > 2300, x = 40 + Math.min(t, 2300) / 3000 * 46;
    btHero(g, x, y, { kind:stop ? 'idle' : 'walk', f:btWf(t), left:stop && t < 3300 }, q); btPut(g, 'hen', x - 25, y + 1 - (stop ? Math.floor(now / 500) % 2 : Math.floor(t / 130) % 2), true); if (stop && t < 3400) haBang(g, x - 1, y - 30); },
  hat(g, t, now, q){ const gy = HA_BG.pond(g, BT_W, BT_H, now), y = gy + 5, up = t > 1700, u = Math.min(1, Math.max(0, (t - 1700) / 350)), m = btMayor(), hx = 50 + q.dx, d = q.dy - (q.up || 0);
    if (m) drawSprite(g, m, 26, y, false, now, { moving:false, noEmo:true }); btHero(g, 50, y, {}, q);
    const tx = 74 + q.dx, ty = (up ? y - 30 : y - 20) + d, bx = up ? 84 + q.dx : 90, by = up ? y + 8 - u * 24 + d : y + 7 + (t > 1200 ? 2 : Math.round(Math.sin(now / 300)));
    btLine(g, hx + 7, y - 7 + d, tx, ty, 6, HA_INK); btLine(g, hx + 7, y - 7 + d, tx, ty, 2, '#c08a50'); btLine(g, tx, ty, bx, by - (up ? 9 : 2), 1, '#ffffff');
    if (up) btPut(g, 'hat', bx, by + Math.round(Math.sin(now / 200))); else { haR(g, bx - 3, by - 4, 7, 7, HA_INK); haR(g, bx - 1, by - 2, 3, 2, '#e84537'); haR(g, bx - 1, by, 3, 1, '#ffffff'); }
    if (up) { for (let i = 0; i < 3; i++) haR(g, 82 + i * 3, by + 3 + ((now / 50 + i * 4) % 12), 1, 2, '#bee6fa'); if (t > 2200) haBang(g, 25, y - 34); } },
  scare(g, t, now, q){ const gy = btField(g, now), y = gy + 7, u = (t - 2500) / 1000; btPut(g, 'scare', 84, y + 7);
    if (t <= 2500) btPut(g, 'bird', 84, y - 14 - (Math.floor(t / 400) % 3 === 0 ? 1 : 0)); else if (u < 1.2) btPut(g, 'bird', 84 - u * 40, y - 14 - u * 34 - (Math.floor(t / 90) % 2));
    btHero(g, 56, y, { dy:t < 2500 && Math.floor(t / 300) % 3 === 0 ? -1 : 0 }, q);
    if (t < 2300) haDots(g, 51, y - 26 - (Math.floor(t / 300) % 2), '#ffffff'); else if (t > 2700) haQues(g, 56 + q.dx, y - 22 + q.dy); },
  frog(g, t, now, q){ const gy = btField(g, now), y = gy + 7, j = Math.min(1, Math.max(0, (t - 500) / 500)), dn = q.kind === 'crouch' ? 3 : 0; btHero(g, 58, y, { left:t > 2000 && t < 2600 }, q);
    btPut(g, 'frog', 88 - 30 * j + q.dx, y + 4 - 18 * j - Math.sin(Math.PI * j) * 12 + q.dy + dn + (j === 1 && Math.floor(now / 350) % 3 === 0 ? -1 : 0), true);
    if (t > 1300 && t < 2400) haNote(g, 74, y - 24 - (t - 1300) / 160); if (t > 2600) haQues(g, 76, y - 22); },
  boot(g, t, now, q){ const gy = btField(g, now, { sprout:0 }), y = gy + 7;
    if (t < 1500) { const p = Math.floor(t / 250) % 2; btHero(g, 54, y, { kind:'crouch', dy:p }); if (p) for (let i = 0; i < 4; i++) haR(g, 70 + i * 4, y - 2 - i % 2 * 4, 2, 2, '#7a4c30'); haR(g, 68, y + 3, 20, 2, '#6a4228'); return; }
    const u = Math.min(1, (t - 1500) / 350); btHero(g, 54, y, { expr:'happy' }, q); btPut(g, 'boot', 80, y + 8 - u * 8); haR(g, 70, y + 4, 22, 3, '#8a5a38'); haR(g, 70, y + 3, 22, 1, HA_INK); haSpark(g, 80, y - 14, now, 5); },
  cat(g, t, now, q){ const gy = btField(g, now, { soil:0 }), y = gy + 10; btHero(g, 50, y, { kind:'crouch' }, q); btPut(g, 'cat', 84, y - 5 + Math.floor(now / 700) % 2); btPut(g, 'basket', 84, y + 2);
    for (let i = 0; i < 2; i++) { const k = (now / 45 + i * 15) % 30; btZz(g, 94 + k / 4, y - 14 - k * .7); } if (t > 2000) haHeart(g, 50 + q.dx, y - 18 - Math.round(Math.sin(now / 250)) + q.dy); },
  pump(g, t, now, q, a){ const gy = btField(g, now, { soil:0, fence:0, sky:['#f0b878', '#f4c48c', '#f8d0a0', '#fadcb4'], hill:'#c08a3e', g1:'#a8a04a', g2:'#c0b45a' }), y = gy + 9, run = t < BT_T - 1, x = 2 + t / BT_T * 64, px = x + 26 + Math.max(0, a) / 30, c = btS('pump');
    btHero(g, x, y, { kind:run ? 'walk' : 'idle', f:btWf(t, 80) }, q);
    g.save(); g.translate(Math.round(px), Math.round(y - 6 - Math.abs(Math.sin((t + Math.max(0, a)) / 170)) * 4)); g.rotate(Math.floor((t + Math.max(0, a)) / 130) % 4 * Math.PI / 2); g.drawImage(c, -c.width / 2, -c.height / 2); g.restore();
    if (run) for (let i = 0; i < 3; i++) haR(g, x - 10 - i * 6, y - 2 - i % 2 * 2, 3, 2, '#e8dca0');
    for (let i = 0; i < 5; i++) { const k = (now / 40 + i * 23) % BT_H; haR(g, (i * 29 + k / 2) % BT_W, k, 2, 2, i % 2 ? '#e07a2a' : '#d84a2a'); } },
  mole(g, t, now, q, a){ const gy = btField(g, now, { sprout:0 }), y = gy + 7, T = t + Math.max(0, a), m = T % 1000, L = Math.floor(T / 1000) % 2 === 0, c = btS('mole'), hh = Math.round(c.height * (Math.min(1, m / 200) - (m > 800 ? (m - 800) / 200 : 0)));
    if (hh > 0) g.drawImage(c, 0, 0, c.width, hh, Math.round((L ? 26 : 94) - c.width / 2), y + 4 - hh, c.width, hh); btPut(g, 'mound', 26, y + 8); btPut(g, 'mound', 94, y + 8);
    btHero(g, 60, y, { left:m > 350 ? L : !L, dy:m > 350 && m < 500 ? -2 : 0 }, q); if (m > 350 && !(a > 0)) haAnger(g, 68, y - 20); },
  snow(g, t, now, q){ const gy = HA_BG.plaza(g, BT_W, BT_H, now, 1), y = gy + 5; haPut(g, haSpr('snowman', HA_P.snowman, HA_C.snowman), 80, y + 3);
    btHero(g, 50, y, { dy:t > 1500 && t < 2300 ? -Math.round(Math.abs(Math.sin((t - 1500) / 130)) * 3) : 0, expr:t > 1500 ? 'happy' : 'normal' }, q); if (t > 1500) haHeart(g, 66, y - 24 - Math.round(Math.sin(now / 250))); haSnow(g, BT_W, BT_H, now); },
  sheep(g, t, now, q){ const gy = btField(g, now, { soil:0 }), y = gy + 10, c = Math.floor(t / 260) % 2, sl = t < 2600;
    if (sl) { btPut(g, 'hayb', 48, y + 2); btHero(g, 48, y - 6, { kind:'down' }); for (let i = 0, w = Math.max(0, 5 - Math.floor(t / 520)); i < w; i++) btPut(g, 'straw', 70 + i % 3 * 3, y - 1 - (i > 2 ? 3 : 0) + c); const k = (t / 45) % 26; btZz(g, 34 - k / 6, y - 18 - k * .6); }
    else { const u = Math.min(1, (t - 2600) / 350), hx = 48 + u * 20, hy = y - 6 + u * 6 - Math.round(Math.sin(Math.PI * u) * 6); btPut(g, 'hayb', 48, y + 2); btHero(g, hx, hy, {}, q); if (t < 3600) haBang(g, hx - 1, hy - 32); }   // 嚇醒從乾草堆上跳下來
    btPut(g, 'sheep', 92 - Math.min(8, t / 150) + (sl ? 0 : Math.min(10, (t - 2600) / 60)), y + 2); },
};
function btDraw(cv, id, el){ const s = btDraw.c || (btDraw.c = document.createElement('canvas')); s.width = BT_W; s.height = BT_H; const g = s.getContext('2d'), e = el % BT_LOOP, a = e - BT_T, t = Math.min(e, BT_T - 1), k = H().trait; g.imageSmoothingEnabled = false;
  BT_SC[id](g, t, el + 5000, btAct(k, a), a, k); const o = cv.getContext('2d'); o.imageSmoothingEnabled = false; o.drawImage(s, -BT_CX, -BT_CY); }
// 他從右邊門口走進事務所（跟 biz.js 你回事務所走同一扇門）；你在桌子左邊，你出門跑業務時不畫你
const BT_IN = 1500;
function btOffice(cv, el){ const g = cv.getContext('2d'), u = Math.min(1, el / BT_IN), dy = el > BT_IN + 150 && el < BT_IN + 450 ? -3 : 0; g.imageSmoothingEnabled = false; g.fillStyle = '#6a4430'; g.fillRect(0, 0, BT_CW, BT_CH);
  g.save(); g.translate(-4, 4); agRM(g, 'my_office', 0, 54); if (!(S.agOut && S.agOut.go)) agMe(g, 30, 'idle', el, u >= 1 ? 'happy' : 'normal');
  btHero(g, 112 - u * 54, 50, { kind:u < 1 ? 'walk' : 'idle', f:btWf(el), left:true, dy }); g.restore(); }
// 這次講不講、講哪一件（沒講過的先講；全部講過一輪才重複，而且不會馬上重複上一件）
const btSea = d => ['冬', '冬', '春', '春', '春', '夏', '夏', '夏', '秋', '秋', '秋', '冬'][((d % 12) + 12) % 12];
const BT_SAD = /^(過世|噩耗|告別|分開|遺憾|入獄|不告而別|出走|殘疾|後遺症|流行病|重傷|輕傷|受傷|累倒|過勞|意外|生病|病情惡化|復發|魔王攻村|魔物闖村|救援失敗|同伴受傷|被救回|失聯|失戀|急報|神藥|心願落空|賣馬)$/, BT_SADT = /過世|遇害|喪命|不在了|病危|病得|被破壞/;
function btPick(h, weeks, farm, since){ if (weeks < WK || farm < 1 || S.day < 2 || typeof HA_BG === 'undefined' || typeof agRM !== 'function') return null;
  if (h.act === 'bed' || (h.bedDays || 0) > 0 || heroHidden(h) || famMood(h)) return null;   // 擔心家裡、想媽媽的時候不講趣事（§I2-5b）
  if (S.msgs.some(m => (m.w != null ? m.w >= since : m.d >= Math.floor(since / WK)) && (BT_SAD.test(m.g) || BT_SADT.test(m.t || '')))) return null;
  if ((S.news || []).some(n => n.d >= Math.floor(since / WK) && BT_SADT.test(n.t || ''))) return null;   // 不熟的村民過世，離線時只寫進村子近況
  const s1 = btSea(S.day), s0 = btSea(S.day - 1), L = BT.filter(x => (!x.sea || x.sea === s1 && x.sea === s0) && x.no !== s1 && x.no !== s0 && (!x.c || x.c())); if (!L.length) return null;
  const seen = Array.isArray(h.btSeen) ? h.btSeen : []; let C = L.filter(x => !seen.includes(x.id) && x.id !== S.btLast);
  if (!C.length) { h.btSeen = seen.filter(id => !L.some(x => x.id === id)); C = L.filter(x => x.id !== S.btLast); if (!C.length) C = L; }
  return pick(C); }
// 開始演：回傳 true＝先演招呼和趣事，按完「繼續」才叫 next（畫原本的卡片）；false＝照舊
function btStart(h, greet, weeks, farm, since, next){ if (/累/.test(greet)) return false; const it = btPick(h, weeks, farm, since); if (!it) return false;   // 招呼說「有點累」就不接笑話
  h.btSeen = (h.btSeen || []).filter(id => id !== it.id).concat(it.id); S.btLast = it.id;   // 開演就算講過：看到一半重新整理也不重講
  openPop('<div class="awtab" id="btTab"></div><canvas id="btCv" class="btcv" width="92" height="58" aria-hidden="true"></canvas>', '你不在的這段時間', '時間');
  const box = $('mBox'), cv = $('btCv'), ok = $('popOk'); box.classList.add('awbox', 'btbox'); $('mission').classList.add('btbg');   /* 演的時候後面的地圖蓋暗：他人在事務所，不能同時看到他站在地圖別處 */ ok.className = 'pb mgo awok'; ok.innerHTML = '<b>繼續</b>'; ok.style.display = '';
  let st = 0, t0 = performance.now(), last = 0, at = 0;
  const say = (tab, tx) => { $('btTab').textContent = tab; awSay(h, tx); };
  const story = () => { st = 1; t0 = performance.now(); last = 0; at = t0; const v = v6(it.L, h) || it.L.just; say(`${pron(h)}講了一件事`, (h.trust < 35 ? '……對了，' : '') + v); };
  const go = () => { if (st === 0) return story(); if (st !== 1 || performance.now() - at < 350) return; st = 2; box.classList.remove('btbox'); $('mission').classList.remove('btbg'); next();
    const t1 = performance.now(); [$('popOk'), $('popX'), $('mission')].forEach(b => { const f = b.onclick; b.onclick = e => { if (performance.now() - t1 > 400) f(e); }; }); };   // 剛自己換到趣事那一下按到的不算，免得趣事一閃就沒了
  say(`${pron(h)}來打招呼`, greet); ok.onclick = go; $('popX').onclick = go; $('mission').onclick = null;   // 點旁邊不關，免得連後面的卡片一起沒了
  const tick = now => { if (st === 2 || !cv.isConnected || H() !== h) return; requestAnimationFrame(tick); if (now - last < 33) return; if (last && now - last > 1000) t0 += now - last; last = now; if (document.getElementById('opCv')) { t0 = now; at = now; }   /* 開場動畫還蓋著、切走分頁：先不往下演 */ const el = Math.max(0, now - t0);
    try { if (st === 0) { btOffice(cv, el); if (el > 3600) story(); } else btDraw(cv, it.id, el); } catch (e) { console.error(e); } };
  requestAnimationFrame(tick); return true; }
