// §F3-洞-墓　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · duntomb.js：荒地的古墓（方絢 12/30「依建議」「沒有的話就開始改」；事件順序表在專案資料夾 改動日誌/事件順序表_荒地古墓副本.md）
//   打贏荒地守門 → 當天他接著走去入口那堆沙旁邊（沒演到的隔天起補演）→ 沙陷下去露出石門 → 小卡排進行程（副本編號 4）→ 三關，頭目「石棺王」掉古繃帶套
//   這裡管：什麼時候打開、他怎麼走過去、地圖上的沙堆和石門、黃框和待辦、打完回哪裡、六種個性的台詞。一趟的規則跟草原共用（dungeon.js），演出在 dunplay.js，圖在 tombart.js，數字在 duntix.js（DUN_NUM.setT、wrap）
'use strict';
const TB_X = 3640, TB_Y = 128;   // 石門在荒地地圖上的位置（入口那一層的右邊；TB_Y＝沙堆的底）
const TB_QX = TB_X - 40, tbAtQ = h => Math.abs(h.x - TB_QX) <= 8 && layY(h.y) === 0;   // 他站在沙堆左邊看；要站在第 1 層的路上才算走到（守門在第 4 層）
// S.dun.tb＝{ best:打贏過最難的, sh:古繃帶碎片, seen:{ 教過的記號（dodge、go、mbar、wrap…） }, s3:碎片第一次夠的週, mk:剛拼好還沒收的那件, o:打開的週, om:月, st:0 卡還沒跳／1 黃框帶路／2 講完, m1、w1:第一次下去回來的月、週,
//   gm:打贏荒地守門的月（樹洞還沒開的人從這個月起最多等兩個月）, wn:在線上打贏荒地守門的那一週（當天接著演）, tk:前提都到齊的週, nx:最早哪週, nxo:離線回來延過一次了, hd:專程去的週數{w,n}, ask、askD:你叫他去看、哪一週叫的,
//   sk:這週去看, tr:這週是專程去的（看完直接回去）, sc:原本在第幾層, sa:幾點走到, sn、sx:說過話、這週等不到你的週, qw:演的週, ld、lt:黃框開始的週、小時 }　只記遊戲裡的週和月。下一代：古墓、碎片、打贏過的難度都留著
const tbS = () => { const D = dun(); return D.tb || (D.tb = { best:-1, sh:0, seen:{} }); };
const tbOpen = () => !!(S && S.dun && S.dun.tb && S.dun.tb.o != null);
const tbAtCap = h => typeof cbOpen === 'function' && cbOpen() && typeof cbFarIn === 'function' && cbFarIn(h);   // 人在王都分部門口
const tbCardOn = W => W.st === 0 || W.st === 1;   // 卡還沒跳、黃框還在帶

