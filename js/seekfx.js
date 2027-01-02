// §F4-找　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · seekfx.js：找東西的任務，看得到要找的東西（方絢 12/22「譬如找牛 可是只是一個小發光點，其他找東西的任務也都這樣」→ 看過草圖選「全部照草圖做」）
// 四類：pet 走失的動物（翻草叢 → 走出來 → 牽回村子大門）、lost 掉的／被搶走的（翻開 → 舉過頭頂 → 收進背包）、gather 採集（一處一處採進籃子）、place 找地方（綠洲：假的散掉、真的浮出來）
// 找幾處會找到（L.hit）、要打的怪、報酬照舊；只有動物多了送回大門那段（follow.js 送人那一套，h.dlv.pet）
// 存檔裡只有原本的 L.sp（找過沒）、L.hit；翻到一半（SCN.rv）只在畫面上，重新整理後那一處重翻
'use strict';

// ---------- 要找的東西：新畫的圖（外框兩格，haSpr 自動加） ----------　§K6
const SK_PAL = { W:'#fbf4e6', w:'#dccfbd', k:'#3f2631', y:'#f2c14e', Y:'#fff3a0', o:'#c98f2c', r:'#d8443c', R:'#ff8a7a', d:'#8e2630', g:'#6cc04a', G:'#a6e070', D:'#3f8a3a', b:'#8a5a3a', B:'#c98a4a', L:'#e8bd84', s:'#9aa6b8', S:'#dfe8f2', m:'#66718a', c:'#59b8f0', C:'#bfe8ff', n:'#2f6fb0', p:'#a45ad0', P:'#dba8ff', v:'#5c2f86', h:'#f4b0a4', H:'#f078c8', t:'#58433c', T:'#806258' };
const SK_ROWS = {
  sheep:['...WWWWWW.....', '.WWWWWWWWWttt.', 'WWWWWWWWWtTTTt', 'WWWWWWWWWtkTkt', 'WWWWWWWWWtTTTt', 'wWWWWWWWWWttt.', '.wWWWWWWWWw...', '..wwwwwwww....', '..tt....tt....', '..tt....tt....'],
  watch:['....yy....', '....oo....', '..yyyyyy..', '.yWWkWWWy.', 'yWWWkWWWWo', 'yWWWkkkWWo', 'yWWWWWWWWo', '.yWWWWWWo.', '..oooooo..'],
  hoe:['SSSSSS....', 'mSSSSsBB..', '....BBb...', '....Bb....', '...BBb....', '...Bb.....', '..BBb.....', '..Bb......', '.BBb......', '.Bb.......'],
  parcel:['.LLLLrLLLL.', 'LLLLLrLLLLL', 'LLLLLrLLLLL', 'rrrrrRrrrrr', 'LLLLLrLLLLB', 'LLLLLrLLLLB', 'LLLLLrLLLLB', '.BBBBdBBBB.'],
  basket:['...bbbbbb...', '..b......b..', '.bLLyLLyLLb.', 'bLyyLyyLyyLb', 'BbBbBbBbBbBb', 'bBbBbBbBbBbB', 'BbBbBbBbBbBb', '.bBbBbBbBbB.', '..bbbbbbbb..'],
  neck:['.yy.....yy.', 'y.........y', 'y.........y', '.y.......y.', '..y.....y..', '...yyyyy...', '....yoy....', '...nccCn...', '...nccCn...', '....nnn....'],
  hat:['....yyyy....', '...yYyyyo...', '...yYyyyo...', '...rrrrrr...', '.yyYYyyyyoo.', 'yYYyyyyyyyoo', '.oooooooooo.'],
  crate:['BBBBBBBBBBB', 'BLLLbLbLLLB', 'BbbbbbbbbbB', 'BLLLrrrLLLB', 'BLLLrRrLLLB', 'BLLLrrrLLLB', 'BbbbbbbbbbB', 'BLLLbLbLLLB', 'BBBBBBBBBBB'],
  amulet:['...o...o...', '...o...o...', '....ooo....', '..yyyyyyy..', '.yYYyyyyyo.', 'yYygggggyyo', 'yyggDkDggyo', '.yygggggyo.', '..yyyyyyo..', '....ooo....'],
  bag2:['....bbbb....', '...b....b...', 'BBBBBBBBBBBB', 'BLLLLLLLLLLB', 'BLbLLLLLLbLB', 'bbybbbbbbybb', 'BLbLLLLLLbLB', 'BLLLLLLLLLLB', 'bbbbbbbbbbbb'],
  pick:['..sSSSSSs..', '.SS.sBs.SS.', 'S...BBb...S', '....Bb.....', '....Bb.....', '....Bb.....', '....Bb.....', '....Bb.....', '....bb.....'],
  barrel:['..bBBBBb..', '.BLLLLLLB.', '.ssssssss.', 'BLLBLLBLLB', 'BLLBLLBLLB', 'BLLBLLBLLB', '.ssssssss.', '.BLLLLLLB.', '..bBBBBb..'],
  net:['L..L..L..L.', '.LL.LL.LL.L', '.LL.LL.LL.L', 'L..L..L..L.', 'L..L..L..L.', '.LL.LL.LL.L', '.LL.LL.LL..', 's..s..s..s.'],
  sled:['..........r.', '.........rr.', 'rrrrrrrrrr..', 'BLBLBLBLBr..', '.b....b..r..', '.b....b..r..', 'yyyyyyyyyy..', '.oooooooo...'],
  holy:['...bb...', '...ss...', '...CC...', '..CCCC..', '.CWCyCC.', '.CCyyyC.', '.cccyccn', '.cccyccn', '..cccn..'],
  crown:['y...yy...y', 'yy.yYYy.oy', 'yYyyYyyyyo', 'yYyyyyyyyo', 'yryyccyyro', 'yYyyyyyyyo', 'oooooooooo'],
  grail:['yyyyyyyyyy', 'yYYyyyyyoo', 'yYrryyrroo', '.yYyyyyoo.', '..yYyyoo..', '....yo....', '....yo....', '..yyyooo..', '.yyyyoooo.'],
  book:['.pppppppp.', 'vpPPPPPPPp', 'vpPyyyyPPp', 'vpPyPPyPPp', 'vpPyrryPPp', 'vpPyyyyPPp', 'vpPPPPPPPp', 'vWWWWWWWWp', 'vvvvvvvvv.'],
  flower:['...HH.HH...', '..HHHHHHH..', '..HHyYyHH..', '...HyyyH...', '..HHyyyHH..', '..HH.D.HH..', 'gg...D...gg', '.gGg.D.gGg.', '...ggDgg...', '.....D.....'],
  honey:['...oooo...', '..oyyyyo..', '.oyYYyyyo.', '.oooooooo.', 'oyYyyyyyyo', 'oyyykkyyyo', 'oooookooko', '.oyyyyyyo.', '..oooYoo..', '.....Y....'],
  berry:['..DgG.gD...', '...DggD....', '..rr.Drr...', '.rRrrrRrr..', '.rrrrrrrrd.', '..rr.rrrd..', '..rRr.rd...', '..rrrd.....', '...dd......'],
  ear:['..TTTT.....', '.TttttT.TT.', 'TttttttTttT', 'TtttttTtttt', '.tt...ttt..'], stumpB:['..LLLLLLLLL..', '.LBBLBBBLBBL.', '.LBLBBLBBLBL.', '..LLLLLLLLL..', '.BbBBbBBBbBb.', '.BbBBBbBBbBb.', '.BBbBBbBBBbb.', 'BBbbBBBbBBbBb', 'bb.bBb.bB..bb'],
  rockB:['..mm......mm..', '.msm.mmm.msmm.', 'mssmmssmmssmmm'], rockL:['.....SSSSs......', '...SSSssssss....', '..SSssssssssmm..', '.SSsssssmsssssm.', '.Sssssmmssssssmm', 'Ssssssssssssmmmm', 'ssssssssssmmmmmm', '.mmmmmmmmmmmmmm.'],
  cfruit:['...g.g.g...', '..HHHHHHH..', '.HRHHHHHHr.', '.HHHkHHkHr.', '.HHHHHHHHr.', '.HHkHHHkHr.', '..HHHHHHr..', '...rrrrr...'],
  glow:['.....G.....', '....GWG....', '..G.GWgG...', '.GWGGWgGGG.', '.GWgGWgGWg.', '.GWgGGgGWg.', '.GggGggGgg.', 'mmsmmmsmmsm', '.mmmmmmmmm.'],
  gem:['..CCCCCCC..', '.CWWcCcccc.', 'CWWcCCCcccn', 'cccccccccnn', '.cCccccnnn.', '..cCcccnn..', '...ccnnn...', '....cn.....'],
  core:['...sssss...', '..sSSsmmm..', '.sSsyyymmm.', '.sSyYYYymm.', 'ssyYWWYymmm', 'smyYWWYymmm', '.mmyYYYymm.', '.mmmyyymm..', '...mmmmm...'],
  pearl:['..PPPPPPP..', '.PhPhPhPhP.', '.hPhPhPhPh.', '..hhWWWhh..', '...WWWWs...', '.PPWWWWsPP.', 'PhPhWssPhPh', '.hPhPhPhPh.', '..hhhhhhh..'],
  ice:['....C......', '...CWC.....', '...CWc..C..', '.C.CWc.CWc.', 'CWcCWc.CWc.', 'CWcCWcCCWc.', 'CWcCWccCcn.', '.ccccccnnn.', '..cnnnnnn..'],
  oasis:['......gg.gg.....', '....gGGgGGGg....', '...g.gGDGg.g....', '......DBg.......', '......Bb........', '.....Bb.........', '.....Bb..g......', '..LLLBbLLgLLL...', '.LccccccccccLL..', 'LcCWCcccCWCccLL.', '.LcccccccccccL..', '..LLLLLLLLLLL...'] ,
  rice:['..y.y..y.y.', '.yYyYyyYyYy', '.yYyyYyYyy.', '..yyyyyyy..', '...ooooo...', '...yyyyy...', '..yyoyoyy..', '..y.yoy.y..'],
  boot:['..bbbb...', '..bBBb...', '..bBBb...', '..bBBbb..', '..bBBBBbb', '.bbBBBBBb', '.kkkkkkkk'],
  bell:['..yy..', '.yYyy.', '.yYyy.', 'yYyyyo', 'yYyyyo', 'oooooo', '..kk..'],
  wool:['..WWW..', '.WWWWW.', 'WWwWWWW', 'WWWWwWw', '.wWWWw.'],
  frog:['.gg..gg.', '.gk..gk.', 'gggggggg', 'gGGGGGGg', 'gGGGGGGg', 'DD.gg.DD'],
  squirrel:['.bBB......', 'bBBBb..B..', 'bBBb..BBB.', 'bBBb..BkBh', '.bBBBBBBB.', '..bBLLBB..', '..bBLLB...', '..BB.BB...'],
  lizard:['.......GGG.', 'L......GkGG', '.LLLLLLLGG.', '..LGLGLL...', '..g..g.....'],
  mouse:['......hh..', '...sssshs.', '..sssssksh', 'h.sssssss.', '.hh.s..s..'],
  hermit:['..LLLB...', '.LBBLLB..', '.LBLLBBr.', '.BLLBrrkr', '..rrrrrrr', '..r.r.r..'],
  rabbit:['.....W.W.', '.....WhWh', '.....WWW.', '..WWWWkWh', '.WWWWWWW.', 'wWWWWWW..', '.WW..WW..'],
  boxB:['BBBBBBBBBBBBBB', 'BttttttttttttB', 'BLLLBLLLLBLLLB', 'BLLLBLLLLBLLLB', 'BbbbbbbbbbbbbB', 'BLLLBLLLLBLLLB', 'BLLLBLLLLBLLLB', 'BBBBBBBBBBBBBB'], boxL:['LLLLLLLLLLLLLL', 'BBBBBbbbbBBBBB', 'bbbbbbbbbbbbbb'],
  cofB:['LLLLLLLLLLLLLLLLLLLLLL', 'ttttttttttttttttttttt.', 'LWWLWWWLWWWLWWWLWWWLWL', 'LBBBBBBBBBBBBBBBBBBBBL', 'LByyBByyBByyBByyBByyBL', 'LBBBBBBBBBBBBBBBBBBBBL', 'bbbbbbbbbbbbbbbbbbbbbb'], cofL:['.Yyyyyyyyyyyyyyyyyyyo.', 'yLLLrLLLrLLLrLLLrLLLLo', 'ooooooooooooooooooooo.'],
  rackB:['BBBBBBBBBBBBBBBB', 'bbbbbbbbbbbbbbbb', '..Bb........Bb..', '..Bb........Bb..', '..Bb........Bb..', '..Bb........Bb..', '..BBBBBBBBBBBb..', '..Bb........Bb..', '..Bb........Bb..', '.BBBb......BBBb.'], rackL:['WWWWWWWWWWWW', 'WWwWWWWWWwWW', 'WWwWWWWWWwWW', 'WWwWWwWWWwWW', 'WWwWWwWWWwWW', 'Ww.WWw.WWw.W', 'w...w...w..w'],
  altB:['SSSSSSSSSSSSSSSSSS', 'ssssssssssssssssss', '..mssssssssssssm..', '..msyyssssssyysm..', '..mssssssssssssm..', '.mmmmmmmmmmmmmmmm.'], altL:['....SSs.......', '..SSssssSSs...', '.Ssssmsssssm..', 'Sssmmsssmsssmm', 'smmmsmmmmmmmmm'],
  shB:['BBBBBBBBBBBBBBBB', 'BttttttttttttttB', 'BrrcggpyyrrcctpB', 'BrrcggpyyrrcctpB', 'BBBBBBBBBBBBBBBB', 'BtttttttttttttbB', 'BggtppttccrtyytB', 'BggtppttccrtyytB', 'BBBBBBBBBBBBBBBB'], shL:['BBLLLLLLLLLLLLBB', 'rrccBBBggppBByyr', 'bbbbbbbbbbbbbbbb'],
  reefB:['.....sSs........', '...sSSssm..ss...', '..sSsssssmsSsm..', '.sSssmsssssssmm.', 'sSsssssmssssmsmm', 'sssmssssssmssmmm', 'mmmmmmmmmmmmmmmm'], reefL:['.g..G..g..G.', 'gG.gG.gG.gG.', 'gG.gGggG.gGg', '.gGgG.gGgG.g', '.gGgGggGgGg.', '..gDgDDgDg..'],
  palm:['...gg....gg....', '..gGGg..gGGg...', '.gGgGGggGGgGg..', 'gGg.gGGGGg.gGg.', 'gg.gGgDDgGg.gg.', 'g..gg.Bb.gg..g.', '..gg..Bb..gg...', '..g...bB...g...', '.....Bb........', '.....Bb........', '.....bB........', '....Bb.........', '....Bb.........', '...BBb.........'] };
