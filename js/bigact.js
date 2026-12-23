// §K3-1-1 大事裡的動作（方絢 12/24：「用文字（動作）的部分，怎麼不直接在動畫裡呈現？」）
// 台詞裡（）寫的動作不顯示成字，由他在事務所裡做出來：baSeg 把一句拆成「動作、說話、動作」，BA_RULE 把動作的字對到 BA 裡的動作，bigroom.js 照 baPose 畫
// 新動作加在 BA；新台詞的（）沒有對到時不會顯示字，他做一個小停頓（tools/bigact_check.js 會列出沒對到的）
'use strict';
(() => {
const OL = '#3f2631', S6 = (q, a, b) => Math.max(0, Math.min(1, (q - a) / (b - a))), hopOf = (q, ms, h) => q < 0 || q > ms ? 0 : Math.round(Math.sin(q / ms * Math.PI) * h), tick = (q, ms) => Math.floor(q / ms) % 2;
// 位置（畫面 98 格寬）：門口、地毯上（平常站的）、你面前、窗邊、佈告欄前
const AT = { door:17, mid:38, near:49, win:61, mir:31 };
// 每個動作：ms 多久、f(q, p) 這一刻的姿勢；end 做完以後留下的（坐著、站到哪裡、手上拿的）
// 姿勢：x 位置 0～1 走過去（from→to）、hop 跳、lean 身體前傾、sq 蹲低、arm／armB 手 [形狀, 往外, 往上]、left 臉朝左、back 背對、emo 頭上泡泡、fx 小效果、prop 手上的東西
const BA = {
  // --- 走路、站、坐 ---
  toDoor:{ ms:900, to:'door', f:() => ({ walk:1, left:1 }) }, back:{ ms:800, to:'mid', f:() => ({ walk:1 }) }, near:{ ms:500, to:'near', f:() => ({ walk:1 }) }, toWin:{ ms:1000, to:'win', f:() => ({ walk:1 }) },
  leave:{ ms:1000, to:'door', f:q => ({ walk:1, left:1, open:1, gone:q > 850 }), end:{ gone:1 } },
  turn:{ ms:600, f:q => ({ left:q < 220, hop:hopOf(q - 220, 200, 2) }), end:{ left:0 } },
  sit:{ ms:600, f:q => ({ sq:q > 260 ? 3 : 1 }), end:{ sit:1 } }, sitHard:{ ms:600, f:q => ({ hop:hopOf(q, 260, 4), sq:q > 260 ? 3 : 0, fx:q > 260 && q < 520 ? 'dust' : '' }), end:{ sit:1 } },
  stand:{ ms:500, f:q => ({ hop:hopOf(q, 260, 3) }), end:{ sit:0 } }, slowUp:{ ms:1000, f:q => ({ sq:q < 700 ? 2 : 0, lean:1, fx:q < 600 ? 'sweat' : '' }), end:{ sit:0 } }, sitUp:{ ms:900, f:q => q < 350 ? { sq:3 } : q < 600 ? { hop:hopOf(q - 350, 250, 3) } : { sq:3 }, end:{ sit:1 } },
  still:{ ms:900, f:() => ({}) }, wait:{ ms:1300, f:q => ({ emo:q > 250 ? 'dots' : '' }) }, waitL:{ ms:2000, f:q => ({ emo:q > 250 ? 'dots' : '' }) }, straight:{ ms:700, f:q => ({ hop:hopOf(q, 180, 1), stiff:1 }) }, pace:{ ms:2400, f:q => ({ walk:1, dx:Math.round(Math.sin(q / 2400 * Math.PI * 4) * 9), left:Math.cos(q / 2400 * Math.PI * 4) < 0 }) },
  // --- 身體 ---
  pant:{ ms:1500, f:q => ({ lean:1, sq:tick(q, 170), fx:'pant', arm:['hand', 3, 2] }) }, win:{ ms:1500, f:q => ({ hop:hopOf(q, 300, 4), arm:['V', 7, 13], fx:q > 200 ? 'spark' : '', emoOff:1 }) },
  leap:{ ms:1300, f:q => ({ hop:hopOf(q % 430, 400, 9), arm:['fist', 6, 12], armB:['fist', 6, 12], fx:'spark' }) }, hop:{ ms:700, f:q => ({ hop:hopOf(q % 350, 320, 5) }) }, spin:{ ms:900, f:q => ({ left:tick(q, 150), hop:tick(q, 150) }) }, bounce:{ ms:1200, to:'door', f:q => ({ walk:1, left:1, hop:hopOf(q % 300, 280, 4) }) },
  nod:{ ms:700, f:q => ({ nod:tick(q, 170) }) }, nodBig:{ ms:1000, f:q => ({ nod:tick(q, 120) * 2 }) }, nodSlow:{ ms:1200, f:q => ({ nod:q > 600 && q < 900 ? 2 : 0 }) }, shake:{ ms:800, f:q => ({ head:[-1, 0, 1, 0][Math.floor(q / 100) % 4] }) },
  bow:{ ms:900, f:() => ({ nod:2 }), end:{ down:1 } }, up:{ ms:450, f:() => ({ nod:0, hop:0 }), end:{ down:0 } }, sigh:{ ms:1200, f:q => ({ sq:q > 400 ? 1 : 0, nod:q > 400 ? 1 : 0, fx:q > 400 ? 'puff' : '' }) }, relief:{ ms:1000, f:q => ({ hop:q < 300 ? 1 : 0, sq:q > 450 ? 1 : 0, fx:q > 450 ? 'puff' : '' }) },
  away:{ ms:900, f:() => ({ left:1 }) }, side:{ ms:900, f:q => ({ left:q < 600, nod:0 }) }, peekAt:{ ms:1000, f:q => ({ left:q < 350 || q > 700, fx:q > 350 && q < 700 ? '' : 'sweat' }) }, look:{ ms:800, f:() => ({ lean:1 }) }, lookUp:{ ms:1000, f:() => ({ nod:-1 }) }, leanIn:{ ms:900, f:() => ({ lean:2 }) }, leanBack:{ ms:900, f:() => ({ lean:-1 }) },
  start:{ ms:800, f:q => ({ hop:hopOf(q, 220, 4), emo:'surprise' }) }, blink:{ ms:900, f:q => ({ hop:hopOf(q, 160, 2), emo:'!' }) }, back1:{ ms:600, f:q => ({ dx:-Math.round(S6(q, 0, 250) * 5), lean:-1 }), end:{ off:-5 } }, shrink:{ ms:800, f:() => ({ sq:2, nod:1, shiver:1 }) }, shiver:{ ms:1000, f:() => ({ shiver:1 }) },
  laugh:{ ms:1000, f:q => ({ hop:tick(q, 110), fx:'ha' }) }, laughBig:{ ms:1400, f:q => ({ hop:tick(q, 100) * 2, lean:tick(q, 300) ? -1 : 0, fx:'ha' }) }, smile:{ ms:700, f:q => ({ nod:0, hop:hopOf(q, 260, 1), fx:'ha1' }) }, smileDown:{ ms:900, f:q => ({ nod:1, fx:'ha1' }) }, laughHurt:{ ms:1300, f:q => q < 600 ? { hop:tick(q, 110), fx:'ha' } : { sq:2, lean:1, emo:'ouch', fx:'sweat' } },
  tear:{ ms:1200, f:() => ({ nod:1, fx:'tear1' }), end:{ wet:1 } }, cry:{ ms:1900, f:q => ({ nod:1, shiver:1, fx:'tear' }), end:{ wet:1 } }, wipe:{ ms:1200, f:q => ({ arm:['hand', tick(q, 180) ? 2 : 0, 7], nod:1 }) }, coverEye:{ ms:1200, f:() => ({ arm:['hand', 1, 7], armB:['hand', 1, 7], nod:1 }) }, blush:{ ms:900, f:q => ({ emo:'blush', head:tick(q, 220) ? 1 : 0, fx:'red' }) },
  pout:{ ms:900, f:() => ({ left:1, fx:'humph' }) }, frown:{ ms:900, f:() => ({ nod:1, emo:'dots' }) }, glare:{ ms:1000, f:() => ({ lean:1, emo:'angry' }) }, shine:{ ms:900, f:q => ({ hop:hopOf(q, 220, 2), fx:'spark' }) }, notSmile:{ ms:900, f:q => ({ nod:1, fx:q < 300 ? 'ha1' : '' }) },
  yawn:{ ms:1500, f:q => ({ lean:-1, arm:['hand', 2, 7], fx:'zz' }) }, stretch:{ ms:1400, f:q => ({ hop:q > 300 && q < 1000 ? 1 : 0, arm:['fist', 6, 12], armB:['fist', 6, 12] }), end:{ sit:0 } }, doze:{ ms:1600, f:q => ({ nod:q < 1100 ? 1 + tick(q, 550) : 0, hop:hopOf(q - 1150, 200, 3), fx:q < 1100 ? 'zz' : '' }) }, sleepDesk:{ ms:1500, f:() => ({ sq:3, lean:2, nod:2, fx:'zz' }), end:{ sit:1 } }, dizzy:{ ms:900, f:q => ({ dx:[-1, 0, 1, 0][Math.floor(q / 150) % 4], lean:tick(q, 300) ? 1 : -1 }) },
  // --- 手 ---
  scratch:{ ms:1100, f:q => ({ arm:['hand', 5, 11 + tick(q, 130)] }) }, wave:{ ms:1100, f:q => ({ arm:['hand', 7, tick(q, 150) ? 12 : 6] }) }, point:{ ms:900, f:() => ({ arm:['point', 8, 5] }) }, pointSelf:{ ms:900, f:() => ({ arm:['hand', 1, 3] }) }, pointDoor:{ ms:900, f:() => ({ armB:['point', 8, 6], left:0 }) }, big:{ ms:1200, f:q => { const a = S6(q, 0, 700) * 3.14; return { arm:['hand', 7 + Math.round(Math.sin(a) * 3), Math.round(3 + (1 - Math.cos(a)) * 5)], armB:['hand', 7 + Math.round(Math.sin(a) * 3), Math.round(3 + (1 - Math.cos(a)) * 5)] }; } },
  fist:{ ms:900, f:() => ({ arm:['fist', 6, 6], armB:['fist', 6, 6], shiver:1 }) }, unfist:{ ms:900, f:q => ({ arm:[q < 450 ? 'fist' : 'hand', 6, q < 450 ? 6 : 3], sq:q > 450 ? 1 : 0 }) }, chest:{ ms:800, f:q => ({ arm:['fist', 1, 3 + tick(q, 160)], stiff:1 }) }, cross:{ ms:1000, f:() => ({ arm:['hand', 1, 4], armB:['hand', 1, 4], lean:-1 }) }, fidget:{ ms:1200, f:q => ({ arm:['hand', 1 + tick(q, 140), 2], armB:['hand', 1 + tick(q + 140, 140), 2], nod:1 }) }, count:{ ms:1300, f:q => ({ arm:['V', 6, 5 + tick(q, 220)], nod:1 }) }, hold2:{ ms:1000, f:() => ({ arm:['hand', 1, 2], armB:['hand', 1, 2], nod:1 }) },
  knee:{ ms:900, f:q => ({ sq:2, lean:1, arm:['hand', 3, 0] }) }, waist:{ ms:900, f:() => ({ lean:-1, armB:['hand', 5, 3], fx:'sweat' }) }, belly:{ ms:900, f:q => ({ arm:['hand', 1 + tick(q, 200), 2] }) }, face:{ ms:1000, f:q => ({ arm:['hand', 4, 7 + tick(q, 200)] }) }, hair:{ ms:1100, f:q => ({ arm:['hand', 4, 12 + tick(q, 200)] }) }, mouth:{ ms:1000, f:() => ({ arm:['hand', 1, 6], armB:['hand', 1, 6] }) }, funny:{ ms:1100, f:q => ({ arm:['hand', 6, 9], armB:['hand', 6, 9], head:tick(q, 150) ? 1 : -1 }) },
  desk:{ ms:800, f:q => ({ dx:Math.round(S6(q, 0, 200) * 5), lean:1, arm:['fist', 6, q > 200 && q < 300 ? 1 : 6], shock:q > 240 && q < 420 ? 1 : 0 }) }, punch:{ ms:1000, f:q => ({ arm:['fist', tick(q, 250) ? 11 : 5, 5], lean:tick(q, 250), hop:tick(q, 250) }) }, kickChair:{ ms:800, f:q => ({ dx:q > 200 && q < 400 ? 3 : 0, hop:q > 200 && q < 400 ? 2 : 0, fx:q > 300 ? 'dust' : '' }) }, clap5:{ ms:1200, to:'near', f:q => ({ walk:q < 350, arm:['hand', 8, q > 450 ? 6 : 10], me:q > 350 ? 'arm' : '', fx:q > 450 && q < 900 ? 'hit' : '' }) }, sleeve:{ ms:1000, to:'near', f:q => ({ walk:q < 350, arm:['hand', 8, 4] }) }, reach:{ ms:900, f:() => ({ arm:['hand', 7, 4] }) }, pull:{ ms:700, f:q => ({ arm:['hand', Math.max(1, 7 - Math.round(q / 80)), 4], lean:-1 }) }, pinky:{ ms:1300, f:q => ({ arm:['point', 8, 5 + tick(q, 220)], me:'arm' }) }, pat:{ ms:1000, to:'near', f:q => ({ walk:q < 300, arm:['hand', 8, 5 + tick(q, 200)] }) }, hug:{ ms:1000, f:() => ({ arm:['hand', 2, 4], armB:['hand', 2, 4], fx:'heart' }) },
  // --- 手上的東西 ---
  show:{ ms:1000, f:q => ({ arm:['hand', 7, 6 + hopOf(q, 300, 3)], prop:1 }) }, give:{ ms:1000, f:q => ({ dx:Math.round(S6(q, 0, 400) * 7), arm:['hand', 8, 5], prop:1, lean:1 }) }, put:{ ms:900, f:q => ({ dx:Math.round(Math.sin(S6(q, 0, 800) * 3.14) * 6), arm:['hand', 8, 4], prop:q < 450, lean:1 }), end:{ put:1 } }, take:{ ms:800, f:q => ({ arm:['hand', q < 350 ? 1 : 6, q < 350 ? 2 : 5], prop:q > 350 }), end:{ has:1 } }, pocket:{ ms:900, f:q => ({ arm:['hand', q < 400 ? 6 : 1, q < 400 ? 5 : 2], prop:q < 450 }), end:{ has:0 } }, fold:{ ms:1100, f:q => ({ arm:['hand', 2 + tick(q, 220) * 2, 4], armB:['hand', 2, 4], nod:1, prop:tick(q, 220) }) }, read:{ ms:1300, f:() => ({ arm:['hand', 3, 4], armB:['hand', 3, 4], nod:1, prop:1 }) }, write:{ ms:1300, f:q => ({ arm:['pen', 4 + tick(q, 120) * 2, 3], nod:1 }) }, crush:{ ms:1000, f:q => ({ arm:['fist', 2, 5], armB:['fist', 2, 5], shiver:1 }), end:{ has:0 } }, hugIt:{ ms:900, f:() => ({ arm:['hand', 2, 4], armB:['hand', 2, 4], prop:1 }) }, drink:{ ms:1200, f:q => ({ arm:['cup', 2, 6], lean:-1 }) }, eat:{ ms:1200, f:q => ({ arm:['bun', 2, 6 + tick(q, 180)], sq:tick(q, 180) }) },
  curtain:{ ms:900, f:() => ({ arm:['hand', 7, 10] }) }, shut:{ ms:900, f:() => ({ left:1, armB:['hand', 6, 5] }) }, touchDoor:{ ms:1100, f:q => ({ left:1, arm:['hand', 6, 7 + tick(q, 300)] }) }, wpn:{ ms:1200, f:q => ({ lean:1, sq:tick(q, 300), arm:['hand', 6, 4], fx:'sweat' }) }, pack:{ ms:900, f:q => ({ hop:hopOf(q - 300, 250, 3), lean:1 }) },
  small:{ ms:0, f:() => ({}) },   // 小聲：不是動作，字變小
};
// 進門的樣子：way＝怎麼走進來（bigroom.js 照它畫），stop＝停在哪裡
const WAY = { run:{ ms:650, run:1 }, walk:{ ms:1500 }, slow:{ ms:2300, slow:1 }, limp:{ ms:2600, slow:1, limp:1 }, door:{ ms:700, stop:1 }, peek:{ ms:1900, peek:1 }, dash:{ ms:1700, run:1, twice:1 } };
const WAY_RULE = [[/衝進來，又|又衝出去/, 'dash'], [/探頭|門縫|躲到門後|一條縫|退出去，又|門推開又關上|開了又關上/, 'peek'], [/站在門口|站在門邊|在門口站|站在門外|在門口走來走去|門把上|坐在門口|不敢進來|在門口就大喊|在門口練/, 'door'], [/一跛|扶著牆|樹枝|扶著門框|扶進來|拖著/, 'limp'], [/衝|跑進來|一路跑|擠進來|蹦|大步|還在喘|喘著氣/, 'run'], [/慢慢|安靜|平靜|冷靜|低著頭/, 'slow']];
const KNOCK = /敲(了|兩下|完)?門|敲兩下|輕輕敲/, SLAM = /撞|踢開|甩門|用力|太大力|很大力|太重|砰/;
// 台詞裡給寫的人看的說明，不是動作，也不能讓玩家看到
const NOTE = /回到第二輪|之後幾天|之後動態|之後心情|幾天後再來|延一次|比條件|記成承諾|比不道歉少/;
// 字 → 動作（上面的先對）；一個（）裡用「，」分開的一段一段對
const RULE = [
  [/勝利的手勢/, 'win'], [/喘/, 'pant'], [/跳起來|跳上椅子/, 'leap'], [/差點笑|沒笑出來|沒笑|笑得很難看|嘴角(扯|動)|笑容收/, 'notSmile'], [/笑到(傷口痛|咳)|傷口痛/, 'laughHurt'], [/大笑|笑出來|笑出聲|噗|忍不住笑|眼睛都瞇/, 'laugh'], [/低頭.{0,3}笑/, 'smileDown'], [/笑/, 'smile'],
  [/終於哭|哭了很久|一直掉|真的哭|眼淚/, 'cry'], [/擦.{0,3}眼|揉.{0,3}眼|壓著眼/, 'wipe'], [/捂住(眼|臉)/, 'coverEye'], [/眼(眶|睛)(有點)?紅|想哭/, 'tear'], [/臉紅|耳朵紅|不好意思|不太自在/, 'blush'],
  [/小聲|越說越小|聲音很小/, 'small'], [/哈欠|呵欠/, 'yawn'], [/伸.{0,3}懶腰/, 'stretch'], [/睡著/, 'doze'], [/趴在桌|頭靠在桌|沒聲音/, 'sleepDesk'], [/晃了一下|晃了|絆/, 'dizzy'],
  [/又坐下|又慢慢坐回|又站起來.*坐|坐下，站起來/, 'sitUp'], [/一屁股|直接坐下|馬上坐/, 'sitHard'], [/慢慢站起|撐著桌子站|扶著.{0,4}站/, 'slowUp'], [/站起來|椅子倒/, 'stand'], [/坐/, 'sit'],
  [/走出去|跑走|慢慢走$|跑出去/, 'leave'], [/走到門口/, 'toDoor'], [/蹦蹦跳跳/, 'bounce'], [/走回來|跑回來|折回來|走到.{0,3}面前/, 'back'], [/走到窗|窗邊/, 'toWin'], [/走來走去|走了三圈|來回走/, 'pace'], [/回頭看了|轉過(來|身)|回頭/, 'turn'],
  [/用力點頭|點頭點很多/, 'nodBig'], [/才點頭|慢慢點頭/, 'nodSlow'], [/點.{0,1}頭|點點頭/, 'nod'], [/搖頭/, 'shake'], [/抬頭|抬起頭/, 'up'], [/低.{0,1}頭看|低下頭|低頭|低著頭/, 'bow'], [/嘆氣/, 'sigh'], [/鬆一口氣|肩膀放|軟下來|深呼吸|閉上眼/, 'relief'], [/瞪/, 'glare'], [/嘟嘴|假裝生氣|嘴硬/, 'pout'], [/皺眉|臉一沉/, 'frown'],
  [/天花板/, 'lookUp'], [/偷看|偷偷|眼睛往左/, 'peekAt'], [/別過|轉開|臉轉|轉過頭|沒看你|看(著|向|一下)?.{0,3}(窗外|地板|門口)|看門口|不太看你|沒有在聽/, 'away'], [/湊近|瞇眼|盯著|仔細/, 'leanIn'], [/往後靠|靠在椅背/, 'leanBack'], [/往後退|退後|後退/, 'back1'], [/縮/, 'pull'], [/抖/, 'shiver'],
  [/(太用力|手痛)/, 'shiver'], [/走到門口又(跑|走|折)回/, 'back'], [/愣|意外|停在半空|停住|不知道怎麼/, 'start'], [/眼睛(慢慢)?(睜大|亮|發亮)/, 'shine'], [/眨眨眼/, 'blink'],
  [/擊掌/, 'clap5'], [/你的袖子|你的手$|抓住你/, 'sleeve'], [/手推開/, 'reach'], [/摀住你|拍拍你/, 'pat'], [/伸出小指/, 'pinky'], [/把手伸|伸手|手伸|塞到你/, 'reach'], [/乖乖/, 'reach'],
  [/抓.{0,1}頭|後腦|抓抓/, 'scratch'], [/揮手|揮了揮|揮/, 'wave'], [/指(了指)?身上|瘀青|袖子拉|捲起袖|繃帶/, 'pointSelf'], [/扳.{0,3}手指|扳到|^數|數$/, 'count'], [/手指(一直)?(摳|捏)|指甲/, 'fidget'], [/指/, 'point'], [/很大的(圓|距離)|手不夠長/, 'big'], [/拳頭.{0,6}(放開|鬆開)|握緊的拳/, 'unfist'], [/握拳|拳頭|握緊/, 'fist'], [/出拳|掃把/, 'punch'], [/拍胸口|挺胸/, 'chest'], [/胸口/, 'pointSelf'], [/雙手抱胸/, 'cross'], [/扳.{0,3}手指|^數|數$/, 'count'], [/拍桌|拍在桌/, 'desk'], [/踢了/, 'kickChair'],
  [/衣角|袖子|手指|搓|摳|捏|手放在|搓著|手心|張開又握|握著自己|手一直/, 'fidget'], [/膝蓋/, 'knee'], [/腰/, 'waist'], [/肚子/, 'belly'], [/鼻子|清喉嚨|自己的臉|摸臉|眉心/, 'face'], [/頭髮/, 'hair'], [/奇怪的臉/, 'funny'], [/原地轉/, 'spin'], [/站得很直|站直|站好|姿勢|不動/, 'straight'],
  [/門框|門上刻|刻一道|刻痕/, 'touchDoor'], [/關門|關上|關緊|帶上|扶好|扶住門|窗戶|門閂/, 'shut'], [/窗簾/, 'curtain'], [/武器|傢伙|盔甲/, 'wpn'], [/行李/, 'pack'], [/拐杖/, 'knee'],
  [/寫|拿筆|拿起筆|劃|畫/, 'write'], [/喝|茶|杯/, 'drink'], [/麵包|烤串/, 'eat'], [/揉成|丟進爐|捏緊|捏得/, 'crush'], [/抱|懷裡/, 'hugIt'], [/口袋|包包|收起|收好|收回|掛上/, 'pocket'], [/摺|折|闔|翻/, 'fold'], [/遞|推(到|過)|還給你|塞給/, 'give'], [/放(在|到|上|回)|攤|留在|貼|壓/, 'put'], [/拿出|拿起/, 'take'], [/看.{0,8}(地圖|信|紙|排程|獎盃)|讀/, 'read'], [/拿著|捧|舉|手上|挑了/, 'show'],
  [/湊|看(著|了|到)?你/, 'look'], [/又忍住|嘴角有點翹|嘴角一直/, 'smile'], [/等了|站了|講了|對著牆|不進來|很久|停|沉默|想|猶豫|過三秒|過了|不說話|什麼都沒說|平靜|安靜|聳肩|張開嘴/, 'wait'],
];
// 他手上拿的是什麼（bigroom.js ART2 的圖）
const ITEM = [[/獎盃/, 'trophy'], [/報紙/, 'paper'], [/地圖/, 'map'], [/信/, 'letter'], [/排程表|委託單/, 'quest'], [/約定本|小本子|小冊子/, 'book'], [/花/, 'flower'], [/素材|點心|錢袋/, 'sack'], [/帽/, 'hat'], [/報名單|申請書|價目單|海報/, 'terms'], [/紙|單/, 'note']];
const itemOf = s => (ITEM.find(([re]) => re.test(s)) || [])[1];
const ruleOf = s => { const r = RULE.find(([re]) => re.test(s)); return r ? r[1] : null; };
// 一個（）→ 一串動作
function acts(s){ if (NOTE.test(s)) return []; const L = [], W = /以前叫|最後一次警告/.test(s); if (W) return L;
  s.split(/[，、。]/).map(x => x.trim()).filter(Boolean).forEach(x => { const long = /很久|好久|過三秒/.test(x), dr = /走到門口又?(跑回|走回|折回|回頭|探頭)/.exec(x); if (dr) { L.push('toDoor', /回頭|探頭/.test(dr[1]) ? 'turn' : 'back'); return; } let a = ruleOf(x); if (!a) return; if (a === 'wait' && long) a = 'waitL'; if (L[L.length - 1] !== a) L.push(a); if (long && !/^wait/.test(a) && !/^(sit|bow)$/.test(a) && a !== 'cry') L.push('wait'); });
  return L.length ? L.slice(0, 4) : ['still']; }
// 進門那句：前面的（）拆成「怎麼進來」和「進來以後做什麼」
const inWay = s => { const w = (WAY_RULE.find(([re]) => re.test(s)) || [0, 'walk'])[1]; return { way:w, knock:KNOCK.test(s), slam:SLAM.test(s) }; };
const IN_ONLY = /(衝|跑|走|擠|探頭).{0,3}(進|出)|進來$|^進(來|門)|敲|推(開)?門|踢開|撞|門(沒|還沒|被|推|開|板|縫)|站在門(口|邊)|在門(口|邊|外)站|探頭|躲到門|門框$|一跛|扶著牆|鞋底|才(進來|推開)|斗篷|葉子|花瓣|一根草/;
function seg(t, first){ const out = []; let way = null; String(t).split(/(（[^）]*）)/).forEach(p => { if (!p) return; if (p[0] !== '（') { if (p.trim()) out.push({ say:p }); return; }
    const s = p.slice(1, -1); if (NOTE.test(s) && !/，|。/.test(s)) return;
    if (first && !way && !out.length) { way = inWay(s); const rest = s.split('，').filter(x => !IN_ONLY.test(x)).join('，'); if (rest) out.push(...acts(rest).filter(a => a !== 'still' && a !== 'small').map(a => ({ a, it:itemOf(s) }))); if (/小聲/.test(s)) out.push({ small:1 }); return; }
    const clean = s.split(/[，。]/).filter(x => !NOTE.test(x)).join('，'); { const it = itemOf(clean); acts(clean).forEach(a => out.push(a === 'small' ? { small:1 } : { a, it })); } });
  return { way, list:out }; }
// ---------- 照順序演：一句話＝動作和說話排成一列，前一個做完才輪到下一個 ----------
const st = () => DR.bs || (DR.bs = {});
function done(it){ const A = BA[it.a], b = st(); if (!A) return; if (A.to) { b.pos = A.to; b.off = 0; b.gone = 0; } if (A.end) Object.assign(b, A.end); if (it.a === 'put' && it.it) { b.desk = it.it; b.has = 0; } if (it.a === 'take') b.it = it.it; if (A.to && b.sit) b.sit = 0; }
// 現在這一刻的姿勢（bigroom.js 每格問一次）
function pose(){ const y = DR && DR.ty, it = y && y.q && y.q[0], b = (DR && DR.bs) || {}; if (!it || !it.a) return { b, P:{} }; const A = BA[it.a]; return { b, P:A.f(y.at), to:A.to, k:A.to ? Math.min(1, y.at / (A.f === BA.toDoor.f || A.f === BA.back.f ? A.ms : Math.min(A.ms, 500))) : 0, it:it.it }; }
window.baDone = done; window.baPose = pose;
window.BA = BA; window.BA_AT = AT; window.BA_WAY = WAY; window.baSeg = seg; window.baRule = ruleOf; window.BA_NOTE = NOTE; window.BA_IN = IN_ONLY;
// 大事的名字（方絢 12/24「名稱很奇怪」）：像一件事的名字，不像條件。k＝看這次的情況
const NM = { 1:'一身傷回來了', 2:'差點回不來', 3:'他快撐不住了', 4:'他有條件要談', 6:c => c.includes('魔王') ? '魔王倒下了！' : '打倒大傢伙了！', 7:'換一條路走', 8:c => c.includes('怕去') ? '還不太敢去的地方' : '想去更遠的地方', 9:'那張報名單', 10:c => c.includes('得獎') ? '他得獎了！' : '今年沒有輪到他', 11:c => c.includes('過期了') ? '你沒做到的約定' : '你答應過的事', 12:'好久沒一起了', 13:'那件危險的委託', 14:'別家寄來的信', 15:'他說了謊', 16:'那張不該有的委託', 17:'他真正想要的人生', 18:'他的心願', 19:'我好像變了', 22:'家裡寄來的信', 23:'朋友出事了', 24:'又是那個傢伙', 25:'上報紙了', 27:'說再見的那天', 28:'只有他變老了' };
window.bigNm = (no, E, ctx) => { const v = NM[no], f = (ctx && ctx.flags) || []; return E && E.n === '家裡變安靜了' ? E.n : typeof v === 'function' ? v(f) : v || String(E.n).replace(/（.*?）/g, ''); };
})();