// ================= 六種個性的台詞（API 寫的初稿，Claude 逐句看過才放進來；方絢 12/30「台詞給ＡＰＩ寫」） =================
// 0 早上說要去看、1 看到沙在動、2 喊你：那一份沒寫回來，六種個性先用同一句（tbLine 回空的，用的地方自己接原句）
const TB_L = {
  3:{ just:['報告老闆，門下的階梯很窄，我想下去確認一下。', '請問進去前要敲門嗎？我想下去看看。', '門開了就是請人進去的意思，我照規矩下去看看。'], vain:['是你一直往下瞄的……好啦，我也想下去。'], big:['哈哈哈！！有洞就要鑽！！我先下去！！', '下面黑漆漆的，說不定是誰家的糧倉！！'],
    lazy:['……下面吹上來的風好涼，比外面好睡，走吧。', '下樓梯比爬上來輕鬆，那就……下去看看吧。'], timid:['嚇、嚇我一跳，探頭時鼻子撞到門框……我想下去。', '下、下面好黑……不過你想知道吧？我去看。'], sunny:['嘿嘿，這門像打了個大呵欠，我們進它嘴巴看看！', '階梯一路往下，好像在跟我招手耶，不去不禮貌。', '甲蟲都搬出來了，空出的房間我們去看看！'] },
  4:{ just:['老闆，我已經被拖了三下。', '請問老闆，現在可以喊了嗎？', '這樣不對，我還沒準備好。'], vain:['才不是要你救我！……快喊啦。', '不准看！……臉都被勒扁了。', '我自己能掙開……大概啦。'], big:['哈哈哈！！我被包成大粽子！！', '老闆！！這繃帶好有嚼勁！！', '快喊！！我晚飯還沒吃！！'],
    lazy:['……被拖了。老闆，喊一下。', '麻煩死了，要拖就快點。', '我不掙了……你喊就好。'], timid:['老、老闆，對不起，救我！', '牠、牠力氣好大……我沒在抖！', '拜、拜託你喊大聲一點……'], sunny:['嘿嘿嘿嘿，我變成線球了！', '好像坐雪橇！……啊不對快喊！', '牠在釣我耶！老闆快拉線！'] },
  5:{ just:['報告老闆，繃帶斷成兩截，我已經離開石棺旁邊。', '收到，掙脫成功。斷掉的繃帶要帶回去當證據嗎？', '這條繃帶纏我的方向不對，下次我會先往右轉。'], vain:['才不是你喊的關係！是我自己用力……大概一半啦。', '哼，我只是讓牠一下……你嗓子沒喊啞吧？'], big:['哈哈哈！！斷了！！我就說牠綁得不夠緊！！', '老闆你喊得好大聲！！我肚子都跟著叫了！！', '呼！！早知道先吃飽再來，力氣會更大！！'],
    lazy:['……跳開了。剛剛那下，好累。', '其實我剛剛早就偷偷咬鬆了……你喊剛好而已。', '鞋子裡都是繃帶屑……回去再倒。'], timid:['斷、斷了……對不起，我剛剛腳都軟了。', '我、我才沒有哭，是灰跑進眼睛了。', '老、老闆，謝謝你一直喊，我有聽到。'], sunny:['嘿嘿嘿嘿，我像剛從蛹裡鑽出來的蝴蝶！', '老闆你喊那麼兇，繃帶都被你嚇斷了吧！', '斷掉的繃帶捲捲的，像牠的鬍子……咦，牠有鬍子嗎？'] },
  6:{ just:['裡面一共有四個角，我每個都撞到了。', '請問現在是往哪邊站才對？地板一直在轉。', '我確認過了，棺蓋從裡面推不開，這點很重要。'], vain:['才、才不暈，我是故意進去看看的！', '我只是順便在裡面躺一下……你剛剛有一直等吧？'], big:['裡面黑得像烤爐，可惜沒有烤雞！！', '頭暈暈的，我好像在鍋裡被攪過的湯圓！！'],
    lazy:['……裡面滿暗的，還挺好睡。', '其實我在裡面摸了一圈，沒有別的出口。'], timid:['嚇、嚇我一跳，棺蓋關上的聲音好大。', '眼、眼睛裡都是小星星……我還站得起來。'], sunny:['嘿嘿嘿嘿，我剛剛被牠當成禮物收起來了！'] },
  7:{ just:['報告老闆，陶罐已回收，繃帶一共纏了五圈。', '請問這個要先還給牠嗎？是從牠懷裡掉的。', '我沒打開，帶回去才照規矩開，搖起來會響。'], vain:['才不是幫你撿的，剛好掉在我腳邊而已……給你。', '別、別誤會，抱緊是怕摔破……回去你先開。', '這份算你的……剛剛喊那麼大聲，喉嚨還好嗎？'], big:['哈哈哈！！罐子圓圓的，好像醃菜的罈子！！', '牠肚子那麼圓，平常一定很會吃！！我們也回去吃！！', '裡面如果是吃的就好了，聞起來只有舊布味！！'],
    lazy:['……繃帶我順手捆好了，回去拆就好，不用謝。', '那口石棺好像很好睡……回去換我睡。', '有點沉，你拿……算了，我拿就好。'], timid:['老、老闆，罐子我撿到了，牠應該不會再起來吧？', '對、對不起，手還在抖……可是這罐子我不會摔。'], sunny:['嘿嘿嘿嘿，牠包得像粽子，連罐子也包成小粽子！', '這是牠送的禮物吧？包裝這麼用心，我好感動喔。', '牠的金冠還歪著，哈哈……啊，牠是不是捨不得罐子？'] },
  8:{ just:['報告老闆，我撤退了。這樣不對，我還沒打完。', '請問下次可以先練喊聲嗎？我想掙脫得快一點。'], vain:['才不是逃，是在等你喘氣……下次我會撐久一點。', '你、你幹嘛一直看我，我沒事啦！……你有跟上就好。', '沙吹進眼睛了而已……下次我們一起把牠打趴。'], big:['哈哈哈！！跑得肚子都餓了！！吃飽再下去找牠！！', '可惡！！誰叫牠的繃帶那麼粗……抱歉，吼太大聲了。', '……沒打贏。等我一下，喘完再說。'],
    lazy:['階梯怎麼這麼多……下次叫牠自己上來打。', '好麻煩，還得再下去……先讓我坐一下。'], timid:['老、老闆，對不起，我先跑了……可是我還想回去。'], sunny:['嘿嘿，牠圓滾滾的爬不上樓梯，我們安全啦！', '我帶把剪刀下去，把牠的繃帶剪成蝴蝶結！'] },
  9:{ just:['報告老闆，繃帶一共繞了九圈，我數過，沒有漏。', '請問護額要蓋住眉毛嗎？我怕戴太低會撞到門框。', '收到，這套要站直才好看，我今天就不坐下了。'], vain:['才、才不是特地穿給你看！只是剛好湊齊……你覺得怎樣？', '誰愛穿這種舊繃帶啊，只是順便……纏了一早上耶。', '不准笑！手套的繃帶我自己補過……想說你會想看。'], big:['哈哈哈！！老闆你看，我像不像一捆綁好的大粽子！！', '這繃帶纏到肚子這圈特別緊，剛吃飽穿真的不行！！', '穿上這套肚子好餓！！今晚我要吃包在葉子裡的烤肉！！'],
    lazy:['……穿好了。結都綁成活的，等下脫比較快。', '看完了沒……站著好累，這樣纏著直接睡應該很舒服。'], timid:['老、老闆，對不起，纏得歪歪的……你不要笑好不好？', '嚇、嚇我一跳，水桶裡映出來白白一團是我啊。', '穿、穿著這個，好像比較不怕了……繃帶抱得我好緊。'], sunny:['嘿嘿嘿嘿，老闆你猜，我現在是勇者還是一個大包裹？', '你看我轉一圈，繃帶飄起來像不像曬衣繩上的床單？', '我學石棺王坐起來給你看——哈，啊，腳纏住了。'] } };
