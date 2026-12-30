// §I7-13 §I4　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · hidden.js：v20.56 隱藏事件 15 個（開發者 12/7 選丙：先做一批單次隱藏事件，再寫故事線）
// 規則：每個月村子裡會流傳一則傳聞，由對應的 NPC 走過來跟他說（hidplay.js tell）→ 案件簿・傳聞記下「？？？」和提示
//       聽過至少隔一週、條件對上（時間、地點、天氣、他在做什麼）才開場：對方走過來或他自己發現，頭上冒「！」，你點了才進整頁（hidplay.js、hidroom.js）；沒聽過的不演。一個月最多一件，每件一生一次
'use strict';
const hz = (h, z) => h.act === 'hunt' && h.zone === z;
const atLz = (h, k) => typeof lzAt === 'function' && lzAt(h, k) && (k !== 'stars' || lzLie(h));   // §I2-3c：看星星等躺好了才算
const inTv = (h, ks) => V.inside === 'tavern' && ks.some(k => lzAt2(h, k)) && !lzByed(lzOn(h));   // 12/24：酒館的兩件要等他走進酒館坐下（原本只有站在門口那一下算，幾乎碰不到）
// 墓園那件：今晚在散步或看星星（人在路上也算）；你陪他的話，等到了那裡問的那一題答完
const hidStroll = h => { const z = lzOn(h); return !!z && ['walk', 'stars'].includes(z.k) && !z.done && !z.dm && !lzByed(z) && !(z.with && !z.talk) && heroMap(h) === 'vil' && !famGrief(h); };
const mon = () => S.day % 12, inSea = (...ms) => ms.includes(mon());
const vName = () => { const v = (S.npcs || []).find(n => n.role === 'villager' && n.alive); return v ? v.name : '麵包店的小蜜'; };
const nName = r => { const n = (S.npcs || []).find(x => x.role === r && x.alive); return n ? n.name : ''; };
const nAff = r => { const n = (S.npcs || []).find(x => x.role === r && x.alive); return n ? n.aff : 0; };
const affR = (r, v) => { const n = (S.npcs || []).find(x => x.role === r && x.alive); if (n) affAdd(n.id, v); };
const gold = v => { S.gold += v; finAdd('other', v); };
const gift = (h, sl, why, q) => { try { dropGear(h, Math.min(6, bestSafeZone() + 1), q || 1, why, sl); } catch (e) {} };   // v20.60：隱藏事件送的裝備（藍紫金；q＝2 保底紫）
const chest = (h, t, why) => { try { giveChest(h, t, Math.max(0, Math.min(topZ(), bestSafeZone())), why); } catch (e) {} };
// v22.08（開發者 12/15「改實際的人」）：台詞裡寫死的名字，換成現在真的在那個位子上的人；位子沒人就用稱呼（鐵匠、記者……）
const HID_NM = [['茵祭司', 'priest', '祭司'], ['老葛', 'smith', '鐵匠'], ['小莎', 'tavern', '酒館老闆'], ['阿柯', 'reporter', '記者'], ['鐵牙', 'merc', '傭兵'],
  ['小皮', 'fan', '那個孩子'], ['小琪', 'guild', '公會櫃台'], ['老霍', 'mayor', '村長'], ['阿諾', 'novice', '路過的村民']];
const hidLive = n => n && n.alive && !n.gone;
function hidWho(r, k){ const L = (S.npcs || []).filter(hidLive);
  if (r === 'novice') { const n = L.find(x => x.role === 'villager' && x.name === k) || L.find(x => x.role === 'villager' && /神殿/.test(x.title || '')) || L.find(x => x.role === 'villager'); return n ? n.name : ''; }
  const n = L.find(x => x.role === r); return n ? n.name : ''; }
function hidNm(t, keepH){ if (typeof t !== 'string' || !S || !S.npcs) return t; const hn = keepH && (H() || {}).name, L = (S.npcs || []).filter(hidLive);
  if (hn) t = t.split(hn).join('\u0001');   // 開場描述裡的勇者名字不換（他可能就叫小皮）；他自己講的話、傳聞裡不會出現自己的名字，不用擋
  for (const [k, r, g] of HID_NM) { if (!t.includes(k)) continue; const w = hidWho(r, k); if (w === k) continue;
    if (L.some(x => x.name === k && (r === 'novice' ? x.role !== 'villager' : x.role !== r))) continue;   // 這個名字現在是別人的，不動
    t = t.split(k).join(w || g); }
  return hn ? t.split('\u0001').join(hn) : t; }