const skSpr = k => { const R = SK_ROWS[k]; if (!R) return null; if (HA_SPC['sk_' + k]) return HA_SPC['sk_' + k]; const w = Math.max(...R.map(r => r.length)); return haSpr('sk_' + k, R.map(r => r.padEnd(w, '.')), SK_PAL); };
// 土堆、沙堆、落葉、雪堆、碎石、財寶堆：照顏色長出來；open＝挖開的樣子（中間一個坑）
const SK_MND = { dirt:['#8a5a3a', '#a8733f', '#6b4430'], leaf:['#c9782e', '#e3a03c', '#8f4f25'], sand:['#e2b878', '#f3d6a0', '#c19456'], snow:['#e6f0fa', '#ffffff', '#b9cfe4'], rubble:['#8b93a5', '#b7c0d0', '#626b80'], heap:['#f2c14e', '#fff3a0', '#c98f2c'] };
function skMound(k, open){ const id = 'skm_' + k + (open ? 1 : 0); if (HA_SPC[id]) return HA_SPC[id]; const W = 26, Hh = open ? 6 : 11, R = [];
  for (let y = 0; y < Hh; y++) { let r = ''; for (let x = 0; x < W; x++) { const u = (x - 12.5) / 13, top = open ? (Math.abs(u) < .42 ? 3.4 - Math.abs(u) * 2 : Math.sin(Math.PI * clamp((1 - Math.abs(u)) / .58, 0, 1)) * 5.4) : (1 - u * u) * 11, up = Hh - y;
      const n = (x * 7 + y * 13 + (x * y) % 5) % 11; r += up > top + .5 ? '.' : open && Math.abs(u) < .4 && up <= 3 ? 'k' : n < 2 ? 'c' : n < 5 && y < Hh * .7 ? 'b' : 'a'; } R.push(r); }
  const [a, b, c] = SK_MND[k]; return haSpr(id, R, { a, b, c, k:'#3f2631' }); }