// 照他的個性挑一句；那個場合沒有寫好的就回空的
function tbLine(k){ try { const L = (TB_L[k] || {})[tnVoice(H())]; return L && L.length ? L[Math.floor(Math.random() * L.length)] : ''; } catch (e) { return ''; } }

// ================= 什麼時候打開 =================
// 前提（跟這週有沒有撞到別的無關）：打贏荒地守門、草原的坑洞開了、森林的樹洞也開了（樹洞還沒開最多等兩個月，方絢 12/30）、分部沒有正在搬、這一位夠強（換下一代、新勇者還很弱就不去）
const tbStrong = h => !!h && power(h) >= cellD0(2, 0);
function tbBase(){ const D = S.dun, W = D && D.tb, c = S.cb; if (!D || D.o == null || !gateWon(2)) return false; if (S.featNew && !S.featQ /* 舊存檔先補開 */) return false;
  if (c && (c.a === dk() || c.st === 'yes' || c.on === dk())) return false;   // 王都分部剛租、還沒搬完、開張那一週
  return (wdOpen() || S.day - ((W && W.gm) ?? S.day) >= 2) && tbStrong(H()); }
// 這週可以（不看他在哪）。打贏當天不管「這一週開過別的新東西」，只擋離線回來剛補開一批（照草原）；你在待辦叫他去的也照樣去
function tbSoon(){ if (offline || !S || !S.dun || tbOpen()) return false; const W = tbS(), D = S.dun, B = zg().big; if (W.tk == null || dk() < (W.nx ?? 0) || !tbBase() || D.run || D.go === dk()) return false; if (W.wn === dk()) return S.featHd !== dk();
  if (B && B.d === dk()) return false; if (W.ask || W.sk === dk()) return true;
  return S.featHd !== dk() && S.featWk !== dk() && !dunWk0() && D.sk !== dk() && !(D.wd && D.wd.sk === dk()) && !(rfPend() && rfLate() < 2) /* 裂縫先；等太久了就不等它 */; }