const hidShort = nm => String(nm || '').replace(/祭司$/, '').replace(/^[老小阿](?=..?$)/, '');   // 茵祭司→茵、老霍→霍（情書署名用）
let hidWin = null;   // 賭輸贏、猜對猜錯那幾個選項這次成不成（整頁結尾照這個演）
const HID = [
  { id:'grave', n:'墓園的哭聲', who:'priest', hint:'晚上在村子裡散步、看星星的時候', can:h => S.day >= 2,
    clue:['最近半夜，墓園那邊有哭聲……我不敢去看。女神原諒我。', '墓園的花，每天早上都被人整理過。可是沒人承認。'],
    cond:h => hourOf() >= 20 && hourOf() < 21.9 && hidStroll(h),   // 方絢 12/26「在廣場 卻出現墓地鬼魂」：散步在廣場、看星星在池塘邊，都不是墓園 → 輪到這件時他先走去墓園，站定了才開場（hidplay.js hidGv）
    text:h => `（深夜，${h.name}經過墓園，聽到有人在哭。是一個半透明的老冒險者，蹲在一塊沒有名字的墓碑前。「……沒有人記得我叫什麼。」）`,
    opts:['讓他坐下來，聽老冒險者說完', '去神殿把祭司叫來', '轉身就跑'],
    res:[h => { adj('mood', 6); adj('trust', 3); gainKey(2); logLife('在墓園聽一個沒有名字的冒險者說完他的故事'); return '他叫老鮑。三十年前死在森林。……他說我出手的樣子很像他。我們約好了，我會替他記得。'; },
      h => { affR('priest', 8); adj('mood', 3); return `${nName('priest') || '祭司'}替他唸了一段祈禱。他走的時候在笑。……祭司說他其實也看得到，只是一直不敢說。`; },
      h => { adj('mood', -4); adj('stress', 4); return '我沒有跑！我是用很快的速度走回家！……明天我會帶花去。'; }] },
  { id:'slime', n:'會說話的史萊姆', who:'guild', hint:'下雨天在草原打怪的時候', can:h => S.day >= 1,
    clue:['有冒險者說，草原有一隻史萊姆會講話。我說你喝醉了。他說史萊姆也這樣說。', '雨天的草原怪怪的……有人聽到史萊姆在唱歌。'],
    cond:h => hz(h, 0) && ['rain', 'storm'].includes(S.weather),
    text:h => `（雨中的草原，一隻史萊姆舉起……大概是手的部分。「等一下！別打我！我知道附近的寶箱在哪！」${h.name}的${({ warrior:'劍', archer:'弓', mage:'法杖', thief:'匕首' })[h.cls] || '武器'}停在半空中。）`,   // v22.52（法師試跑：法師也寫「劍停在半空中」）：照職業寫武器
    opts:['放過牠，跟牠去找寶箱', '打倒牠，怪物就是怪物', '帶回事務所當吉祥物'],
    res:[h => { chest(h, 2, '會說話的史萊姆帶路'); adj('mood', 5); return '牠真的帶我找到寶箱了！牠說牠叫噗噗。……走之前牠跟我揮手。我也跟牠揮手。'; },
      h => { gainExp(expNeed(h.lv) * .15); adj('mood', -3); return '……打倒了。經驗很多。可是牠最後說「好吧」。我一直在想那句「好吧」。'; },
      h => { S.mascot = '噗噗'; adj('mood', 10); adj('stress', -6); remember('mascot'); return '牠叫噗噗！牠住在事務所的水桶裡！……老闆，牠吃掉了你的筆，對不起。'; }] },
  { id:'oldsword', n:'鐵匠的舊劍', who:'smith', hint:'跟鐵匠熟一點，他去鬥技場自主練習時', can:h => nAff('smith') >= 30,
    clue:['我店裡最裡面那把劍，不賣。……問什麼問，回去練劍。', '老葛以前好像不只是鐵匠……你看他握鎚子的手。'],
    cond:h => atLz(h, 'train'),   // v22.08：交情門檻跟傳聞一樣（can 的 30），原本 35，中間聽得到傳聞卻怎麼樣都不會演
    text:h => `（${nName('smith') || '老葛'}站在鬥技場邊看了很久，最後走過來，手上拿著一把用布包著的劍。「你出手的角度，跟我年輕的時候一模一樣。……一樣爛。」）`,
    opts:['問他這把劍的故事', '請他教一招', '說「我不需要舊東西」'],
    res:[h => { affR('smith', 10); adj('trust', 4); try { dropGear(h, Math.min(6, bestSafeZone() + 1), 1, '老葛的舊劍', 'w'); } catch (e) {} logLife('收下鐵匠年輕時的劍'); return '老葛以前是勇者。這把劍陪他打到魔王城門口。……然後他膝蓋壞了。他說，這把劍還想往前走。' + ({ archer:'我用弓，他就敲了一整晚，把劍改成了一把弓。', mage:'我用法杖，他就敲了一整晚，把劍改成了一把法杖。', thief:'我用匕首，他就敲了一整晚，把劍改成了一把匕首。' }[h.cls] || ''); },
      h => { gainExp(expNeed(h.lv) * .25); affR('smith', 5); return '他教了我一招。叫「先活下來」。……我以為是劍招，結果是人生建議。不過真的有用。'; },
      h => { affR('smith', -10); adj('mood', -3); return '他沒說什麼，把劍包回去了。……我是不是說錯話了。'; }] },
  { id:'gamble', n:'盤子不會動的人', who:'tavern', hint:'晚上去酒館坐坐的時候', can:h => S.day >= 3 && !!(S.tav && S.tav.tut && S.tav.tut.dish),   // 方絢 12/24：賭骰子改成盤子黏在一起作弊；端盤子賽跑教過才會遇到。少年版盤子換成點心盤（youth.js）
    clue:['最近有個戴帽子的客人，頂二十個盤子都不會晃。大家都輸給他。……我只負責端菜。', '那個帽子客人每次都贏。我洗過他的盤子，怎麼洗都洗不開。'],
    cond:h => inTv(h, ['drink', 'tchat']) && hourOf() >= 19,
    text:h => `（酒館角落，戴帽子的男人頂著二十個盤子走來走去，盤子一點都不晃。他對${h.name}招招手。）`,
    opts:['跟他比一場', '不理他', '把他的盤子倒過來'],
    res:[h => { const w = hidWin = chance(.15); adj('mood', w ? 8 : -2); return w ? '他自己跌倒了！整疊盤子黏成一根，滾到門口去了！……原來是黏的！' : '我跑得好喘，他還有空喝湯。……他的盤子，真的一個都沒晃。'; },
      h => { adj('mood', 1); return '我吃完就走了。後面又有人輸了在嘆氣。……我回頭看了一眼，他的盤子還是沒動。'; },
      h => { affR('tavern', 10); addFame(8); logLife('在酒館把帽子男人的盤子倒過來，一個都沒掉'); return '二十個盤子倒掛著，一個都沒掉！他抓著帽子跑了。小莎請大家吃飯。……我吃了兩碗。'; }] },
  { id:'fishking', n:'池塘的金魚王', who:'v', hint:'夏天在池塘邊釣魚的時候', can:h => S.day >= 2,
    clue:['池塘裡有一條金色的大魚，比我的手臂還長！……我是說，比我想像中的手臂還長。', '我釣了三年，只看過那條金魚王的尾巴一次。'],
    cond:h => atLz(h, 'fish') && inSea(5, 6, 7),
    text:h => `（釣竿突然彎成一個圓。${h.name}拉了快一個小時，一條金光閃閃的大魚躺在草地上，瞪著他。魚好像在說：「你敢。」）`,
    opts:['放回池塘', '賣給商人', '拿去酒館請大家吃'],
    res:[h => { adj('mood', 8); adj('stress', -8); remember('fishking'); return '我把牠放回去了。牠游走之前，回頭看了我一眼。……我覺得我們現在是朋友。'; },
      h => { gold(Math.round(150 + rkx() * 100)); return '商人給了很多錢！……可是走回來的路上，池塘好像很安靜。'; },
      h => { affR('tavern', 6); S.npcs.filter(n => n.role === 'villager' && n.alive).forEach(n => affAdd(n.id, 4)); adj('mood', 6); return '全村都來吃了！小莎說魚很好吃，就是一直有人在哭。……是剛剛那個釣了三年的人。'; }] },
  { id:'witch', n:'森林小屋的老婆婆', who:'merc', hint:'在森林打怪的時候', can:h => zoneOpen ? zoneOpen(1) : true,
    clue:['森林深處有間小屋。我進去過一次，喝了一碗湯，醒來已經是第二天。湯很好喝。', '那個森林的婆婆……別跟她比猜謎。我輸了一把刀。'],
    cond:h => hz(h, 1) && hourOf() >= 15,
    text:h => `（森林裡飄來燉湯的香味。一間歪歪的小屋，門口坐著一個老婆婆：「迷路的孩子，猜對我的謎語，我就送你一瓶藥。猜錯——留下來幫我劈柴。」）`,
    opts:['猜謎語', '先幫她劈柴', '說自己在趕路'],
    res:[h => { const ok = hidWin = chance(.5 + hx(h, 'O') * .3); if (ok) { h.health = Math.min(100, h.health + 30); adj('mood', 6); } else { adj('stress', 6); h.sta = Math.max(0, h.sta - 20); } return ok ? '謎底是「影子」！她送我一瓶藥，喝了以後全身都很輕。……她說我是第三個猜對的人，前兩個都是她自己。' : '我猜錯了，劈了一下午的柴。……她的湯真的很好喝。'; },
      h => { h.sta = Math.max(0, h.sta - 15); adj('trust', 2); gift(h, 'acc', '森林婆婆的護身符'); return '我劈完柴，她把脖子上的護身符掛到我身上。她說：「不猜謎就幫忙的孩子，比猜對的更少。」……護身符有湯的味道。'; },
      h => { return '她說「年輕人總是在趕路」，然後繼續攪她的湯。……走遠了我才想到，我其實沒在趕。'; }] },
  { id:'mirage', n:'荒地的海市蜃樓', who:'reporter', hint:'晴天在荒地打怪的時候', can:h => zoneOpen ? zoneOpen(2) : true,
    clue:['有人說荒地出現了一座城。我想要獨家。……可是我怕熱。', '荒地的商人說，晴天中午會看到一座不存在的城。聽起來像頭條。'],
    cond:h => hz(h, 2) && S.weather === 'clear' && hourOf() >= 11 && hourOf() <= 15,
    text:h => `（荒地的熱氣裡，浮出一座白色的城。城門開著，裡面有噴泉的聲音。${h.name}揉了揉眼睛，城還在。）`,
    opts:['走進去看看', '畫下來給記者', '喝口水，繼續打怪'],
    res:[h => { const ok = hidWin = chance(.55); if (ok) { gift(h, 'body', '幻之城的鎧甲'); } else { h.health = Math.max(5, h.health - 20); adj('mood', -5); } return ok ? '城是真的！只是很舊很舊了。噴泉旁邊立著一副鎧甲，我一碰，它就自己穿到我身上。……我出來以後回頭看，城不見了。鎧甲還在。' : '我走了一個小時，城一直在前面。最後我中暑了。……城好像在笑我。'; },
      h => { affR('reporter', 10); addFame(12); return '阿柯把我的畫登在頭版！標題是「勇者目擊幻之城」。……畫得很醜，可是大家都在討論。'; },
      h => { adj('mood', 1); return '大概是太熱了吧。……可是我剛剛真的聽到噴泉的聲音。'; }] },
  { id:'base', n:'小皮的秘密基地', who:'fan', hint:'在廣場陪小孩玩的時候', can:h => nAff('fan') >= 15,
    clue:['我有一個秘密基地！只告訴勇者！……我剛剛是不是說出來了？', '小皮最近每天傍晚都不見，回來的時候身上都是泥巴。'],
    cond:h => atLz(h, 'kids'),
    text:h => `（${nName('fan') || '小皮'}拉著${h.name}的袖子，鑽過菜園後面的籬笆。一個用木板搭的小屋，牆上貼滿了${h.name}的通緝……不對，是海報。角落有一張發黃的地圖。）`,
    opts:['一起照著地圖去探險', '答應幫他保密', '跟大人說這裡很危險'],
    res:[h => { gainKey(2); affR('fan', 8); adj('mood', 8); return '地圖指到一棵老樹下面！我們挖到兩把生鏽的鑰匙。小皮說這是他人生最棒的一天。……我也是。'; },
      h => { affR('fan', 12); adj('trust', 2); return '我們打勾勾了。他說如果我說出去，他就要把我的海報撕掉。……這個威脅很有效。'; },
      h => { affR('fan', -10); affR('mayor', 5); return '村長把籬笆補起來了。小皮三天沒跟我說話。……我做的是對的吧？'; }] },
  { id:'letter', n:'村長的舊情書', who:'mayor', hint:'春天在廣場散步的時候', can:h => S.day >= 4 && !!nName('priest'),   /* v22.08：信是寫給祭司的，祭司不在了就沒有這件事 */
    clue:['我年輕的時候寫過一封信。沒寄出去。……我在說什麼，聽老人家胡說。', '村長最近一直在廣場找東西，問他他就說在找年輕。'],
    cond:h => atLz(h, 'walk') && inSea(2, 3, 4),
    text:h => `（噴水池旁的石縫裡，夾著一封很舊的信。信封上寫著：「給${hidShort(nName('priest'))}。——${hidShort(nName('mayor') || '老霍')}」。信紙已經黃了，字還看得很清楚。）`,
    opts:['還給村長', '偷偷交給茵祭司', '交給記者'],
    res:[h => { affR('mayor', 12); return '村長拿到信，看了很久。他說：「四十年了，我還是寫得很爛。」……然後他把信收進口袋，說要重寫一封。'; },
      h => { affR('mayor', 8); affR('priest', 8); adj('mood', 6); logLife('把村長四十年前的情書交給了祭司'); return '祭司看完信，笑了：「我等這封信等了四十年，他還是寫錯我的名字。」……隔天村長的頭髮梳得特別整齊。'; },
      h => { addFame(10); affR('mayor', -15); affR('reporter', 6); return '週報賣光了。村長一整個禮拜都戴著帽子。……我好像做了很過分的事。'; }] },
  { id:'ghostjob', n:'公會的幽靈委託', who:'guild', hint:'傍晚去公會交流的時候', can:h => S.day >= 3,
    clue:['公會的委託板最底下，有一張三十年前的委託單。每次撕掉，隔天又貼回去。……我今天要早點回家了。', '那張舊委託單，寫的是「請幫我找到我的狗，牠叫小黑」。'],
    cond:h => atLz(h, 'guild') && hourOf() >= 16,
    text:h => `（委託板最底下，一張發黃的紙：「請幫我找到我的狗，牠叫小黑。報酬：我所有的東西。」日期是三十年前。紙的背面，寫著村外的一個地址。）`,
    opts:['照地址去看看', '把委託單收好', '撕掉'],
    res:[h => { S.dog = '小黑'; adj('mood', 10); adj('stress', -5); remember('dog'); logLife('接下三十年前的委託，帶回了一隻叫小黑的狗'); return '那個地址是一間空屋。門口坐著一隻黑狗，牠一看到我就站起來，好像等很久了。……牠是小黑的孫子。牠現在住事務所。'; },
      h => { adj('trust', 2); return '我把它收在抽屜裡了。……總覺得撕掉不太好。'; },
      h => { adj('mood', -5); adj('stress', 5); return '我撕掉了。隔天早上它又貼回去了。……旁邊多了一張：「拜託」。'; }] },
  { id:'bell', n:'不響的鐘', who:'priest', hint:'冬天去神殿祈禱的時候', can:h => S.day >= 5,
    clue:['神殿的鐘這個冬天都不響了。女神大概也在冬眠。', '鐘樓上面好像有東西在動。阿諾說是鬼。我說是阿諾。'],
    cond:h => atLz(h, 'pray') && inSea(11, 0, 1),
    text:h => `（神殿的鐘樓上，鐘繩被一團東西卡住了。${h.name}爬上去一看：一窩剛孵出來的小鳥，正張著嘴對他叫。）`,
    opts:['把鳥窩移到旁邊，讓鐘響', '讓鳥住到春天', '找阿諾來處理'],
    res:[h => { addFame(6); affR('priest', 4); return '鐘響了！全村都聽到了。……鳥媽媽啄了我十七下。我數了。'; },
      h => { affR('priest', 10); adj('mood', 8); logLife('讓一窩小鳥在神殿的鐘樓住到春天'); return '祭司說，今年冬天的鐘聲，換成小鳥的聲音也很好。……春天的時候，牠們繞著鐘樓飛了三圈才走。'; },
      h => { adj('mood', 2); return '阿諾爬上去，然後下不來了。……最後是我把他和鳥一起抱下來的。'; }] },
  { id:'star', n:'流星之夜', who:'v', hint:'秋天晴朗的晚上看星星的時候', can:h => S.day >= 6,
    clue:['吟遊詩人說，秋天有一晚流星會掉到池塘邊。撿到碎片的人，願望會實現。……他也說過他是王子。', '我阿嬤說，流星碎片是天上掉下來的勇氣。'],
    cond:h => atLz(h, 'stars') && inSea(8, 9, 10) && S.weather === 'clear',
    text:h => `（滿天的星星裡，有一顆越來越亮，越來越近——咚。池塘邊的草地上，一塊發著藍光的石頭還在冒煙。）`,
    opts:['對著它許願', '撿起來收好', '送給最重要的人'],
    res:[h => { adj('mood', 12); adj('trust', 5); return '我許了願。……不能說，說了就不靈了。不過跟你有關。'; },
      h => { try { gift(h, 'w', '流星的星鐵', 2); } catch (e) { gold(200); } return '石頭摸起來暖暖的。老葛說這是星鐵，敲了三天三夜，打成了一把武器。……有時候晚上會發光，像在呼吸。'; },
      h => { if (h.partner) affAdd(h.partner, 15); else adj('trust', 8); adj('mood', 8); return h.partner ? '我把它送出去了。對方說這是收過最好的禮物。……我說這是天上掉下來的，不用錢。說完我就後悔了。' : '我把它放在你桌上了。……不要問為什麼。你就是最重要的。工作上的。'; }] },
  { id:'debt', n:'傭兵的債', who:'merc', hint:'跟傭兵有點交情，晚上去酒館的時候', can:h => nAff('merc') >= 25,
    clue:['……沒事。別問。（鐵牙今天特別安靜）', '最近有幾個生面孔在找鐵牙。看起來不像來雇他的。'],
    cond:h => inTv(h, ['drink', 'arm']),   // v22.08：交情門檻跟傳聞一樣（can 的 25），原本 30
    text:h => `（酒館門被踢開，三個大漢圍住${nName('merc') || '鐵牙'}：「欠的錢，今天還。」${nName('merc') || '鐵牙'}沒動，只是看了${h.name}一眼。）`,
    opts:['替他還錢', '一起把人打出去', '假裝沒看到'],
    res:[h => { const c = Math.round(200 + rkx() * 150); gold(-c); affR('merc', 20); logLife('替傭兵還了一筆債'); return `我付了 ${c} 金。鐵牙說他會還。……然後他說：「以後你出任務，我不收錢。」這比錢還貴。`; },
      h => { const w = hidWin = chance(.6 + hx(h, 'X') * .2); if (w) { affR('merc', 12); addFame(5); } else { h.health = Math.max(5, h.health - 15); affR('merc', 6); } return w ? '打出去了！鐵牙說我出拳太慢。……可是他在笑。' : '我們兩個都被打得很慘。鐵牙說：「下次你別插手。」然後他請我喝了一杯。'; },
      h => { affR('merc', -12); adj('mood', -5); return '鐵牙自己解決了。……隔天他經過我旁邊，沒看我。'; }] },
  { id:'snowman', n:'雪人勇者', who:'fan', hint:'下雪天在廣場陪小孩玩、散步的時候', can:h => S.day >= 1,
    clue:['等下雪，我要堆一個全世界最帥的雪人！……是勇者的樣子！', '小孩們在練習堆雪人，說要堆一個「會打怪的」。'],
    cond:h => (atLz(h, 'kids') || atLz(h, 'walk')) && S.weather === 'snow',
    text:h => `（廣場中間站著一個跟人一樣高的雪人，拿著樹枝當劍，頭上戴著水桶。旁邊插著一塊牌子：「${h.name}」。小孩們一起轉頭看著本人。）`,
    opts:['擺出一樣的姿勢站在雪人旁邊', '幫他們再堆一個經紀人', '說「我沒那麼胖」'],
    res:[h => { addFame(5); affR('fan', 6); adj('mood', 8); try { if (typeof albumAdd === 'function') albumAdd('雪人勇者'); } catch (e) {} return '阿柯拍下來登在週報上了。標題：「兩個勇者，哪個比較帥？」……投票結果是雪人贏。'; },
      h => { adj('trust', 6); adj('mood', 6); return '我們堆了一個你。站在雪人勇者旁邊，手上拿著帳本。……小孩說很像。我說對，尤其是表情。'; },
      h => { affR('fan', -4); adj('mood', 3); return '小孩們把雪人的肚子挖掉一塊。……現在它比較像我了。我也不知道該不該高興。'; }] },
  { id:'song', n:'礦坑深處的歌聲', who:'smith', hint:'在礦坑打怪的時候', can:h => zoneOpen ? zoneOpen(3) : false,
    clue:['礦坑裡有人在唱歌。礦工說是石頭在唱。……石頭不會唱歌。應該不會。', '我爺爺說，礦坑最深處住著唱歌的石頭人。他也說過我是撿來的。'],
    cond:h => hz(h, 3),
    text:h => `（礦坑深處傳來低低的歌聲。${h.name}循著聲音走，看到一個石頭做的小人，坐在礦車上，對著一顆發光的寶石唱歌。它看到人，歌聲停了。）`,
    opts:['坐下來聽它唱完', '問它寶石能不能給我', '悄悄離開'],
    res:[h => { adj('mood', 10); adj('stress', -10); gainKey(1); return '它唱的是一首很老的歌，說一個礦工跟一顆石頭當朋友。唱完它送我一把鑰匙。……它說歌是那個礦工教的。'; },
      h => { const ok = hidWin = chance(.5); if (ok) { gift(h, 'acc', '會唱歌的寶石'); } else { h.health = Math.max(5, h.health - 15); } return ok ? '它想了很久，把寶石給我了。它說：「反正我唱給它聽，它也沒回過。」……我把它做成墜子戴著。偶爾會聽到很小聲的歌。' : '它不肯，還叫來了它的朋友。很多很多朋友。……我跑得很快。'; },
      h => { return '我走的時候，歌聲又開始了。……我在礦坑口站了一下，才離開。'; }] },
];
// ---------- 傳聞：每個月挑一則，說的人走過來講 ----------
function hidS(){ S.hid = S.hid || {}; return S.hid; }
// v22.08：講這則傳聞的人還在村子裡嗎（不在了就沒人講，不要挑它）
function hidTeller(E){ return (S.npcs || []).some(n => n.alive && !n.gone && (E.who === 'v' ? n.role === 'villager' : n.role === E.who)); }
const hidCan = (E, h) => { try { return E.can(h); } catch (e) { return false; } };
function hidMonth(){ const D = hidS(), h = H(); if (S.hidRM === S.day) return; S.hidRM = S.day;
  const cur = S.hidR && HID.find(x => x.id === S.hidR);
  if (cur && !(D[cur.id] && D[cur.id].done) && hidTeller(cur) && hidCan(cur, h) && chance(.6)) return;   // 上一則還沒解，多半還在傳（v22.08：講的人不在了、條件不成立了就換一則）
  const ok = HID.filter(E => !(D[E.id] && (D[E.id].k || D[E.id].done)) && hidTeller(E) && hidCan(E, h));   // 演過的不再當傳聞
  S.hidR = ok.length ? pick(ok).id : null; }