// 每一處長什麼樣子：[底座, 蓋住的那塊, 掀開後蓋子往哪移, 東西放在哪個高度]
const SK_PROP = { box:['boxB', 'boxL', [15, 6], 8], coffin:['cofB', 'cofL', [13, 2], 7], rack:['rackB', 'rackL', [0, 7], 12], altar:['altB', 'altL', [17, 6], 9], shelf:['shB', 'shL', [14, 7], 8], reef:['reefB', 'reefL', [13, 5], 7], rock:['rockB', 'rockL', [15, 0], 6] };

// ---------- 哪件委託在找什麼 ----------　§F4-找
// [委託名字裡的字, 類別, 圖, 叫什麼, 每一處長什麼樣子]；由上往下第一個對到的算
const SK_ITEM = [[/牛/, 'pet', 'cow', '牛', 'bush'], [/羊/, 'pet', 'sheep', '羊', 'bush'], [/綠洲/, 'place', 'oasis', '綠洲', ''],
  [/懷錶/, 'lost', 'watch', '懷錶', 'bush'], [/草帽/, 'lost', 'hat', '草帽', 'rack'], [/鋤頭/, 'lost', 'hoe', '鋤頭', 'dirt'], [/籃子/, 'lost', 'basket', '籃子', 'bush'], [/包裹/, 'lost', 'parcel', '包裹', 'rock'],
  [/哥布林.*項鍊/, 'lost', 'neck', '項鍊', 'heap'], [/項鍊/, 'lost', 'neck', '項鍊', 'leaf'], [/沉船/, 'lost', 'barrel', '沉船的貨物', 'sand'], [/貨物/, 'lost', 'crate', '貨物', 'sand'], [/護符/, 'lost', 'amulet', '護符', 'coffin'], [/行李/, 'lost', 'bag2', '行李', 'rock'],
  [/工具/, 'lost', 'pick', '工具', 'rubble'], [/漁網/, 'lost', 'net', '漁網', 'reef'], [/雪橇/, 'lost', 'sled', '雪橇', 'snow'], [/聖水/, 'lost', 'holy', '聖水', 'box'], [/王冠/, 'lost', 'crown', '王冠', 'heap'], [/聖物/, 'lost', 'grail', '聖物', 'altar'], [/魔導書/, 'lost', 'book', '魔導書', 'shelf'],
  [/採花/, 'gather', 'flower', '花'], [/蜂蜜/, 'gather', 'honey', '蜂蜜', 'stree'], [/野莓/, 'gather', 'berry', '野莓', 'bush'], [/木耳/, 'gather', 'ear', '木耳', 'stumpB'], [/仙人掌果/, 'gather', 'cfruit', '仙人掌果', 'cactus'],
  [/螢光石/, 'gather', 'glow', '螢光石', '', 1], [/寶石/, 'gather', 'gem', '寶石', '', 1], [/核心礦石/, 'gather', 'core', '核心礦石', '', 1], [/珍珠/, 'gather', 'pearl', '珍珠'], [/冰晶/, 'gather', 'ice', '冰晶', '', 1]];
const SK_BASE = ['bush', 'leaf', 'sand', 'rubble', 'sand', 'snow', 'box'], SK_CRIT = [['frog', '青蛙'], ['squirrel', '松鼠'], ['lizard', '壁虎'], ['mouse', '老鼠'], ['hermit', '寄居蟹'], ['rabbit', '雪兔'], ['mouse', '老鼠']];
const SK_KOF = new Map();
function skOf(o){ const n = (o && o.n) || '', z = clamp((o && o.z) || 0, 0, 6), id = n + '|' + z + '|' + ((o && o.ag) || ''); let K = SK_KOF.get(id); if (K) return K;
  if (o && o.ag === 'harvest') K = { g:'gather', k:'rice', nm:'稻子' };
  else { const r = SK_ITEM.find(q => q[0].test(n));
    if (r) K = { g:r[1], k:r[2], nm:r[3], p:r[4] || (r[1] === 'lost' ? SK_BASE[z] : ''), hard:r[5] };
    else if (/採|草藥/.test(n) || (o && o.ag === 'herb')) { const h = /草藥|藥草/.test(n) || (o && o.ag === 'herb'), j = Math.max(0, GATH_N[z].findIndex(q => n.includes(q))); K = { g:'gather', m:h ? 'g0_1' : 'g' + z + '_' + j, nm:h ? '草藥' : GATH_N[z][j], hard:!h && !j && z > 0 }; }   // 礦石、草藥這些用倉庫的圖
    else if (/孩子|遇難者/.test(n)) K = { g:'lost', k:'none', nm:'', p:SK_BASE[z] };   // 很舊的存檔還照找東西演到一半的救援：不畫東西
    else K = { g:'lost', k:'parcel', nm:'東西', p:SK_BASE[z] }; }
  if (SK_KOF.size > 60) SK_KOF.clear(); SK_KOF.set(id, K); return K; }