// 專程去：最多連兩週，沒演成就隔四週再試（跟樹洞同一個算法）
function tbHold(){ const W = tbS(), K = W.hd = W.hd || { w:dk(), n:1 }; if (K.w === dk()) return K.n <= 2; if (K.n >= 2 && dk() - K.w < 4) return false; K.n = K.n >= 2 ? 1 : K.n + 1; K.w = dk(); return true; }
const tbDay = h => wdDay(h) && !famGrief(h) && !(h.visit > 0);   // 月初、有緊急的、排了守門、當天約了大競技場大劇院、該休息、體力和血不夠：都不去
// ---------- 1-A 打贏荒地守門那天：慶祝、礦坑的路打開都演完，他接著走去看那堆沙（等你等到晚上 8 點；你出門跑業務、他晚上有約、有委託、夜裡加班或紮營那天打贏的就不去，隔天起補演） ----------
{ const w0 = gateWin; gateWin = function(h, T){ const r = w0.apply(this, arguments); try { if (T.z === 2) { const W = tbS(); if (W.gm == null) W.gm = S.day; if (!offline && W.o == null && !h.campOut && !nightHunting(h) && tbBase()) { W.tk = W.sk = W.wn = dk(); W.sc = W.sa = W.sx = W.sn = W.nx = W.tr = null; } } } catch (e) { console.error(e); } return r; }; }
function tbWinGo(h){ const W = S && S.dun && S.dun.tb; return !!W && !!h && !offline && W.o == null && W.wn === dk() && W.sk === dk() && W.sx !== dk() && h.act === 'hunt' && h.zone === 2 && hourOf() < 20 && !S.agOut && !h.mission && !h.campOut && !(h.date && h.date.day === dk()) && tbSoon(); }
// 他去看、石門剛露出來介紹卡和黃框還沒走完：先不收工（最晚到 9 點）。收工（wild.js gateHomeTick、main.js）看 dungeon.js dunWinWait、dunWinDay，那兩個會問這裡
const tbWinWait = h => { const W = S && S.dun && S.dun.tb; return tbWinGo(h) || !!W && !offline && W.wn === dk() && W.o === dk() && tbCardOn(W) && hourOf() < 21; };
const tbWinDay = () => { const W = S && S.dun && S.dun.tb; return !!W && !offline && W.wn === dk() && W.o === dk() && hourOf() < 21; };
// ---------- 1-B 當天沒演到的（離線、關掉遊戲、你沒空、舊存檔）：早上出門前（sim.js dayStart）他自己去看；或你在待辦按了「叫他去看看」 ----------
const tbHomeFree = h => vgoFree(h) || tbAtCap(h) && ['idle', 'rest', 'post'].includes(h.act) && !h.leg && !h.hw && !(h.bedDays > 0) && !sleeping();
function tbTrip(h){ const D = S && S.dun; if (!D || !D.tb && !gateWon(2)) return false; if (!tbSoon() || !tbDay(h)) return false; const W = tbS(); if (W.wn === dk() || W.sk === dk() || W.sx === dk()) return false;
  if (!inVil(h) && !tbAtCap(h) && !(h.postWake === dk() && !h.campOut && !h.hw) /* 住村子、住王都分部、在更遠的據點醒來：都直接從那裡走去 */ || !(W.ask || tbHold())) return false;
  const g = S.gateCh; S.gateCh = null; startHunt(2); S.gateCh = g ?? null; if (h.act !== 'hunt' || h.zone !== 2) return false;
  W.sk = W.tr = dk(); W.sa = null; W.sc = h.cell; h.cell = 0; h.gathering = false; h.gateGo = null; h.gateDk = dk(); h.tx = TB_QX; h.ty = 148; say(tbLine(0) || '荒地入口那堆沙怪怪的，我去看看。'); save(); return true; }