// NPC 頭上平常的話：這則傳聞已經有人當面跟他說過，講的人之後閒聊才會再提（npctalk.js 呼叫）；第一次一定是走過來說（hidplay.js）
function hidClue(n){ if (!S.hidR) return null; const E = HID.find(x => x.id === S.hidR), d = E && hidS()[E.id]; if (!d || d.k == null) return null;
  const ok = E.who === 'v' ? n.role === 'villager' : n.role === E.who; return ok && chance(.35) ? hidNm(pick(E.clue)) : null; }
// ---------- 半小時看一次輪不輪得到：說傳聞、或開場（怎麼演在 hidplay.js） ----------
let hidLastHr = -1;
function hidTick(){ if (offline || !S || S.q || (typeof DR !== 'undefined' && DR) || S.paused || V.exiting /* 還在村子裡往外走：等走到了再演，不然人在村子卻說在野外 */) return; const hr = Math.floor(hourOf() * 2); if (hr === hidLastHr) return; hidLastHr = hr;
  hidMonth(); if (typeof t1Safe === 'function' && t1Safe()) return;   /* v23.06（第一階段檢查 C，方絢選「擋隱藏事件和隨機泡泡」）：新手前兩個月（兩條路線）不出隱藏事件，也沒有人走過來說傳聞 */ const h = H(); if (!h || ['dead', 'retired', 'left', 'dying', 'bed'].includes(h.act)) return;
  if (typeof hidRoll === 'function') hidRoll(); }