const skSay = a => { if (BUB.h === H()) { BUB.q = []; BUB.cur = null; } say(Array.isArray(a) ? pickS(a) : a); };   // 前一句還掛著也先換成這句，不然「找到你了」會等牛走出來才冒
const skImg = K => K.m ? gathImg(K.m) : skSpr(K.k);
const skPet = o => !!o && !!o.lv && !!o.lv.sp && o.lv.sp.length > 0 && scnType(o) === 'search' && skOf(o).g === 'pet';   // 要送回大門的（follow.js）
const skBusy = () => !!(SCN && !SCN.off && (SCN.t === 'search' || SCN.t === 'probe') && SCN.rv);   // 正在演翻到的那一下：不打怪、不去撿寶箱、不去帶旅人
// 剛演出「找到了」就到收工時間：當場算找到（main.js），不讓他說「明天繼續」又重找一次
function skDusk(h, o){ if (!skBusy() || !SCN.rv.end || h.act !== 'mission' || !o || !o.lv || o.lv.done) return; if (SCN.t === 'probe') { inqDusk(SCN, o); return; } /* §F4-查 */ const s = SCN, p = skPs(s, o)[s.rv.i]; s.rv = null; skGot(s, h, o, skOf(o), p); }
const skGath = o => !!o && scnType(o) === 'search' && skOf(o).g === 'gather';
const skGathN = () => 3;   // 採集固定採 3 處（原本隨機 1～4 處，常常採一個就做完，方絢 12/24「只要一個？」；試過照週數加到 5 處，森林入口會做太久、他自己放棄）

// ---------- 走到、翻、翻到之後 ----------
const SK_T = 1.4, SK_DUR = { pet:3, lost:2.3, gather:.8, place:2.4, miss:1.1 };
const skOff = K => K.g === 'pet' ? 25 : K.g === 'gather' ? 13 : K.g === 'place' ? 34 : 19;   // 站在旁邊，不踩在上面
const skX = (s, h, o, p) => clamp(p.x + (h.x < p.x ? -1 : 1) * skOff(skOf(o)), s.R[0] + 6, s.R[2] - 6);
const skPs = (s, o) => o && o.lv ? o.lv.sp || [] : s.pts.map((p, i) => ({ x:p[0], d:i < s.found }));   // 每一處；採集藥草、秋收幫忙不打怪，沒有 o.lv，照時間算採到第幾處
const skY = s => SCN_Y1 + 2 + (s.dy || 0);
// 採集：每處都採得到，處數看 skGathN。更新前已經擺好的舊存檔（隨機抽到第幾處）照它原本抽到的處數做完
function skFix(s, o){ const L = o.lv; if (!s.work && skOf(o).g === 'gather' && L.hit >= 0 && L.sp && L.sp.length > L.hit + 1) L.sp.length = L.hit + 1; }
function skTick(s, h, o, now, sdt, run){ const L = o.lv, K = skOf(o); stageLay(s, h, o); qNext1(s, h, o); /* §F1-3 先做最近的那處 */ skFix(s, o); if (wqLead(o)) { s.rv = null; s.rum = 0; return; }   /* §演-7：牽著走了 */ const P = L.sp || [], dt = run && G_MUL > 0 ? Math.min(sdt, .17) : 0;   // 快轉最多照 5 倍演，不會一閃就過；開選單、他在問你話時跟著時鐘停住
  s.pts = P.map(p => [p.x, skY(s)]); s.found = P.filter(p => p.d).length; s.rum = 0; if (L.done) { s.rv = null; return; }
  if (typeof otMealPh === 'function' && otMealPh(h)) return;   // 加班坐下吃晚餐：吃完再翻
  if (K.g === 'pet') { const a = K.k === 'cow' ? '牛' : '羊', i = P.findIndex(q => !q.d);   // 剛到：看腳印；快到對的那一叢：先聽到叫聲
    if (!L.hi && Math.abs(h.y - (s.sy + 4)) < 12) { L.hi = 1; if (!P[0].d) skSay([`${a}往哪邊走了……`, '有腳印！順著找找看']); }
    if (i === L.hit && !L.moo && Math.abs(h.x - P[i].x) < 72 && Math.abs(h.y - (s.sy + 4)) < 12) { L.moo = 1; s.pop2 = { txt:K.k === 'cow' ? '哞～' : '咩～', x:P[i].x, y:skY(s) - 26, t:now }; } }
  if (s.rv) { if (!dt) return; const r = s.rv, a = r.t; if (!P[r.i] || Math.abs(h.x - P[r.i].x) > 48 || Math.abs(h.y - (s.sy + 4)) > 12) { s.rv = null; return; }   // 人已經不在那一處（收工、被叫走）：那一處下次重翻
    r.t += dt; skCue(s, h, K, r, a, now); if (r.t >= r.dur) { s.rv = null; if (r.end) skGot(s, h, o, K, P[r.i]); } return; }
  const p = P.find(q => !q.d); if (!p) { if (L.got || s.work || lvClr(L)) lvEnd(o, true); return; }
  const tg = s.tg; if ((tg && !tg.kt && Math.abs(tg.x - h.x) < scnGap(s) + 18) || Math.abs(h.x - skX(s, h, o, p)) > 4 || Math.abs(h.y - (s.sy + 4)) > 12) { L.rum = 0; return; }   // 有怪靠過來先打；還沒爬到這層不算到
  const b = L.rum || 0; L.rum = b + dt; s.rum = 1; skDig(K, p, h, now, b, L.rum, skY(s)); if (L.rum < SK_T) return; L.rum = 0;
  const i = P.indexOf(p), all = s.work || K.g === 'gather', hit = all || i === L.hit, end = all ? P.every(q => q === p || q.d) : hit;
  s.rv = { i, t:0, hit:hit ? 1 : 0, end:end ? 1 : 0, dur:SK_DUR[hit ? K.g : 'miss'], sd:h.x < p.x ? -1 : 1 }; s.rum = 0;
  if (!end) { p.d = 1; s.found++; }   // 最後那一處演完才算（演到一半關掉遊戲，回來重翻那一處）
  if (!hit) skMiss(s, K, o, i); }
// 採集藥草、秋收幫忙（ag）：採到幾處照舊看時間，多採到一處就演一次跳進籃子
function skWork(s, h, o, now, dt, run){ const K = skOf(o), d = run && G_MUL > 0 ? Math.min(dt * Math.max(1, G_MUL), .17) : 0, P = skPs(s, o), y = skY(s); s.pts.forEach(q => { q[1] = y; }); s.rum = 0;
  if (s.fd0 == null || s.found < s.fd0) s.fd0 = s.found;
  if (s.rv) { if (!d) return; const r = s.rv, a = r.t; r.t += d; skCue(s, h, K, r, a, now); if (r.t >= r.dur) s.rv = null; return; }
  if (s.found > s.fd0) { const i = s.fd0++, p = P[i]; if (Math.abs(h.x - p.x) < 24 && Math.abs(h.y - (s.sy + 4)) < 12) s.rv = { i, t:0, hit:1, end:0, dur:SK_DUR.gather, sd:h.x < p.x ? -1 : 1 }; return; }
  const p = P.find(q => !q.d); if (!p || Math.abs(h.x - skX(s, h, o, p)) > 4 || Math.abs(h.y - (s.sy + 4)) > 12) return; const b = s.rumT || 0; s.rumT = (b + d) % 60; s.rum = 1; skDig(K, p, h, now, b, s.rumT, y); }