// 每一步（dungeon.js dunStep）：走到沙堆旁邊站著等你
function tbStep(h){ const D = S.dun, W = D && D.tb; if (!W || offline || h.act !== 'hunt' || h.zone !== 2) return false;
  if (W.o != null) { if (W.o === dk() && W.tr === dk() && tbCardOn(W) && D.go !== dk()) { h.target = null; h.fighting = false; h.tx = h.x; h.ty = h.y; return true; } return false; }   // 專程來看的：卡和黃框走完才回去，這段時間站著
  if (W.sk !== dk()) return false; const hr = hourOf(), at = tbAtQ(h), wn = W.wn === dk();
  if (wn) { if (!tbWinGo(h) || gwHold() || S.q || (S.qq || []).length || S.paused) return false; }   // 「過去了！」說完、轉職和升格那些都演完才走、才開口
  else { if (h.target) return false;   // 手上這隻打完才走過去
    if (hr >= (at ? 19 : 17) || W.sx === dk() || !tbSoon() || S.agOut && !at) { if (W.tr === dk()) { W.tr = W.sc = null; W.sx = dk(); goHome(); } else if (W.sc != null) { h.cell = W.sc; W.sc = null; } return false; } }   // 太晚了：專程來的直接回去，本來就在這裡打怪的照平常過，下次再去
  if (W.sc == null) { W.sc = h.cell; h.cell = 0; }   // 這時才換到第 1 層：正在打的那隻不會憑空不見
  if (at && !wn) { if (W.sa == null) W.sa = hr; if (hr - W.sa >= 2) { W.sx = dk(); if (W.tr === dk()) { W.tr = W.sc = null; goHome(); } else { h.cell = W.sc; W.sc = null; } return false; } }   // 等了兩小時你都沒空看：下次再來
  h.fighting = false; if (W.sn !== dk() && (wn || Math.abs(h.x - TB_QX) < 90)) { W.sn = dk(); say(tbLine(1) || '咦？入口那邊的沙在動……'); } h.tx = at ? h.x : TB_QX; h.ty = at ? h.y : 148; return true; }
// 他走近沙堆、站著等你、介紹卡還沒跳：照 ×1 跑（從村子走過去的那一大段路不放慢）
const tbLive = h => { const W = S && S.dun && S.dun.tb; if (!W || offline) return false; const hr = hourOf(); return W.o == null ? tbWinGo(h) || W.sk === dk() && W.sx !== dk() && h.act === 'hunt' && h.zone === 2 && hr < 19 && Math.abs(h.x - TB_QX) < 200 && tbSoon() : W.st === 0 && hr < 21; };
// 演出那週、第一次進古墓那週：別的新東西先等（跟草原、森林的分開記）
const tbWk = () => { const D = S.dun, W = D && D.tb; return !!W && (W.o === dk() || W.w1 === dk() || W.o != null && W.m1 == null && D.gk === 4 && (D.go === dk() || D.last === dk())); };
// 沙陷下去那一刻就記好（dunplay.js sTomb）：演到一半離開，回來不重演，直接看卡
function dunTombOpen(){ const W = tbS(), h = H(); if (W.o != null) return; W.o = dk(); W.om = S.day; W.st = 0; W.ask = 0; S.featWk = dk(); if (W.sc != null && W.wn !== dk() && W.tr !== dk() && h.act === 'hunt' && h.zone === 2) h.cell = W.sc; W.sc = null; ev('warn', '荒地', '荒地的沙堆陷下去，露出一座古墓'); try { logLife('荒地入口的沙堆陷了下去，露出一座古墓的石門'); } catch (e) {} save(); }
// 要去打的那天：走到石門前面（dungeon.js dunGo；到了由 dunTick 開整頁）。住王都分部的記著打完回分部
function tbGo(h){ const D = dun(), W = tbS(), g = S.gateCh, cap = typeof cbOpen === 'function' && cbOpen() && cbFar(h) /* 從王都分部出發的，打完回分部（跟裂縫同一個判斷） */; S.gateCh = null; startHunt(2); S.gateCh = g ?? null; D.at = cap ? 't' : 'tv'; if (h.act !== 'hunt' || h.zone !== 2) { D.at = null; return; }   /* 被別的事改派走了（例如改去看森林的老樹）：今天不算去古墓 */ h.cell = 0; h.gathering = false; h.gateGo = null; h.gateDk = dk(); D.go = dk(); if (W.m1 == null) S.featWk = dk(); h.tx = TB_X; h.ty = 148; say(D.run ? '今天去古墓，接著上次打！' : W.m1 == null ? '今天去荒地的古墓，看看下面有什麼！' : '今天去古墓！'); }
// 打完、撤退（dungeon.js dunHome）：住王都分部的走回分部，傍晚在分部門口打開陶罐；其他人照原本回村
function tbHome(won){ const D = dun(), h = H(), at = D.at; if (at !== 't' && at !== 'tv') return false; D.at = null; if (at === 'tv') { const t = ((won ? 17 : 14) - 6) / 24 * DAY_SEC; if (S.t < t) S.t = t; if (h.campOut && typeof campEnd === 'function') campEnd(h); h.act = 'home'; h.zone = -1; h.target = null; h.fighting = false; h.tx = GX; h.ty = GY; h.x = GX; h.y = GY; h.leg = null; trReset(VD.office); if (!won) setAct('rest'); V.look = null; cam.snap = 1; save(); return true; }   /* 從村子出發的：一定回村子（不走「人在荒地就改住分部」那條，不然人放在村口、卻記成住分部） */ if (typeof cbOpen !== 'function' || !cbOpen()) return false; const t = ((won ? 17 : 14) - 6) / 24 * DAY_SEC; if (S.t < t) S.t = t; V.look = null; cam.snap = 1; cbStay(h, 1); h.x = cbDoorX(); h.y = CB_Y(); /* 畫面黑著的時候直接站回分部門口，不從荒地走回來 */ if (!won) h.capR = dk(); save(); return true; }
// 人在分部門口、手上有還沒打開的陶罐（或剛拼好的那件）：在分部門口打開（dungeon.js dunTick）。回傳 true＝這一秒輪到它
function tbIdentCap(h){ if (!tbAtCap(h) || S.agOut || h.leg || !['post', 'idle', 'rest'].includes(h.act) || h.bedDays > 0 || h.hw || sleeping()) return false; const hr = hourOf(); if (hr >= 7 && hr < 23 && zgFree(23) && dunSee()) DGN.open(dunBags().length ? 'ident' : 'make', dunMk()); return true; }