// v20.61：案件簿原本第 48 個月才開，傳聞第 1 個月就有 → 第一次聽到傳聞（或遇到隱藏事件）就開
function hidOpenBook(){ if (S.hidOpen) return; S.hidOpen = 1; }   // v22.65（開發者 12/17「一次只開一個東西」）：新功能卡改由 ui.js featTick 排隊跳（一張一樣、帶你按進去）
function hidAnswer(i, d){ const E = HID.find(x => x.id === d.id); if (!E) return; const h = H(), D = hidS(); if (i < 0) i = E.opts.length - 1;
  let line = ''; try { line = hidNm(E.res[i](h)); } catch (e) { console.error(e); }
  D[E.id] = Object.assign(D[E.id] || {}, { done:S.day, pick:i }); if (S.hidR === E.id) S.hidR = null; S.hidM = S.day; /* 晚點再談、跨月才答：這個月也算演過 */ hidOpenBook();
  ev('good', '隱藏事件', `「${E.n}」：你選了「${hidNm(E.opts[i])}」`); logLife(`隱藏事件：${E.n}`); hidLastLine = line && typeof heroSay === 'function' ? heroSay(line) : line; if (line) { if (typeof hidPageOn === 'function' && hidPageOn()) addMsg('hero', hidLastLine || line); /* 整頁下面已經寫了這句：只留紀錄，回到村子頭上不再講一次 */ else say(line); } }