function skGot(s, h, o, K, p){ const L = o.lv; if (p) p.d = 1; s.found = L.sp.filter(q => q.d).length; L.got = 1;
  if (K.g === 'gather') skSay(['採夠了！', '這些應該夠了']);
  if (K.g === 'pet' && L.w) { wqPet(s, h, o); say(pickS(['走吧，帶你回家', '乖，跟我回村子'])); return; }   // §演-7：牽到大門才算完成，路上擋路的怪照打
  if (K.g === 'pet') s.mobs.forEach((m, i) => { if (!m.kt && !m.fl) { m.fl = performance.now() + i * 60; m.fd = m.x >= h.x ? 1 : -1; } });   // 牽著牛走回去的路上不打怪：還站著的怪跑開淡掉
  lvEnd(o, true); }
function skMiss(s, K, o, i){ const c = SK_CRIT[s.z] || SK_CRIT[0]; if (K.g === 'place') { skSay(['……又是假的', '走近就不見了……']); return; }
  if (i % 2) { s.rv.m = 'clue'; if (K.g === 'pet') skSay(K.k === 'cow' ? ['牛鈴！牠就在附近', '是牠的鈴鐺，不遠了'] : ['羊毛！牠就在附近', '勾到羊毛了，不遠了']); else skSay(['……是隻舊靴子', '誰的靴子……']); }
  else { s.rv.m = 'crit'; skSay(`……是${c[1]}`); } }
// 翻的時候：葉子、沙土、碎石噴出來
const SK_BITS = { bush:['#6cc04a', '#a6e070', '#3f8a3a'], leaf:['#c9782e', '#e3a03c', '#8f4f25'], sand:['#f3d6a0', '#e2b878'], snow:['#ffffff', '#cfe2f4'], dirt:['#a8733f', '#6b4430'], rubble:['#b7c0d0', '#626b80'], heap:['#fff3a0', '#f2c14e'] };
function skBits(x, y, c, n, now){ if (!ffBits()) return; for (let i = 0; i < n; i++) ffAdd({ x:x + ffR(-10, 10), y:y - ffR(4, 12), vx:ffR(-26, 26), vy:ffR(-58, -18), g:95, s:2, c:c[i % c.length], t0:now, l:ffR(450, 950), fl:y }); }
const skEv = (a, b, t) => a < t && b >= t;
function skDig(K, p, h, now, a, b, y){ if (K.g === 'place') return; const st = K.hard ? .35 : .22; if (Math.floor(a / st) === Math.floor(b / st)) return;
  if (K.hard) { ffSpark(p.x, y - 8, 4, FF_GOLD, now); if (typeof SFX === 'function') SFX('anvil_soft'); return; }
  skBits(p.x, y, SK_BITS[K.p] || (K.g === 'gather' ? SK_BITS.bush : SK_BITS.dirt), 3, now); }
function skCue(s, h, K, r, a, now){ const p = skPs(s, H().mission)[r.i], y = skY(s), b = r.t; if (!p) return; const pop = (txt, x, yy) => { s.pop2 = { txt, x, y:yy, t:now }; };
  if (a === 0 && K.g !== 'place') { if (K.g === 'gather') { if (typeof SFX === 'function') SFX('pick_mat'); } else { skBits(p.x, y, SK_BITS[K.p] || SK_BITS.dirt, 8, now); if (typeof SFX === 'function') SFX('poof'); } }
  if (!r.hit) return;
  if (K.g === 'gather') { if (skEv(a, b, .45)) pop(`+1 ${K.nm}`, h.x, h.y - 24); }
  else if (K.g === 'lost') { if (skEv(a, b, .3) && BUB.h === h) { BUB.q = []; BUB.cur = null; }   // 舉起來的時候頭上不留泡泡，不然東西被擋住
    if (skEv(a, b, 1.75)) skSay(K.k === 'none' ? '找到人了，我們回去' : ['收好，拿回去交差', '好，帶回去']); if (skEv(a, b, .75)) { pop(`找到了！${K.nm}`, h.x, h.y - 50); if (typeof SFX === 'function') SFX('chest_open'); } }
  else if (K.g === 'pet') { if (skEv(a, b, .4)) { pop('找到了！', p.x, y - 36); skSay(['找到你了！', '原來你在這裡']); if (typeof SFX === 'function') SFX('chest_open'); } if (skEv(a, b, 1.9)) pop(K.k === 'cow' ? '哞～' : '咩～', p.x - r.sd * 12, y - 32); }
  else if (skEv(a, b, 1)) { pop(`找到了！${K.nm}`, p.x, y - 40); skSay(['真的在這裡！', '是水！真的有綠洲！']); if (typeof SFX === 'function') SFX('chest_open'); } }
// 他的樣子：翻的時候一蹲一起、臉朝要翻的地方
const skOn = h => SCN && !SCN.off && (SCN.t === 'search' || SCN.t === 'probe') && h === H() && h.act === 'mission' && h.mission && !(h.mission.lv && h.mission.lv.done) ? SCN : null;
function skCrouch(h, now){ const s = skOn(h); if (s && s.t === 'probe') return inqCrouch(s, now); /* §F4-查 */ if (!s || skOf(h.mission).g === 'place') return false; return s.rum ? Math.floor(now / 230) % 3 !== 2 : !!(s.rv && s.rv.t < .25); }
function skFace(h){ const s = skOn(h); if (s && s.t === 'probe') return inqFace(s, h); if (!s || !(s.rum || s.rv)) return null; const P = skPs(s, h.mission), p = s.rv ? P[s.rv.i] : P.find(q => !q.d); return p ? p.x < h.x : null; }