// ================= 一秒看一次（dungeon.js dunTick；裂縫、鑑定、樹洞都沒事才輪到）。回傳 true＝這一秒有事 =================
let TB_QT = 0;   // 他喊你的那一刻
function tbTick(h){ if (!gateWon(2)) return false; const D = dun(), W = tbS(), hr = hourOf(); if (W.gm == null) W.gm = S.day;   // 舊存檔：從更新這個月起算
  if (W.o != null) { if (W.st === 0) { if (zgFree()) tbCard(); return true; } tbLeadTick(); if (W.tr === dk() && !tbCardOn(W)) { W.tr = null; if (W.o === dk() && h.act === 'hunt' && h.zone === 2 && D.go !== dk()) goHome(); } return false; }
  if (W.tk == null) { if (!tbBase()) return false; W.tk = dk(); if (S.featWk === dk() || S.featHd === dk()) W.nx = dk() + 1; }
  const wn = tbWinGo(h); if (!tbSoon() || !(wn || tbDay(h))) return false;
  if (wn && !gwHold()) tbStep(h);   // 打贏那天：傍晚以後不再一下一下交手（main.js），這裡接著叫他走
  if (h.act !== 'hunt') { if ((W.ask || W.tk === dk()) && hr >= 7 && hr < 12 && tbHomeFree(h) && zgFree(12)) return tbTrip(h); return false; }   // 人在村裡或分部：他自己走去荒地，不在家裡演
  if (h.zone !== 2 || h.leg || h.gathering || hr >= (wn ? 20 : 19)) return false;
  if (W.sk !== dk()) { if (hr >= 9 && hr < 15) { W.sk = dk(); W.sc = W.sa = null; save(); } return false; }   // 本來就在荒地打怪：順路走過去
  if (!tbAtQ(h) || h.target || W.sx === dk() || W.wn === dk() && (!wn || gwHold()) || !zgFree(wn ? 21 : 19) || !dunSee()) { TB_QT = 0; return false; }
  if (!TB_QT) { TB_QT = performance.now(); say(tbLine(2) || '老闆，快來荒地這邊！'); return true; } if (performance.now() - TB_QT < 1900) return true;
  TB_QT = 0; W.qw = dk(); DGN.open('tomb', () => { dunTombOpen(); setTimeout(() => { try { if (zgClear() && tbS().st === 0) tbCard(); } catch (e) { console.error(e); } }, 500); }); return true; }
{ const s0 = showSummary; showSummary = function(){ try { const W = S && S.dun && S.dun.tb; if (S && S.dun && S.dun.o != null && !tbOpen() && gateWon(2) && !(W && W.nxo)) { const w = tbS(); w.nx = dk() + 1; w.wn = null; if (w.tk != null) w.nxo = 1; } } catch (e) {} return s0.apply(this, arguments); }; }   // 離線剛回來那週不演，延一週（只延一次）
const tbGen = () => { const W = S.dun && S.dun.tb; if (!W) return; W.sk = W.sc = W.sn = W.sa = W.sx = W.wn = W.tr = null; W.ask = 0; W.hd = null; };   // 換新勇者
{ const l0 = legTxt; legTxt = function(h){ const W = S && S.dun && S.dun.tb; if (W && W.o == null && W.sk === dk() && W.sx !== dk() && !offline && h === H() && h.act === 'hunt' && h.zone === 2 && !h.target && h.tx === (tbAtQ(h) ? h.x : TB_QX) && heroMap(h) !== 'vil') return tbAtQ(h) ? '在看荒地的沙堆' : '去看荒地的沙堆'; return l0.apply(this, arguments); }; }