let hidLastLine = '';   // 選完寫在整頁下面的那句（js/hidplay.js）
// ---------- 提一句（12/7 開發者「隱藏事件能不能靠技巧」→ 推薦案）：聽過傳聞，收工前可以建議他今晚做什麼；信任夠才照做 ----------
const HID_TIP = { grave:['stars', '晚上去散步、看看星星吧'], oldsword:['train', '去鬥技場練一下吧'], gamble:['drink', '晚上去酒館坐坐吧'], fishking:['fish', '去池塘釣個魚吧'],
  base:['kids', '去廣場陪小孩玩吧'], letter:['walk', '去廣場散散步吧'], ghostjob:['guild', '傍晚去公會晃晃吧'], bell:['pray', '去神殿走走吧'], star:['stars', '今晚去看星星吧'],
  debt:['drink', '晚上去酒館坐坐吧'], snowman:['kids', '去廣場陪小孩玩吧'] };
const HID_YES = ['……好啊。反正我也睡不著。', '你怎麼知道我剛好想去？', '好。……你今天怪怪的，但好。', '行。不過我不保證會發生什麼。'];
const HID_NO = { stars:'星星又不會跑。我要照我的來。', train:'下班了還練？你是魔鬼嗎。', drink:'今天不想喝。……我知道，我也很意外。', fish:'魚今天放假。我也放假。',
  kids:'小孩很吵。今天不行。', walk:'散步？我腿已經走了一整天了。', guild:'公會那群人……下次吧。', pray:'神明今天應該也想休息。' };