// ---------- 畫 ----------
const SK_COW = { W:'#fbf4e6', w:'#dccfbd', B:'#9a5a3c', b:'#7a4430', P:'#f4b0a4', n:'#a85a58', h:'#e8c98a', k:'#3f2631', r:'#d8443c', y:'#f2c14e', Y:'#fff3a0', o:'#c98f2c', t:'#58433c', T:'#806258' };
const SK_CHEAD = ['.h.....h.', '.hh...hh.', '..WWWWW..', 'bWWWWBBWb', 'bWWWWBBWb', '.WkWWBkW.', '.WkWWWkW.', '.PPPPPPP.', '.PnPPPnP.', '.PPPPPPP.', '..rrrrr..', '...yYy...', '...yoy...'], SK_SHEAD = ['..WWWW..', '.WWWWWW.', 'ttTTTTtt', '.TkTTkT.', '.TkTTkT.', '..TTTT..', '..tnnt..'];
const SK_CBODY = ['.WWWBBBBWWWWWWW.', 'WWWBBBBBBWWWWWWW', 'WWBBBBBBBWWWWBBW', 'WWWBBBBBWWWWBBBB', 'WWWWBBBWWWWWBBBB', 'WWWWWWWWWWWWWBBW', 'WWWWWWWWWWWWWWWW', 'wWWWWWWWWWWWWWWw', '.wwwwPPPwwwwwww.'], SK_SBODY = ['..WWW.WWW.WW..', '.WWWWWWWWWWWW.', 'WWWwWWWWwWWWWW', 'WWWWWWWWWWWWWW', 'WWWwWWWWWwWWWW', 'wWWWWWWWWWWWWw', '.wwwwwwwwwwww.'];
function skLegs(w, xs, hh, f, a, b){ const up = f === 1 ? [0, 2] : f === 3 ? [1, 3] : [], R = Array.from({ length:hh }, () => Array(w).fill('.')); xs.forEach((x, i) => { const n = up.includes(i) ? hh - 1 : hh; for (let y = 0; y < n; y++) for (let q = 0; q < 2; q++) R[y][x + q] = y === n - 1 ? 'b' : i % 2 ? b : a; }); return R.map(r => r.join('')); }
const skBody = (k, f) => k === 'cow' ? haSpr('skcB' + f, [...SK_CBODY, ...skLegs(16, [1, 5, 9, 13], 4, f, 'W', 'w')], SK_COW) : haSpr('sksB' + f, [...SK_SBODY, ...skLegs(14, [1, 4, 8, 11], 3, f, 't', 't')], SK_COW);
const skHead = (k, e) => { const G = k === 'cow' ? SK_CHEAD : SK_SHEAD, a = k === 'cow' ? 5 : 3; return haSpr('sk' + k + 'H' + e, G.map((r, i) => e === 'c' && i === a ? r.replace(/k/g, k === 'cow' ? 'W' : 'T') : e === 'm' && i === (k === 'cow' ? 9 : 6) ? (k === 'cow' ? '.PPnnnPP.' : '..nnnn..') : r), SK_COW); };
const skPut = (im, x, yb, flip) => { if (!im) return; const w = im.naturalWidth && im.naturalWidth > 24 ? 16 : im.width, hh = im.naturalWidth && im.naturalWidth > 24 ? 16 : im.height; x = Math.round(x - w / 2); yb = Math.round(yb - hh); if (flip) { ctx.save(); ctx.translate(x + w, yb); ctx.scale(-1, 1); ctx.drawImage(im, 0, 0, w, hh); ctx.restore(); } else ctx.drawImage(im, x, yb, w, hh); };
// 牛、羊：q＝{ x, y, left, mv, chew, moo, dn（趴低幾格） }
function skAnimal(k, q, now){ const cow = k === 'cow', d = q.left ? -1 : 1, f = q.mv ? Math.floor(now / 150) % 4 : 0, bob = f % 2 ? -1 : 0, y = Math.round(q.y), x = Math.round(q.x), dn = Math.round(q.dn || 0), al = ctx.globalAlpha;
  ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(x, y, cow ? 14 : 11, 3, 0, 0, 7); ctx.fill();
  if (dn) { ctx.save(); ctx.beginPath(); ctx.rect(x - 30, y - 40, 60, 41); ctx.clip(); }
  if (cow) { const w = [0, 1, 2, 1][Math.floor(now / 260) % 4], tx = x - d * 11 - (d < 0 ? 0 : 1), ty = y - 13 + bob + dn, T = [[0, 0], [1, 1], [2, 3], [2 + w, 5], [2 + w, 7]];   // 尾巴一甩一甩
    T.forEach(([a, b]) => pR2(tx - d * a - 2, ty + b - 2, 6, 6, '#3f2631')); T.forEach(([a, b], i) => pR2(tx - d * a, ty + b, 2, 2, i > 3 ? SK_COW.b : SK_COW.w)); }
  skPut(skBody(k, f), x - d * 2, y + 1 + bob + dn, q.left);
  const chew = q.chew && Math.floor(now / 220) % 2 ? 1 : 0; skPut(skHead(k, q.moo ? 'm' : now % 2600 < 140 ? 'c' : 'n'), x + d * (cow ? 10 : 8), y - (cow ? 6 : 3) + bob + dn + chew, q.left);
  if (q.chew) { const gx = x + d * (cow ? 14 : 11), gy = y - (cow ? 12 : 5) + chew + dn; pR2(gx, gy, 4, 1, '#6cc04a'); pR2(gx + d * 2, gy - 1, 1, 1, '#3f8a3a'); pR2(gx + d * 3, gy + 1, 1, 1, '#a6e070'); }
  if (dn) ctx.restore(); ctx.globalAlpha = al; }
function skRope(x0, y0, x1, y1){ const n = Math.max(6, Math.ceil(Math.abs(x1 - x0))); for (const [o, w, c] of [[2, 6, '#3f2631'], [0, 2, '#c98a4a']]) for (let i = 0; i <= n; i++) { const k = i / n; pR2(Math.round(x0 + (x1 - x0) * k) - o, Math.round(y0 + (y1 - y0) * k + Math.sin(Math.PI * k) * 3) - o, w, w, c); } }
function skLab(t, x, y, c){ ctx.font = fz(13) + 'px Cubic11, sans-serif'; const X = x - ctx.measureText(t).width / 2; ctx.lineJoin = 'round'; ctx.lineWidth = fz(4); ctx.strokeStyle = '#3f2631'; ctx.strokeText(t, X, y); ctx.fillStyle = c || '#fff7e0'; ctx.fillText(t, X, y); }
// 一處翻得動的東西；op＝掀開多少（0～1）、sh＝在抖
function skProp(p, x, y, op, sh, now, part){ const j = sh ? Math.round(Math.sin(now / 38)) : 0;
  if (p === 'bush') { const im = haWild('bush'); if (part) { skPut(im, x - 8 - Math.round(op * 6) + j, y); skPut(im, x + 8 + Math.round(op * 6) - j, y, 1); } else skPut(im, x, y - 5); return; }
  if (SK_MND[p]) { if (part) skPut(skMound(p, op >= .5), x + j, y); return; }
  const Q = SK_PROP[p]; if (!Q || !part) return; const e = ffOut2(op), lb = skSpr(Q[0]); if (Q[0] === 'boxB') skPut(skSpr(Q[1]), x + j + Q[2][0] * e, y - lb.height + 6 + Q[2][1] * e); skPut(lb, x, y); if (Q[0] !== 'boxB') skPut(skSpr(Q[1]), x + j + Q[2][0] * e, y - (Q[0] === 'rackB' ? 2 : Q[0] === 'reefB' ? 1 : lb.height - 8) * (1 - e) - (e > .95 ? 0 : 2 * (1 - e))); }