// ================= 介紹卡、黃框 =================
function tbCard(){ const W = tbS(); if (W.o == null || W.st !== 0) return; if (!dunTut()) { W.st = 2; save(); return; }   // 關掉教學：訊息列已經寫了，規則在小卡的問號
  const SK = [0, 3].filter(dunHas).map(k => k ? DUN_KN[k] : '草原的坑洞');   // 已經開的洞才寫出名字
  zgCard('古墓', '荒地的古墓', [`這裡的頭目會掉古繃帶套。\n${SK.length ? `跟${SK.join('、')}用同一種券。` : `用「${DUN_TNM[4]}」，打一次用 1 張。`}`], () => { W.st = zgLead() && !tutHas('k', 'dunk4') ? 1 : 2; W.ld = dk(); W.lt = zgNow(); if (W.st === 1 && dunLeadOk(4)) tbLook(); }); }
function tbLook(){ if (sheetT) closeSheet(); if (PIP.shown || heroMap(H()) === 'vil') { cam.snap = 1; scnFade(); } V.pan = null; V.drag = null; V.look = { b:{ x:TB_X - 1, w:2, t:0 }, hn:H().name, gen:S.gen, me:1, pit:1 }; }
const tbLooking = () => !!V.look && !!V.look.b && V.look.b.x === TB_X - 1;
const tbLeadEnd = () => { const W = tbS(); if (W.st === 1) W.st = 2; };
// 黃框只帶打開的那一週；那顆按鈕暫時按不了（券用完、別趟沒打完、排程滿了）就先藏著，那週內能按了再指（tutPick 那邊看 dunLeadOk）
function tbLeadTick(){ const W = tbS(); if (W.st !== 1) return; if (!zgLead() || tutHas('k', 'dunk4') || dunQ(4) || dunGoK(4) || dk() > W.ld) { tbLeadEnd(); if (tbLooking()) vlkBack(); } }
const tbEl = () => { const r = cv.getBoundingClientRect(), K = r.width / 360, x = r.left + (180 + (TB_X - cam.x) * cam.z) * K, y = r.top + (SH / 2 + (TB_Y - 30 - cam.y) * cam.z) * r.height / SH, a = 32 * cam.z * K, b = 32 * cam.z * K; return x < r.left || x > r.right || y < r.top || y > r.bottom ? null : { getBoundingClientRect:() => ({ left:x - a, top:y - b, right:x + a, bottom:y + b, width:2 * a, height:2 * b }) }; };
const TB_TQ = { n:'dunk4', when:() => true, at:() => { const q = s => document.querySelector(s);
  if (q('#mission.on')) { const p = q('#mBox [data-dkind="4"] [data-dun="q"]'), c = q('#mBox [data-dk="4"]'), s = q('#mBox [data-dk="s"]'), b = q('#mBox [data-dkind] [data-dun="bk"]'); return p ? p.disabled ? [null, ''] : [p, '排進排程，輪到了我就去。'] : c ? [c, '點「荒地的古墓」。'] : s ? [s, '點「套裝副本」。'] : b ? [b, '點「選別的副本」。'] : [null, '']; }
  if (sheetT) return [null, '']; if (tbLooking()) return [tbEl(), '點這座石門。']; const b = $('bDun'); return [b && !b.hidden ? b : null, '點右上這個洞。']; } };
{ const p0 = tutPick; tutPick = function(){ const D = S && S.dun, W = D && D.tb; if (W && W.st === 1 && !offline && D.st !== 1 && !D.kl && !(D.wd && D.wd.st === 1) && dunLeadOk(4) && !tutHas('k', 'dunk4')) { const m = document.querySelector('#mission.on');
    if (!S.q && !(typeof LFE !== 'undefined' && LFE) && !$('tmenu') && !$('hmenu') && !(typeof DR !== 'undefined' && DR) && !document.querySelector('#thea, #end.on, #dying.on, #evp.on') && (!m || m.querySelector('#mBox :is([data-dk], [data-dkind])')) && !(qkOff() && !m && !tbLooking())) return TB_TQ; }
  return p0.apply(this, arguments); }; }