// v22.08：有季節、天氣、交情條件的，條件不對就不讓提（原本只有看星星會看天氣），按鈕位置寫要等什麼
const HID_WAIT = { gamble:() => !(S.tav && S.tav.tut && S.tav.tut.dish) ? '酒館還沒開始比端盤子' : '', star:() => !inSea(8, 9, 10) ? '要等秋天才有流星，秋天再提' : !clearSky() ? '這種天氣看不到星星，放晴再提' : '',
  snowman:() => S.weather !== 'snow' ? '要下雪才會有雪人，下雪那天再提' : '', fishking:() => !inSea(5, 6, 7) ? '金魚王夏天才出來，夏天再提' : '',
  letter:() => !inSea(2, 3, 4) ? '要等春天，春天再提' : '', bell:() => !inSea(11, 0, 1) ? '要等冬天，冬天再提' : '',
  oldsword:() => nAff('smith') < 30 ? '跟鐵匠再熟一點再提' : '', debt:() => nAff('merc') < 25 ? '跟傭兵再熟一點再提' : '' };
const hidWait = id => { try { const d = hidS()[id] || {}; if (S.hidM === S.day) return '這個月已經遇過一件了，下個月再提'; if (S.hidNo === dk()) return '他剛剛才錯過，下週再提'; if (d.kw != null && d.kw >= dk()) return '剛聽說，下週再提'; return HID_WAIT[id] ? HID_WAIT[id]() : ''; } catch (e) { return ''; } };
function hidTipOk(id){ const T = HID_TIP[id], D = hidS(), d = D[id]; return !!(T && d && d.k && !d.done && S.hidTip !== dk() && !S.lz && !hidWait(id)); }
function hidTip(id){ const T = HID_TIP[id], h = H(); if (!hidTipOk(id)) return; S.hidTip = dk();
  if (lzCost(h, { k:T[0] }) > (h.wallet || 0)) say('我也想……可是錢包空空的。等我有錢再說。');   // v21.88：去不了就先講，不要答應了又反悔
  else if (heeds()) { h.lzWant = { day:dk(), k:T[0] }; say(pick(HID_YES)); } else { say(HID_NO[T[0]] || '今天不想。'); adj('trust', -1); }
  renderAll(); }