function skOasis(x, y, a, now, wave){ if (a <= 0) return; const al = ctx.globalAlpha; ctx.globalAlpha = al * a; const o = wave ? Math.round(Math.sin(now / 260) * 2) : 0, im = skSpr('palm');
  skPut(im, x - 17 + o, y - 5); skPut(im, x + 18 - o, y - 6, 1); const E = (rx, ry, c) => { ctx.fillStyle = c; for (let i = -ry; i <= ry; i++) { const w = Math.round(rx * Math.sqrt(1 - (i / (ry + .5)) ** 2)); ctx.fillRect(Math.round(x) - w + (wave ? Math.round(Math.sin(now / 200 + i)) : 0), Math.round(y - 5 + i), w * 2, 1); } };
  E(25, 7, '#3f2631'); E(23, 5, '#f3d6a0'); E(19, 3, '#59b8f0'); const g = Math.floor(now / 300) % 3; pR2(Math.round(x) - 10 + g * 3, Math.round(y) - 6, 5, 1, '#bfe8ff'); pR2(Math.round(x) + 4 - g * 2, Math.round(y) - 4, 4, 1, '#ffffff'); ctx.globalAlpha = al; }
// 做委託時淡入、收工和做完時淡出（原本的發光點是一下出現、一下不見）
let SKV = null;
function skScene(now, view){ const h = H(), on = SCN && (SCN.t === 'search' || SCN.t === 'probe') && !SCN.off && scnHas(h) && ZONES[SCN.z].map === view && !(h.mission && QT_WORK[h.mission.qt]) /* §演-9-1 自己畫 */ ? SCN : null;
  if (on && (!SKV || SKV.key !== on.key)) SKV = { key:on.key, a:0, t:now }; if (!SKV) return; if (on) { SKV.s = on.lg ? Object.assign({}, on, on.lg, { rv:null, rum:0 }) : on; SKV.o = h.mission; }
  const dt = Math.min(.1, Math.max(0, (now - SKV.t) / 1000)); SKV.t = now; SKV.a = clamp(SKV.a + (on ? dt : -dt) / .6, 0, 1); if (SKV.a <= 0 && !on) { SKV = null; return; }
  if (ZONES[SKV.s.z].map !== view) return; const al = ctx.globalAlpha; ctx.globalAlpha = al * SKV.a; try { (SKV.s.t === 'probe' ? inqDraw : skDraw)(SKV.s, SKV.o, h, now, !!on); } catch (e) { if (!scnErr++) console.error(e); } ctx.globalAlpha = al; }
function skDraw(s, o, h, now, on){ const L = o.lv, K = skOf(o), y = skY(s), P = skPs(s, o), r = on ? s.rv : null, ci = P.findIndex(p => !p.d), hit = L ? L.hit : -1, al = ctx.globalAlpha;
  const near = p => on && Math.abs(h.x - p.x) < 72 && Math.abs(h.y - (y - 1)) < 14, opOf = (p, i) => r && r.i === i ? ffK(r.t, .3) : p.d ? 1 : 0;
  if (K.g === 'pet' || K.k === 'basket') {   // 腳印（麵包籃是一路掉的麵包屑）：翻過一處，才露出往下一處的
    const from = i => i ? P[i - 1].x : L && L.ax != null ? L.ax : P[0].x - 60; P.forEach((p, i) => { if (i && !P[i - 1].d) return; if (hit >= 0 && i > hit) return; const a = from(i), b = p.x, n = Math.floor((Math.abs(b - a) - 40) / 10); for (let k = 0; k < n; k++) { const x = Math.round(a + Math.sign(b - a) * (22 + k * 10)), yy = y - 5 + (k % 2 ? 0 : 4); if (K.k === 'basket') { if (k % 2) { pR2(x - 1, yy - 1, 4, 4, '#8a5a3a'); pR2(x, yy, 2, 2, '#f3d6a0'); } continue; } ctx.fillStyle = 'rgba(63,38,49,.45)'; ctx.fillRect(x, yy, 2, 3); ctx.fillRect(x + 3, yy, 2, 3); } }); }
  if (K.g === 'gather') { const im = skImg(K);
    P.forEach((p, i) => { if (K.p) skPut(SK_ROWS[K.p] ? skSpr(K.p) : haWild(K.p), p.x, y); if (p.d && !(r && r.i === i)) return; const j = on && s.rum && i === ci ? Math.round(Math.sin(now / 45)) : 0, up = K.p ? 5 : 0, b = r && r.i === i ? 1 : 0;
      if (!K.p) { if (!b || r.t < .12) skPut(im, p.x + 6 + j, y - 3); } if (!b) skPut(im, p.x - (K.p ? 0 : 5) - j, y - up); });
    if (on && !(h.leg && h.leg.mode && h.leg.mode !== 'walk')) { s.bsk = (s.bsk ?? -1) + clamp(skBask(s, h, r, P[ci]) - (s.bsk ?? -1), -.12, .12); const sd = s.bsk, bx = h.x + sd * 13; skPut(skSpr('basket'), bx, y + 1); if (s.found) { const n = Math.min(3, s.found); for (let i = 0; i < n; i++) pR2(Math.round(bx) - 4 + i * 3, y - 13, 3, 2, '#fff3a0'); } } }
  else if (K.g === 'place') P.forEach((p, i) => { const b = r && r.i === i ? r.t : null, real = i === hit; if (p.d || b != null) p.a0 = 1; else if (i !== ci) return;   // 一次只看得到前面那一個，散掉了下一個才浮出來
      p.a0 = clamp((p.a0 || 0) + .03, 0, 1);
      if (real && (p.d || b != null)) { skOasis(p.x, y, p.d ? 1 : ffK(b, 1), now, !p.d && b < 1); return; } if (p.d && b == null) return;
      const D = Math.abs(h.x - p.x); skOasis(p.x, y, b != null ? .35 * (1 - ffK(b, .6)) : p.a0 * .5 - (on && near(p) ? .15 * (1 - D / 72) : 0), now, 1); });
  else P.forEach((p, i) => { const op = opOf(p, i), b = r && r.i === i ? r : null, sh = on && !p.d && i === ci && !b && (s.rum || (K.p === 'bush' && near(p) && Math.floor(now / 700) % 2));
      skProp(K.p, p.x, y, op, sh, now, 0);
      const pet = K.g === 'pet' && i === hit && !(h.dlv && h.dlv.pet) && !(L.done && L.dlvDone), out = pet && L.got; let front = false; const q = pet && { x:p.x + (b || out ? (h.x < p.x ? 1 : -1) * 6 * (out ? 1 : ffK(b.t - 1.3, .5)) : 0), y:y - 2, left:h.x < p.x, chew:b ? b.t < 1.3 : 1, moo:b && b.t > 1.9 && b.t < 2.5, mv:b && b.t > 1.3 && b.t < 1.8, dn:0 };
      if (pet) { if (!b && !out) { p.up = clamp((p.up || 0) + (near(p) && ci === i ? .06 : -.06), 0, 1); q.dn = (1 - p.up) * 11; if (K.k === 'sheep') q.y -= 6 * p.up; } front = out || (b && b.t > 1.3); if (!front) skAnimal(K.k, q, now); }
      skProp(K.p, p.x, y, op, sh, now, 1); if (front) skAnimal(K.k, q, now);
      if (K.k === 'bag2' && i === hit && !b && !p.d && near(p)) { const sx = Math.round(p.x) - 9, t = Math.floor(now / 500) % 2; [[0, 0], [-2, 1], [-4, 3], [-5, 5 + t]].forEach(([a, c]) => pR2(sx + a - 2, y - 7 + c - 2, 6, 6, '#3f2631')); [[0, 0], [-2, 1], [-4, 3], [-5, 5 + t]].forEach(([a, c]) => pR2(sx + a, y - 7 + c, 2, 2, '#c98a4a')); }   // 行李：石頭旁邊露出一截帶子
      if (b && b.m === 'crit') { const im = skSpr(SK_CRIT[s.z][0]), k = b.t / b.dur, dr = -b.sd; ctx.globalAlpha = al * (1 - ffK(k - .75, .25)); skPut(im, p.x + dr * (4 + k * 40), y - Math.abs(Math.sin(k * Math.PI * 3)) * 9, dr < 0); ctx.globalAlpha = al; }
      if (on && !p.d && i === ci && !b && K.g === 'lost' && Math.floor(now / 420) % 3 === 0) { pR2(Math.round(p.x) + 4, y - 14, 2, 6, '#fff3a0'); pR2(Math.round(p.x) + 2, y - 12, 6, 2, '#fff3a0'); } }); }