// ================= 待辦：等超過一週還沒去看 =================
function tbBell(){ const W = S.dun && S.dun.tb; return W && W.o == null && W.tk != null && dk() > W.tk && (!W.ask || dk() - (W.askD ?? dk()) >= 3 /* 叫過他，隔三週還沒去成：再列出來 */) && W.sk !== dk() && tbBase() ? ['', '荒地入口那堆沙怪怪的', 'tbQ', '', '問號'] : null; }
function tbAsk(){ const W = tbS(), h = H(); openPop(`<div class="dnp">${tbImg(2)}<div class="f16">${esc(h.name)}說，荒地入口那堆沙怪怪的。</div><button class="pb au qbtn" data-dnask="1">叫他去看看</button></div>`, '荒地的沙堆', IC('問號', 2), 0, 1);
  document.querySelector('#mBox [data-dnask]').onclick = () => { W.ask = 1; W.askD = dk(); closeMission(); const hr = hourOf(); if (!(tbSoon() && tbDay(h) && h.act !== 'hunt' && hr >= 7 && hr < 12 && tbHomeFree(h) && tbTrip(h))) toast(`${h.name}有空就去看看`); renderAll(); save(); }; }

// ================= 荒地地圖上的沙堆（還沒打開：沙堆裡露出兩截柱頭，點了沒反應；打開後：一座石門，晚上門口有一點亮） =================
let TB_LIT = null;
function tbLitCv(){ if (TB_LIT) return TB_LIT; const c = document.createElement('canvas'); c.width = 24; c.height = 26; const g = c.getContext('2d'), f = (k, x, y, w, h) => { g.fillStyle = k; g.fillRect(x, y, w, h); }; f('rgba(255,214,120,.16)', 0, 0, 24, 26); f('rgba(255,214,120,.2)', 4, 6, 16, 20); f('rgba(255,236,170,.22)', 8, 14, 8, 12); return TB_LIT = c; }
function tbMap(L, R){ if (TB_X + 60 < L || TB_X - 60 > R) return; const o = tbOpen(); TBA.ruinPut(ctx, o ? 1 : 0, TB_X, TB_Y); if (o && rfDark()) { const T = ctx.getTransform(), c = tbLitCv(); BLD_LIT.push([c, T.a * (TB_X - 12) + T.e, T.d * (TB_Y - 30) + T.f, 24 * T.a, 26 * T.d]); } }
const tbHit = (x, y, vw) => tbOpen() && vw === ZONES[2].map && Math.abs(x - TB_X) < 32 && y > TB_Y - 66 && y < TB_Y + 6;
// 小卡和翻頁卡的圖：沙堆或石門
const tbImg = (z = 1) => { const c = document.createElement('canvas'); c.width = 84; c.height = 64; c.getContext('2d').drawImage(TBA.ruin(tbOpen() ? 1 : 0), -13, -13); return `<img src="${c.toDataURL()}" width="${84 * z}" height="${64 * z}" alt="${tbOpen() ? '石門' : '沙堆'}" draggable="false" style="image-rendering:pixelated">`; };
const tbBossCv = () => { const s = TBA.king('idle', 'n', 0), c = document.createElement('canvas'); c.width = s.width - 12; c.height = s.height - 16; c.getContext('2d').drawImage(s, -6, -16); return c; };