// ---------- 案件簿・傳聞（v21.02 自己一個分頁）：村子裡的傳聞 ----------
// v21.02（一頁放完甲）：傳聞自己一個分頁、一頁 4 則（每則都有「提一句」按鈕時 5 則會超出）；有沒看過的新傳聞或剛解開的，分頁上出現「新」
function hidSig(){ const D = hidS(); return HID.reduce((t, E) => t + (D[E.id] && D[E.id].k ? 1 : 0) + (D[E.id] && D[E.id].done ? 1 : 0), 0); }
function hidNew(){ return !!S && hidSig() > (S.hidSeen || 0); }
function hidView(){ const D = hidS(), L = HID.filter(E => D[E.id] && (D[E.id].k || D[E.id].done)); const n = HID.filter(E => D[E.id] && D[E.id].done).length;
  S.hidSeen = hidSig(); const [LP, bar] = typeof pager === 'function' ? pager('hid', L, 4) : [L, ''];
  return `<div class="pb ns hidb"><div class="hidh"><b>村子裡的傳聞</b></div>${L.length ? LP.map(E => { const d = D[E.id];
    return `<div class="hidr${d.done ? ' ok' : ''}"><b>${d.done ? esc(E.n) : '？？？'}</b><small>${d.done ? `你選了「${esc(hidNm(E.opts[d.pick]))}」` : `${esc(d.by || '有人')}說的；條件：${esc(E.hint)}`}</small>${!d.done && HID_TIP[E.id] ? (hidTipOk(E.id) ? `<button class="pb hidtip" onclick="hidTip('${E.id}')">今晚提一句：「${HID_TIP[E.id][1]}」</button>` : `<small class="hidtn">${S.hidTip === dk() ? '今天已經提過了' : hidWait(E.id) || '他今晚已經有安排了，明天收工前再提'}</small>`) : ''}</div>`; }).join('') : '<div class="hidr"><small>還沒聽到什麼傳聞。多在村子裡走走，聽大家說話</small></div>'}${bar}</div>`; }

QH.hid = hidAnswer;