const skBask = (s, h, r, p) => r ? r.sd : p ? (h.x < p.x ? -1 : 1) : -1;
// 畫在勇者前面的：拿起來舉過頭頂、跳進籃子、線索、冒出來的字
function skFront(now, view){ const h = H(), s = skOn(h) || (SCN && (SCN.t === 'search' || SCN.t === 'probe') && !SCN.off ? SCN : null); if (!s || ZONES[s.z].map !== view) return; const o = h.mission; if (!o || QT_WORK[o.qt]) return; const pb = s.t === 'probe', K = pb ? null : skOf(o), r = pb ? null : s.rv, L = o.lv, p = r && skPs(s, o)[r.i], y = skY(s);
  if (r && p) { const t = r.t;
    if (r.hit && K.g === 'gather') { const k = ffK(t, .45); if (k < 1) skPut(skImg(K), p.x - 5 + (h.x + (s.bsk ?? r.sd) * 13 - p.x + 5) * k, y - Math.sin(Math.PI * k) * 24 - k * 8); }
    else if (r.hit && K.g === 'lost') { const im = skImg(K), k = ffOut2(ffK(t - .3, .45)), q = ffK(t - 1.8, .4); if (t > .3 && q < 1) { const x = p.x + (h.x - p.x) * k, yy = y - 4 - (17 * k) * (1 - q) - Math.sin(Math.PI * Math.min(1, k)) * 6 - q * 6;
        if (k >= 1 && !q && im) for (let i = 0; i < 8; i++) { const a = i * .785 + now / 900, l = 15 + (Math.floor(now / 160 + i) % 2) * 3; pR2(Math.round(h.x + Math.cos(a) * l) - 1, Math.round(yy - 6 + Math.sin(a) * l) - 1, 2, 2, i % 2 ? '#fff3a0' : '#f2c14e'); }
        if (k >= 1 && !q) { flArm(h, 1, 'up'); flArm(h, -1, 'up'); }   // 舉過頭頂：兩隻手都舉；手上拿著武器就只舉另一隻
        skPut(im, x, yy); } }
    else if (r.hit && K.g === 'pet') { const k = (t - 1.9) / 1.1; if (k > 0 && k < 1) { const al = ctx.globalAlpha; ctx.globalAlpha = al * (1 - ffK(k - .6, .4)); haHeart(ctx, p.x + r.sd * 12, y - 32 - k * 7); ctx.globalAlpha = al; } }
    else if (r.m === 'clue') { const im = skSpr(K.g === 'pet' ? (K.k === 'cow' ? 'bell' : 'wool') : 'boot'), k = ffOut2(ffK(t, .3)), q = ffK(t - .8, .3); if (q < 1) { if (K.g === 'pet') skPut(im, p.x + (h.x - p.x) * k, y - 4 - 20 * k + q * 12); else skPut(im, p.x + r.sd * q * -26, y - 4 - 16 * k * (1 - q) - Math.sin(Math.PI * q) * 12); } } }   // 鈴鐺收起來；舊靴子往旁邊丟
  const b = s.pop2; if (b && now - b.t < 1500) { const k = (now - b.t) / 1500, al = ctx.globalAlpha; ctx.globalAlpha = al * (1 - ffK(k - .7, .3)); skLab(b.txt, b.x, b.y - Math.min(1, k * 4) * 6, '#ffe98a'); ctx.globalAlpha = al; } }

// ---------- 牽回村子大門（follow.js 叫）：牛、羊跟在後面，主人在門口等 ----------　§F4-人
const SK_GAP = 31, SK_BYE = 4.4, SK_OWN = { cow:{ seed:'pxfarm1', age:44, _cloth:'#6a8a4a', hat:1 }, sheep:{ seed:'pxfarm7', age:50, _cloth:'#8a6a3a', hat:1 } };
const skBase = d => dlvXY(d)[0] - 26, skOwnX = d => d.ph === 'bye' && !d.cut ? Math.min(skBase(d), d.x - 30) : skBase(d);
function skFol(d, now){ const h = H(), a0 = d.fw != null ? Math.min(1, d.fw / .5) : 1, end = d.ph === 'bye' ? 1 - ffK((d.bw || 0) - (SK_BYE - .9), .9) : 1, a = Math.min(a0, end), al = ctx.globalAlpha, bye = d.ph === 'bye' && !d.cut, y = Math.round(d.y), dd = d.left ? -1 : 1, X = d.x + dd * (d.pet === 'cow' ? 10 : 8);
  if (d.dest === 'vil' && !d.cut) { const W = SK_OWN[d.pet] || SK_OWN.cow, k = 'skown|' + d.pet, p = PXP[k] || (PXP[k] = { seed:W.seed, name:'', sex:'m', age:W.age, _cloth:W._cloth }), ox = Math.round(skOwnX(d)), oy = Math.round(dlvXY(d)[1]), hop = d.ph === 'walk' && layY(h.y) === 0 && Math.abs(h.x - ox) < 130 ? Math.round(Math.abs(Math.sin(now / 130)) * 5) : 0;   // 主人：一開始就站在大門口等，看到了才跳起來
    ctx.globalAlpha = al * Math.min(end, ffK(d.ew || 0, .5)); drawSprite(ctx, p, ox, oy - hop, false, now, { moving:bye && !!d.mv && ox < skBase(d) - .5, left:bye && !!d.mv, noEmo:true, expr:'happy' }); skPut(skSpr('hat'), ox, oy - 10 - hop); if (bye && d.bw < 1.6) emoAt('開心', ox, oy - 23, d.bw * 1000);
    if (bye) { ctx.globalAlpha = al * a; skRope(ox + 5, oy - 7, X, y - 8); } }
  ctx.globalAlpha = al * a; if (d.ph === 'walk' && Math.abs(h.y - d.y) < 6 && Math.abs(h.x - d.x) < 60 && !heroHidden(h)) skRope(h.x + (h.x < d.x ? 5 : -5), h.y - 7, X, y - 8);
  skAnimal(d.pet, { x:d.x, y:y + 1, left:d.left, mv:!!d.mv && !S.paused, moo:bye && d.bw < .6 }, now); ctx.globalAlpha = al; }
