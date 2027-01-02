// §A4 §A1-3　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · bye.js：v21.56（開發者 12/13「可以」「繼續」，草圖 docs/草圖/草圖_過世的信和墓園.jpg）
// 熟面孔（鐵匠、酒館老闆、櫃台、祭司、村長、記者）老了：先走來事務所門口找你道別、介紹接手的人 → 退下來住村裡 → 過一陣子才過世，收到一封信 → 要不要帶勇者去墓園送他
// 道別時交情很好的託你一件小事（每人固定一件）、還不錯的說「路過陪我坐一下」；沒做到不扣分
// S.byeV 等著道別的那位、S.byeT 答應他們的事、S.byeL 還沒拆的信、S.graveGo 約好要去送的那位
'use strict';
const BYE_RET = { chen:66, tao:64, guild:55, priest:70, mayor:70, reporter:60, gmaster:76, merboss:72 };
const BYE = {
  merboss:{ hi:['老闆，今天不談價錢。……我的生意，要交給家裡的年輕人了。', '老闆，商會我做到今天。先來跟你說一聲，不收錢。', '商會換人了。帳都清好了，來跟您說一聲。'],
    old:'我賣過會走的鐘、會唱歌的茶壺。就是沒賣過你那種，不會老的方法。', intro:'這是{s}，我家的。帽子有點大，頭會慢慢長到剛好。', succ:'您好！價錢可以談！……啊，這句是不是不能先說？',
    ask:'我的舊算盤忘了給他。直接給，他會哭。你哪天經過，幫我拿給他，好嗎？', end:'王都太吵了，我搬來村子住。這裡一早只有雞在喊價。',
    q:'您找我？……咦，這個算盤是……', o:['把算盤拿給他', '今天先不拿'], r:'少一顆珠子的那個……我小時候弄丟的。原來還留著。', thx:'聽說他沒哭。……他寫信跟我說他沒哭，紙上濕了一塊。', last:['欠我的都不用還了。{h}的那份，本來就沒記。', '貨到了，人也到了。今天是好日子。'],
    hero:['他說過，說好的事不能改。我也會照做。', '他每次都嫌我包得醜。……現在沒人教我打結了。', '他的帽子裡真的可以放三顆蘋果！我們試過！', '他讓我坐在貨箱上睡覺。別人都不行的。', '我怕弄壞他的貨，他就先摔一個給我看，說沒關係。', '我殺價從來沒贏過他！……讓我贏一次再走嘛。'] },
  gmaster:{ hi:['老闆，坐。……今天不是談委託。我這個公會長，做到今天。', '老闆，公會我要交給別人了。先來跟你說一聲。', '公會長換人了，來跟您說一聲。'],
    old:'我每天數牆上的名牌，數了一輩子。你帶的那幾塊，我都記得放在哪。', intro:'這是{s}，數名牌不會數錯。這就夠了。', succ:'您好。危險的委託，我會先自己去看過。',
    ask:'每年都要有人把牆上的名牌擦一遍。我的手抬不高了，你幫我擦一塊好嗎？一年一塊就好。', end:'我還是會坐在公會門口。習慣了，改不掉。',
    q:'擦名牌的布準備好了。您要擦一塊嗎？', o:['幫{n}擦一塊', '今天先不擦'], r:'好。最高的那塊，我幫您扶椅子。', thx:'我經過的時候看了一眼。擦得很亮。', gone:'（你把一塊名牌擦亮了。上面映著你的臉。）', year:1, last:['門不用關。還有人沒回來。', '名牌數好了，一塊都沒少。'],
    hero:['他每次都在門口等。我現在走過那裡，還是會先看一眼。', '誰要他等啊。……今天門口好空。', '他說我開門像打雷！……我今天有輕輕開。', '他每次都說「坐」。……我每次都坐了。', '我怕危險的委託，他就先去看過，再畫地圖給我。', '他從來不笑我的笑話！……可是他都有聽完。'] },
  chen:{ hi:['老闆，我來跟你說一聲。鎚子越來越重了……不對，是我的手越來越輕了。', '老闆，在忙嗎？我要把鋪子交出去了，先來跟你說。', '我要退休了。以後打鐵的事，找新來的。'],
    old:'你第一次來買劍的時候，就是這張臉。我的臉倒是換了好幾張。', intro:'這是{s}，手很穩，脾氣比我好。比我好一點點而已。', succ:'您好！我會小心，不會把劍打彎的！',
    ask:'有件小事拜託你。哪天經過，誇他一句。我自己說不出口。', end:'我還住在村子裡。聽到鎚子聲不對，我會過去唸人。',
    q:'今天打的，您看看……會不會太醜？', o:['誇他一句', '今天先不看'], r:'真的嗎！……我要拿去給前輩看！', thx:'聽說你誇他了。他高興到把鎚子放錯邊。謝了。', last:['跟老闆說一聲，我先走一步。{h}的武器，我都磨好了。', '鎚子給你。別弄丟。'],
    hero:['他每次都說我握得太緊。我現在會鬆開一指。', '那個人很囉嗦。……以後沒人念我了。', '他每次都多幫我敲兩下，說是送的！……我都還沒謝他。', '他打的東西很耐用。……比他自己耐用。這樣不公平。', '他總說我拿武器會抖。……現在不抖了，他看不到。', '他打鐵的聲音，我以前都跟著拍手。……現在好安靜。'] },
  tao:{ hi:['老闆，今天不是來要酒錢的。……我要把酒館交出去了。', '跟你說一聲，酒館我要交給別人顧了。', '酒館換人顧了。以前的帳還是要付喔。'],
    old:'你常坐的那張椅子，我換過三次了。坐的人一次都沒換過。', intro:'這是{s}，記性很好，誰欠酒錢都記得。', succ:'您好，第一杯算我的！第二杯就不算了。',
    ask:'剛接手最怕沒人來。這陣子你帶{h}去吃一次飯，好不好？', end:'以後換我坐外面，讓別人端給我。想到就開心。',
    q:'今天還沒什麼客人……您晚上要不要帶{h}來吃飯？', o:['晚上帶{h}來', '今天先不用'], r:'好！我把最大的那張桌子擦乾淨！', thx:'你們去了，他開心到多煮了一鍋。那一鍋現在我在吃。', last:['老闆那桌的帳不用收了。他會再來，叫他多坐一下。', '湯記得關火。'],
    hero:['他盛飯從來不問，就盛滿。我每一次都有吃完。', '每次都盛那麼多，誰吃得完。……我都吃完了。', '他煮的湯最好喝了！我以後喝不到了……', '我在他店裡睡著過好多次。每次醒來，身上都有一條毯子。', '我怕黑，他就把角落的燈留給我。……今晚沒人留了。', '我講的笑話，只有他每次都笑。……我今天，先不講了。'] },
  guild:{ hi:['老闆，這是我最後一次幫你排委託了。……說出來才發現，有點捨不得。', '老闆，櫃台我做到今天。以後的委託換人幫你排。', '您好，櫃台要換人了，來跟您說一聲。'],
    old:'我剛來的時候，你還教我怎麼看委託單。現在我都要看不清楚字了，你還是一樣。', intro:'這是{s}，字寫得比我漂亮。', succ:'請多多指教！委託我會看三遍再給您！',
    ask:'他剛開始一定會排錯一次。到時候別罵他，好嗎？我第一次排錯，你也沒有罵我。', end:'我還是會來公會喝茶。坐另外一邊的椅子。',
    q:'對不起！我把兩張委託的日期寫反了……', o:['跟他說沒關係', '先不說話'], r:'謝謝您……我以後看四遍！', thx:'他說你沒有罵他。跟以前一樣，真好。', last:['跟老闆說，他的委託，我都排在最上面。', '委託排好了，今天可以早點下班。'],
    hero:['他每次都說「平安回來」。我數過，每次都有做到。', '字寫那麼漂亮幹嘛。……那些紙，我都留著。', '他會偷偷塞餅乾給我！別人都沒有！', '他知道我懶，都把遠的委託排在後面。……謝了。', '我怕跟陌生人講話，他都先開口問我。……以後要找誰。', '他蓋章好用力，我都說櫃台在打雷。……他會笑。'] },
  priest:{ hi:['願女神保佑你。我今天來，是想親口跟你說再見。……只是從神殿退下來，別緊張。', '願女神保佑你。神殿我要交給年輕人了。', '願女神保佑你。神殿換人了，來跟你說一聲。'],
    old:'我替村子裡很多人祈禱過。只有你，我每年說一樣的話，你每年長一樣。', intro:'這是{s}，聲音很好聽，祈禱的時候不會睡著。', succ:'願女神保佑您。……我真的不會睡著。',
    ask:'我每年都會幫遠行的人點一盞燈。以後我走不動了，你幫我點好嗎？一年一盞就好。', end:'我會住在村子裡。終於可以睡到太陽出來了。',
    q:'燈都準備好了。您要點一盞嗎？', o:['幫{n}點一盞燈', '今天先不點'], r:'好，我放在最前面。', thx:'我從窗戶看到了。今年的燈很亮。', gone:'（你點了一盞燈。火晃了一下，又站直了。）', year:1, last:['別難過，我只是先去跟女神說一聲，村子很好。', '燈還亮著嗎？那就好。'],
    hero:['他幫我祈禱過很多次。今天換我，照他的順序。', '那時候還跟他頂嘴。……現在想再聽他說一次。', '他祈禱好長，我每次都餓到肚子叫！他都假裝沒聽到。', '我在神殿睡著，他都不叫我。他說睡著也算祈禱。', '我怕神殿太安靜，他就一直翻書，讓我聽聲音。', '我學他走路，他還教我學得更像。……那個人啊。'] },
  mayor:{ hi:['老闆啊，我這個村長做到今天。想了想，第一個要跟你說。', '老闆，村長我不做了。年紀到了，該換人了。', '村長換人了。以後有事找新的。'],
    old:'村子裡的人換了好幾次，就你還在。有你在，我走路都比較安心。', intro:'這是{s}，開會比我準時，話也比我少。', succ:'以後村子的事，還請您多幫忙。',
    ask:'每年秋天的慶典，我都坐第一排。以後也幫我留個位子，好不好？', end:'不用開會了。我要回家睡午覺，睡到晚飯。',
    q:'慶典的位子快排滿了。第一排要留給誰嗎？', o:['留一個給{n}', '今年不用'], r:'好，第一排中間。我寫上名字。', thx:'我坐到了，第一排！看得好清楚。就是鼓太大聲。', gone:'（慶典那天，第一排中間空著一個位子。你知道那是誰的。）', year:1, mo:8, last:['有老闆在，村子就在。我可以放心睡了。', '會開完了嗎？開完就好。'],
    hero:['他說有我在，村子就安全。這件事，我會繼續做。', '每年都叫我上台，煩死了。……今年沒人叫了。', '他說話好長！……現在我願意再聽一次，聽完。', '他開會我都在睡覺。他有看到，可是沒說。', '我不敢在會上舉手，他都說「後面那位也點頭了」。', '他演講很長，我都在底下幫他打拍子。……他有發現喔。'] },
  reporter:{ hi:['老闆，頭條！……我要退休了。這則不登，只跟你說。', '老闆，我不跑新聞了，腳跑不動了。', '週報換人跑了，來打個招呼。'],
    old:'我寫過你好多次，照片從來不用換。大家還以為我偷懶。', intro:'這是{s}，跑得比我快，寫字也比我快。就是標題太長。', succ:'您好！請問您對前輩退休有什麼想法？……啊，我先記下來。',
    ask:'這是我寫你們的第一篇，你幫我留著。哪天拿給他看看，讓他知道以前也有人這樣寫。', end:'以後不用趕稿了。明天第一件事，就是睡過頭。',
    q:'前輩說，您那邊有他寫你們的第一篇報導？', o:['拿給他看', '改天再說'], r:'標題只有四個字……好厲害。我要重寫我的。', thx:'他跑來問我，怎麼把標題寫短。我教了他一個下午。', last:['幫我改一下標題。不要寫過世，寫下班。', '稿子交了嗎？交了就好。'],
    hero:['他寫的我比我勇敢。我還在學，學到跟他寫的一樣。', '寫得那麼誇張。……我每一篇都剪下來了。', '他寫過我一天吃了七碗！……是八碗啦，他幫我少寫一碗。', '他寫我「看起來很有精神」。那天我根本沒睡。他人真好。', '他問我話都會先等我想好。他寫的我，沒有結巴。', '他連我不好笑的笑話都寫進去。……還想講給他聽。'] } };
const BYE_ANY = ['墓碑我擦乾淨了。你的份，我會一起做。', '我才不會哭給你看。……再待一下就走。', '我帶了他愛吃的來！……我沒有偷吃，真的！', '我不太會說話。……就是，來看看你。', '我、我來看你了。這裡不可怕，我知道你在。', '跟你打個招呼。……今天的笑話，下次再說。'];
const BYE_YES = '好，我記著', BYE_NO = '我不敢保證';
meV({ [BYE_YES]:['好！我一定記著！', '好，我記著喔，你放心。', '好。我記著。', '好……我寫在手上。'], [BYE_NO]:['我會盡力！但我不敢保證！', '我不敢保證耶……對不起喔。', '我不敢保證。', '我不敢保證……我很會忘記……'] });
const byeFill = (t, o) => String(t).replace(/\{n\}/g, (o && o.n) || '').replace(/\{s\}/g, (o && o.s) || '').replace(/\{h\}/g, H().name);
const byeRid = r => String(r.id).split('_')[0];
const byeP = n => ({ id:n.id, seed:n.seed, name:n.name, sex:n.sex, age:n.age, _cloth:n._cloth, role:n.role, title:n.title });

// 台詞裡寫死的名字（老葛、小莎……）：那個位子換人之後，換成現在的人。講退休那位的句子不換（vcEv 那種、或句子裡有「退休的」）
const BYE_NM = { 老葛:'chen', 小莎:'tao', 小琪:'guild', 茵祭司:'priest', 老霍:'mayor', 阿柯:'reporter', 老倫:'gmaster' };
function byeNm(t){ if (typeof t !== 'string' || VC_Q || !S || !S.npcs || !H() || /退休的|以前|如果還在|為了救|舊劍|過世/.test(t)) return t;   // 講往事、懷念的不換
  for (const k in BYE_NM) { if (!t.includes(k)) continue; const n = npc(BYE_NM[k]); if (!n || n.name === k || H().name === k || (H().child && H().child.name === k) || (S.wall || []).some(w => w.name === k) || S.npcs.some(x => x.alive && x.name === k)) continue; t = t.split(k).join(n.name); }
  return t; }

// ---------- 每個月：誰到了年紀、誰過世（sim.js npcLifeTick） ----------
function byeMonth(h){
  if (!S.byeV && S.day - (S.byeAt ?? -99) >= 3) { const n = Object.keys(BYE_RET).map(npc).filter(n => n && n.alive && n.id !== h.partner && n.age >= BYE_RET[n.id] && !gmKeep(n)).sort((a, b) => (b.age - BYE_RET[b.id]) - (a.age - BYE_RET[a.id]))[0]; if (n) S.byeV = { id:n.id }; }
  const R = S.npcs.filter(r => r.gone === 'retired' && BYE_RET[byeRid(r)] && !r.byeL);
  R.forEach(r => { if (r.dieAt == null) r.dieAt = S.day + ri(4, 12); });   // 舊存檔裡已經退休的
  if (offline || !funeralOk()) return; const r = R.filter(r => r.dieAt <= S.day).sort((a, b) => a.dieAt - b.dieAt)[0]; if (!r) return;
  S.fnAt = S.day; if (r.aff >= 25 || famParent(h, r.id)) { r.byeL = 1; byeLetter(r.id); } else { r.gone = 'dead'; r.diedAt = S.day; VC_Q = 1; try { news('', `退休的${r.name}過世了`, true); } finally { VC_Q = 0; } } }
function byeLetter(id){ S.byeL = S.byeL || []; if (!S.byeL.some(x => x.id === id)) S.byeL.push({ id, d:S.day }); }

// ---------- 現在能不能打斷：沒有別的畫面、沒有問題在等 ----------
const byeFree = pz => !!S && !offline && !(typeof cpyHold === 'function' && cpyHold()) /* §I2-11「存好了」開著 */ && !(typeof apHold === 'function' && apHold()) /* §K3-1-4 正冒「！」：別的先等 */ && !S.agOut && (pz || !S.paused) && !DR && !S.q && !S.bq && !(S.qq || []).some(q => !qAway(q)) && !sheetT && !document.querySelector('#mission.on, #thea, #end.on, #dying.on, #evp.on, #tmenu') && !$('app').classList.contains('chatx') && H() && !['dead', 'retired', 'left', 'dying'].includes(H().act);
// §J5-序 過世的信要等的（方絢 12/24 選「照順序表改」）：武鬥大會比完、看完結果卡；拍賣會結束；王都的演出、趕路、人生大事演完；剛關掉卡片、剛答完題隔 6 秒。信留在 S.byeL，等到下一個早上 8 點～下午 4 點再來
const byeFar = L => cbOpen() && cbFar(H()) && !cbMe() && dk() - (L.w = L.w ?? dk()) < 2;   // 他還在王都：等他回村子，最多等兩週（你們一起住王都時不用等）
const byeHold = () => !!(S.tourShow || S.tourRep /* 離線時比完，結果還沒看 */ || S.tour && S.tour.y === curY() && (S.tour.wait || S.tour.due != null) || S.aucW === dk() || CBS || ROADV || LFE || TS || AB_ON || document.querySelector('#mission.on .flipc, #pop.on') /* 新功能卡、小卡先看完（方絢 12/24）；關掉後內容還留在頁面上，要連 #mission.on 一起看 */ || cnBusy() && hourOf() < 13 || defLive() /* §D6-4：守村打完、結果演完再來 */) || popHold() || popBusy() || !!S.byeL[0] && byeFar(S.byeL[0]);
// 來道別的那位：8:30～20:30 走到事務所門口等你
// §F3-發-長：他的故事講到一半，先不退休（故事裡還是他）；最多等到 85 歲
const gmKeep = n => { const P = GMP[n.id], s = P && stvMe(P.story); return !!s && (s.ch > 0 || !!s.op || !!s.bk) && (s.ch < STV_N[P.story] || !!s.bk) && n.age < 85; };
const byeOK = n => !!n && n.alive && n.id !== H().partner && n.age >= BYE_RET[n.id] && !gmKeep(n);
function byeWait(){ const v = S && S.byeV; if (!v || offline || !H()) return null; const n = npc(v.id), hr = hourOf(); return byeOK(n) && hr >= 8.5 && hr < 20.5 && !((n.sick || 0) > dk()) && !S.agOut && !(typeof cbMe === 'function' && cbMe()) && !guestIds().includes(n.id) ? n : null; }   // v21.58：在村口迎接、陪勇者聊天、演委託的時候不算在門口
const byeSpot = () => bsOn() && BS.st === 'in' && BS.g === 'clinic' ? 'clinic' : 'office';   // §D4-2d：你在診所陪他，就到診所門口等你
const byeAtDoor = n => { const p = n && vilPos.get(n.id); if (n && hourOf() > 9.5 && performance.now() - ((p && p.sT) || 0) > 1500) return true;   /* 現在沒在看村子：他早就走到了 */ return !!p && (p.t || 0) === (VT[byeSpot()] || 0) && Math.abs(p.x - (VD[byeSpot()] + 18)) < 6; };
// 地圖 drawVillage：這位村民現在該走去哪（別層先走階梯）；n＝村民、p＝他的位置、home＝平常站的地方、myT＝那是第幾層
let BYE_HOME = null;   // 剛道別完的那位：當天晚一點才回家，從事務所門口走回去（不放進存檔）
function byeWalk(n, p, home, myT){ const w = byeWait(), t = performance.now(), gap = t - (p.sT || 0) > 1500; p.sT = t; if (w && w.id === n.id) { p.byeB = 1; if (gap && hourOf() > 9.5) { p.t = VT[byeSpot()] || 0; p.x = p.tx = VD[byeSpot()] + 18; p.cl = null; p.y = p.ty = V_WALK; }   /* 樓梯走到一半的也收掉，不然會多下一層，整個畫面停住。剛剛沒在看村子：他早就走到了 */ return { door:VD[byeSpot()] + 18, t:VT[byeSpot()] || 0, stay:1 }; }
  if (p.byeB) { if ((p.t || 0) === myT) { p.byeB = 0; p.tx = home; return null; } return { door:home, t:myT, stay:1 }; } return null; }
// 頭上的「？」（跟勇者的「？」同一個意思：點了才談）、答應的事能做時那棟上面的小黃點
const BYE_B = { chen:'smith', tao:'tavern', guild:'guild', priest:'temple', mayor:'mayor', gmaster:'guild', merboss:'station' };
function byeMap(now){ try {
    const n = byeWait(); if (n && vilPos.get(n.id) && byeAtDoor(n)) { const p = vilPos.get(n.id), x = Math.round(p.x), y = Math.round(p.y + VOFF[p.t || 0]) - 46 - (Math.floor(now / 400) % 4 === 0 ? 2 : 0);
      ctx.fillStyle = '#3f2631'; ctx.fillRect(x - 10, y + 1, 20, 18); ctx.fillRect(x - 9, y, 18, 20); ctx.fillRect(x - 3, y + 20, 6, 3); ctx.fillStyle = '#ffd23f'; ctx.fillRect(x - 8, y + 2, 16, 16);
      [[-3, 5, 6, 2], [-5, 6, 2, 3], [3, 6, 2, 3], [1, 9, 2, 2], [-1, 10, 2, 3], [-1, 14, 2, 2]].forEach(([a, b, w, hh]) => { ctx.fillStyle = '#3b2616'; ctx.fillRect(x + a, y + b, w, hh); });
      vilHits.push({ r:[x - 14, y - 4, 28, 52], k:'bye' }); }
    (S.byeT || []).forEach(T => { if (!BYE_B[T.id] || !byeCan(T)) return; const b = VSLOTS.find(b => b.k === BYE_B[T.id]); if (!b || !b.r) return; const x = Math.round(b.r[0] + b.r[2] / 2) - 4, y = Math.round(b.r[1]) - 11;
      ctx.fillStyle = '#3f2631'; ctx.fillRect(x + 1, y, 6, 8); ctx.fillRect(x, y + 1, 8, 6); ctx.fillStyle = '#ffd23f'; ctx.fillRect(x + 2, y + 2, 4, 4); vilHits.push({ r:[x - 6, y - 6, 20, 20], k:'byeT', i:T.id }); });
    { const T = (S.byeT || []).find(T => T.id === 'reporter' && byeCan(T)), p = T && VC_OUT.has('reporter') && vilPos.get('reporter'); if (p) { const x = Math.round(p.x) - 4, y = Math.round(p.y + VOFF[p.t || 0]) - 44; ctx.fillStyle = '#3f2631'; ctx.fillRect(x + 1, y, 6, 8); ctx.fillRect(x, y + 1, 8, 6); ctx.fillStyle = '#ffd23f'; ctx.fillRect(x + 2, y + 2, 4, 4); } }   // 記者沒有自己的房子，小黃點在他頭上
  } catch (e) { if (!scnErr++) console.error(e); } }

// ---------- 整個畫面的場景：上面畫面、下面一句話，點一下換下一句 ----------
let BYS = null;
function byeScene(o){   // o：draw(g, W, Hh, now, 第幾句)、steps:[{ p 說話的人（沒有＝旁白）, t }]、opts:[字]、pick(i)→接著演的 steps、end()
  const e = $('evp'); e.className = e.className.replace(/\bbylt\b/, '').trim(); e.innerHTML = '<div class="bys"><canvas></canvas><div class="byw"><div class="byo"></div><div class="byx"><b></b><div></div><small>點一下繼續 ▾</small></div></div></div>';
  e.scrollTop = 0; e.onclick = null; e.classList.add('on'); const was = S.paused; S.paused = true; BYS = { o, st:0, c:e.querySelector('canvas'), was };
  const tx = e.querySelector('.byx'), op = e.querySelector('.byo'); let L = o.steps.slice(), k = -1, lock = 0, asked = 0;
  const close = () => { e.querySelector('.bys').onclick = null; e.classList.remove('on'); e.innerHTML = ''; S.paused = was; BYS = null; try { o.end && o.end(); } catch (x) { console.error(x); } save(); renderAll(); };
  let TY = null; const type = (s, el) => { const P = tonePlan(s.t, s.p || null, { nar:!s.p, tn:s.tn, hint:'sad', cap:6000 }), D = toneDom(el, P), t0 = performance.now(), R = TY = { D }; let n0 = 0; const f = () => { if (TY !== R || !el.isConnected) return; const ms = performance.now() - t0, n = D.upd(ms); if (n > n0) { n0 = n; if (s.p) toneTalk(P, n - 1, s.p); } if (ms >= P.ms) { TY = null; D.all(); return; } requestAnimationFrame(f); }; f(); };   // §K總-10-11 字照語氣一個一個出來
  const next = () => { if (performance.now() < lock) return; if (TY) { const R = TY; TY = null; R.D.all(); lock = performance.now() + 200; return; } lock = performance.now() + 300; k++;
    if (k >= L.length) { if (o.opts && !asked) { asked = 1; tx.querySelector('small').textContent = ''; op.innerHTML = o.opts.map((t, i) => `<button class="pb${i ? '' : ' au'}" data-i="${i}">${esc(t)}</button>`).join('');
        op.querySelectorAll('button').forEach(b => b.onclick = v => { v.stopPropagation(); if (TY) { const R = TY; TY = null; R.D.all(); }   /* 問句還沒打完就選了：直接接他的回答 */ op.innerHTML = ''; addMsg('me', meSay(o.opts[+b.dataset.i])); L = o.pick(+b.dataset.i) || []; k = -1; lock = 0; next(); }); return; }
      if (asked && op.innerHTML) return; return close(); }
    const s = L[k]; if (s.st != null) BYS.st = s.st; tx.querySelector('b').textContent = s.p ? s.p.name : ''; tx.querySelector('b').style.display = s.p ? '' : 'none'; type(s, tx.querySelector('div')); tx.querySelector('small').textContent = o.opts && !asked && k === L.length - 1 ? '' : '點一下繼續 ▾';
    if (s.p) { if (s.p === H()) addMsg('hero', s.t); else npcMsg({ n:s.p.name, id:s.p.id, s:s.p.sex, a:s.p.age }, s.t); }
    if (o.opts && !asked && k === L.length - 1) { lock = 0; const R = TY; TY = null; next(); TY = R; } };   // 問句和選項一起出來
  e.querySelector('.bys').onclick = next; next(); requestAnimationFrame(byeLoop); }
function byeLoop(now){ const B = BYS; if (!B || !B.c.isConnected) return; const c = B.c, W = 100, r = c.clientWidth ? c.clientHeight / c.clientWidth : 2, Hh = Math.max(70, Math.round(W * r)), K = 4;
  if (c.width !== W * K || c.height !== Hh * K) { c.width = W * K; c.height = Hh * K; }
  const g = c.getContext('2d'); g.setTransform(K, 0, 0, K, 0, 0); g.imageSmoothingEnabled = false; g.clearRect(0, 0, W, Hh);
  try { B.o.draw(g, W, Hh, now, B.st); } catch (e) { console.error(e); return; } requestAnimationFrame(byeLoop); }
const bySp = (g, p, x, y, now, o) => { if (p) drawSprite(g, p, x, y, false, now, { moving:false, noEmo:true, ...(o || {}) }); };
// 診所裡（§D4-2d 你正在陪他，道別就在床邊）：房間、病床、躺著的他都跟大畫面同一間
let BYE_CL = 0;   // 這場道別在診所（byeTalk 開場時記下）
function byeClin(g, W, Hh, now){ const fy = Math.round(Hh * .58), by = fy + 4 - 54, h = H(); haR(g, 0, 0, W, fy, '#a9dcc4'); g.drawImage(rmCv('clinic'), 0, by); haFloor(g, W, Hh, fy + 4, '#cfe0e4', '#b4cad2');
  const rm = (n, x, y) => { const c = haRoom(n); if (c) g.drawImage(c, x, by + y - c.height); }; rm('cross', 60, 23); rm('bed_clinic', 8, 48); g.save(); g.translate(0, by); drawSprite(g, h, 18, 37, true, now, { moving:false, noEmo:true, expr:'sick' }); g.restore(); rm('blk_clinic', 19, 42); }
// 事務所裡（道別）
function byeOffice(g, W, Hh, now, A, B){ if (BYE_CL) { const y = Math.round(Hh * .58) + 12; byeClin(g, W, Hh, now); if (A || B) { bySp(g, bossP(), 22, y, now); bySp(g, A, 58, y, now, { left:true }); bySp(g, B, 80, y + 1, now, { left:true }); } return; } const fy = Math.round(Hh * .58), bg = haRoom('my_office'), bh = bg ? bg.height * W / bg.width : 54;
  haR(g, 0, 0, W, fy, '#c8a878'); if (bg) { const by = Math.round(fy + 4 - bh); if (by > 0) g.drawImage(bg, 0, 0, bg.width, 1, 0, 0, W, by + 1); g.drawImage(bg, 0, by, W, bh); }
  haFloor(g, W, Hh, fy + 4, '#8a5a3c', '#6a4430'); bySp(g, bossP(), 22, fy + 12, now); bySp(g, A, 58, fy + 12, now, { left:true }); bySp(g, B, 80, fy + 13, now, { left:true }); }
// 傍晚的墓園：st 0＝剛到（勇者手上拿著花）、1＝花放在墓前
const BY_PINE = ['....g....', '...ggg...', '...ggg...', '..ggggg..', '..ggggg..', '.ggggggg.', '.ggggggg.', 'ggggggggg', 'ggggggggg', '...ttt...', '...ttt...'], BY_FL = ['.r.y.', 'rrryy', '.r.y.', '.g.g.', '..g..'],
  BY_ST = ['...gggggggg...', '..gggggggggg..', '.gggggggggggg.', '.gggggggggggg.', '.ggglllllgggg.', '.gggggggggggg.', '.gggllllllggg.', '.gggggggggggg.', '.gggggggggggg.', '.gggggggggggg.', '.gggggggggggg.', 'dddddddddddddd', 'dddddddddddddd'];
function byeItem(id){ return id === 'chen' ? haSpr('byHam', ['hhhhh', 'hhhhh', '..t..', '..t..', '..t..', '..t..'], { h:'#9aa4b0', t:'#9a6a44' }) : id === 'mayor' ? haSpr('byCane', ['.tt.', 't..t', 't...', 't...', 't...', 't...', 't...'], { t:'#9a6a44' }) : id === 'tao' ? haSpr('mug', HA_P.mug, HA_C.mug) : id === 'merboss' ? haSpr('byAba', ['tttttttt', 't.r..r.t', 'trrttrrt', 'tr.rr.rt', 'tttttttt'], { t:'#9a6a44', r:'#4a2a5a' }) : id === 'gmaster' ? haSpr('byCap', ['..bbbb..', '..blbb..', '..yyyy..', 'bbbbbbbb'], { b:'#4f7eb4', l:'#8fb4dc', y:'#f2c14e' }) : id === 'priest' ? haSpr('byLamp', ['..y..', '.yyy.', '.yyy.', 'ooooo', '.ooo.'], { y:'#ffd87a', o:'#9a6a44' }) : id === 'guild' || id === 'reporter' ? haSpr('byPap', ['wwwwww', 'wllllw', 'wwwwww', 'wllllw', 'wwwwww'], { w:'#f8f4e8', l:'#8b9bb4' }) : null; }
function byeGrave(g, W, Hh, now, st, o){ const hr = hourOf(), dn = hr >= 19 || hr < 5.5 ? 1 : 0 /* 天黑了才到墓園：夜空、整片壓暗、墓碑前點一盞燈 */, fy = Math.round(Hh * .66), hz = fy - 46, wet = ['rain', 'storm'].includes(S.weather), sn = S.weather === 'snow', gr = sn ? '#dfe6ee' : '#6a9a52';
  haSky(g, W, hz, dn ? (wet ? ['#1a2133', '#20293d', '#283248', '#303b52'] : ['#141a33', '#18203d', '#1d2748', '#243055']) : wet ? ['#5d6b80', '#66768a', '#708194', '#7a8b9c'] : ['#6a6a9a', '#7a729d', '#8a7aa0', '#9f839e', '#b48a9c', '#c69294', '#d89a8c', '#e4a788', '#f0b484', '#f8cc94']);
  if (dn) { if (!wet && !sn) { haStars(g, W, hz * .7, now); haMoon(g, W * .76, 40); } } else if (!wet) { haSun(g, W * .72, hz - 4); [[6, .2, 26], [44, .36, 22], [70, .12, 20]].forEach(([x, y, w], i) => { const X = Math.round((x + now / 2600 * (i + 1)) % (W + 30)) - 20, Y = Math.round(hz * y) + 6; haR(g, X, Y, w, 4, '#e8b8a8'); haR(g, X + 5, Y - 3, w - 12, 3, '#e8b8a8'); }); }
  haR(g, 0, hz - 10, W, 10, '#7a7a8a'); for (let x = 0; x < W; x += 14) haR(g, x, hz - 15 + (x * 7 % 6), 12, 6, '#7a7a8a');
  haR(g, 0, hz - 4, W, 5, sn ? '#b8c8c8' : '#5a7a5a'); [7, 25, 92].forEach((x, i) => haPut(g, haSpr('byPine', BY_PINE, { g:'#3f6a48', t:'#6a4a30' }), x, hz + 2 - i % 2));
  haGround(g, W, Hh, hz, gr, sn ? '#f4f8fc' : '#84b062', sn ? '#c8d4e0' : '#5a8a46'); for (let x = 2; x < W; x += 12) { haR(g, x - 1, hz + 1, 5, 10, HA_INK); haR(g, x, hz + 2, 3, 8, '#c8a878'); } haR(g, 0, hz + 3, W, 4, HA_INK); haR(g, 0, hz + 4, W, 2, '#c8a878');
  haR(g, 0, fy - 8, W, 12, sn ? '#eef2f6' : '#d8c090'); const fl = haSpr('byFl', BY_FL, { r:'#ff8fa8', y:'#f7e08a', g:'#5a9a4e' }), f2 = haSpr('byFl2', BY_FL, { r:'#ffffff', y:'#8ec8f0', g:'#5a9a4e' });
  haPut(g, haP('cross', 'stone'), 8, fy - 20); haPut(g, haSpr('stone', HA_P.stone, HA_C.stone), 30, fy - 20); haPut(g, f2, 30, fy - 16);
  haPut(g, haSpr('byStone', BY_ST, { g:'#c8c4bc', l:'#7a766e', d:'#8a6a4a' }), 62, fy - 13); const it = byeItem(o.id); if (it) haPut(g, it, 79, fy - 11);
  if (st) haPut(g, fl, 57, fy - 10); haPut(g, f2, 66, fy - 10);
  if (dn) haR(g, 0, hz - 16, W, Hh - hz + 16, 'rgba(18,24,58,.42)');
  if (dn) { const LX = 74, LY = fy + 1, fk = Math.sin(now / 170) > .2 ? 1 : 0; g.fillStyle = 'rgba(255,205,110,.13)'; for (const R of [15 + fk, 10]) { g.beginPath(); g.arc(LX, LY - 4, R, 0, 7); g.fill(); } haPut(g, haSpr('byLamp', ['.ttt.', 'tyyyt', 'tyoyt', 'tyyyt', 'ttttt'], { t:'#6a5a4a', y:'#ffd873', o:'#fff4c8' }), LX, LY); }
  bySp(g, o.host, 90, fy + 2, now, { left:true, expr:'sad' }); bySp(g, H(), st ? 46 : 32, fy + 2, now, { expr:'sad', armF:st ? 0 : 'out' }); bySp(g, bossP(), st ? 28 : 14, fy + 3, now); if (!st) { haPut(g, fl, 40, fy - 1); const [a, b] = flHandAt('out'); haR(g, 32 + a - 1, fy + 2 + b - 1, 2, 2, flSkin(H())); }
  if (wet) haRain(g, W, Hh, now); else if (sn) haSnow(g, W, Hh, now); }

// ---------- 道別 ----------
function byeTalk(){ const n = byeWait(); if (!n || !byeAtDoor(n)) return; if (!byeFree(1)) return toast('先回答眼前這件事，再去找他'); sprSeed(n); const B = BYE[n.id], c = SUCC[n.id], old = byeP(n), tier = n.aff >= 65 ? 0 : n.aff >= 40 ? 1 : 2, aff0 = n.aff, why = `${c.t}${n.name}退休了`;
  closeSheet(); VC_Q = 1; let nw; try { succeed(n, why, aff0); sprSeed(n); nw = byeP(n); } finally { VC_Q = 0; }
  const rid = old.rid = n.byeOld; delete n.byeOld; S.byeV = null; old.id = rid;
  { const p = vilPos.get(n.id); if (p) { if (performance.now() - (p.sT || 0) > 1500) { p.t = VT[byeSpot()] || 0; p.x = p.tx = VD[byeSpot()] + 18; p.cl = null; p.y = p.ty = V_WALK; }   /* 樓梯走到一半的也收掉，不然會多下一層，整個畫面停住。從左上那格談的：他們是從事務所門口離開 */ vilPos.set(rid, { ...p, x:p.x + 12, tx:p.x + 12, byeB:1, outT:null, a:1 }); p.byeB = 1; BYE_HOME = { id:rid, day:dk() }; } }
  if (tier < 2) S.byeO = { tier, id:n.id, rid, n:old.name }; S.byeAt = S.day; const F = { n:old.name, s:n.name }, f = t => byeFill(t, F);
  const st = [{ p:old, t:f(B.hi[tier]) }]; if (tier < 2) st.push({ p:old, t:f(B.old) }); st.push({ p:old, t:f(B.intro) }, { p:nw, t:f(B.succ) }); if (tier < 2) st.push({ p:old, t:tier ? '我沒什麼要交代的。你路過的時候，進來陪我坐一下就好。' : f(B.ask) }); else st.push({ p:old, t:f(B.end) });
  BYE_CL = byeSpot() === 'clinic' ? 1 : 0;
  byeScene({ draw:(g, W, Hh, now) => byeOffice(g, W, Hh, now, old, nw), end:() => { BYE_CL = 0; }, steps:st, opts:tier < 2 ? [BYE_YES, BYE_NO] : null,
    pick:i => { byeTake(i); return [{ p:old, t:i ? '沒關係，我就是說說。' : '嗯。你說好，就是會做到。' }, { p:old, t:f(B.end) }]; } }); }
function byeTake(i){ const O = S.byeO; S.byeO = null; if (O && !i) (S.byeT = S.byeT || []).push({ id:O.tier ? 'sit' : O.id, rid:O.rid, n:O.n, d:S.day, wk:dk() }); }
// 道別到一半關掉遊戲：回來把託付那句補問完
function byeAgain(){ const O = S.byeO, r = O && S.npcs.find(x => x.id === O.rid), n = O && npc(O.id); if (!r || !n || !BYE[O.id]) { S.byeO = null; return; } const old = { ...byeP(r), role:n.role }, nw = byeP(n), f = t => byeFill(t, { n:O.n, s:n.name });
  byeScene({ draw:(g, W, Hh, now) => byeOffice(g, W, Hh, now, old, nw), steps:[{ p:old, t:O.tier ? '我沒什麼要交代的。你路過的時候，進來陪我坐一下就好。' : f(BYE[O.id].ask) }], opts:[BYE_YES, BYE_NO], pick:i => { byeTake(i); return [{ p:old, t:i ? '沒關係，我就是說說。' : '嗯。你說好，就是會做到。' }, { p:old, t:f(BYE[O.id].end) }]; } }); }
// 每週看一次：來等你的先說一聲；等了六週都沒空，就留一張紙條，不讓後面的人一直等
function byeWeek(){ const v = S.byeV; if (!v) return; const n = npc(v.id); if (!byeOK(n)) { S.byeV = null; return; } if (v.wk == null) { v.wk = dk(); VC_Q = 1; try { sysSee(`（${SUCC[n.id].t}${n.name}有話想跟你說，白天會在事務所門口等你）`); } finally { VC_Q = 0; } return; }
  if (dk() - v.wk < 6 || BYS) return; const nm = n.name, B = BYE[n.id], a = n.aff; sprSeed(n); VC_Q = 1; try { succeed(n, `${SUCC[n.id].t}${nm}退休了`, a); sysSee(`（${nm}沒等到你，留了一張紙條：「${byeFill(B.end, { n:nm, s:n.name })}」）`); } finally { VC_Q = 0; } delete n.byeOld; S.byeV = null; S.byeAt = S.day; }
// 事情過了一週，他才來跟你說結果
function byeThx(T){ const r = S.npcs.find(x => x.id === T.rid), n = npc(T.id), B = BYE[T.id]; T.th = null; if (!B) return; VC_Q = 1; try { if (r && r.gone === 'retired') npcMsg({ n:r.name, id:r.id, s:r.sex, a:r.age }, byeFill(B.thx, { n:r.name, s:n && n.name })); else sysSee(B.gone || `（你答應${T.n}的事，做到了）`); } finally { VC_Q = 0; } S.byeT = S.byeT.filter(x => !x.ok || x.th != null); }
// ---------- 答應的事 ----------
const byeSucc = T => T.id !== 'sit' ? npc(T.id) : null;
function byeCan(T){ if (!S || offline || S.agOut || T.id === 'sit' || T.ok || (T.rest || 0) > dk() || dk() <= T.wk) return false; const n = npc(T.id), B = BYE[T.id], hr = hourOf(); if (!B || !n || !n.alive || (n.sick || 0) > dk() || hr < 8 || hr >= 21 || (S.byeV && S.byeV.id === T.id)) return false;
  if (B.year) return T.yr !== curY() && (T.yr == null && B.mo == null ? true : S.day % 12 === (B.mo ?? T.d % 12));
  return T.id === 'tao' ? vcTonight() : T.id === 'guild' ? dk() >= T.wk + 3 : true; }
function byeAsk(id){ const T = (S.byeT || []).find(x => x.id === id && byeCan(x)), n = T && npc(id); if (!T || !n) return; const B = BYE[id], f = t => byeFill(t, { n:T.n, s:n.name });
  const draw = (say, opts) => { openPop(`<div class="vcr vcx"><span class="vcf">${pimg(n)}</span><div class="vcm"><b>${esc(n.name)}</b><small>${esc(n.title)}</small><div>「${esc(say)}」</div></div></div>${opts ? `<div class="vco">${B.o.map((t, i) => `<button class="pb" data-byo="${i}">${esc(f(t))}</button>`).join('')}</div>` : ''}`, `${T.n}拜託的事`, '村子', 1, 1);
    $('mBox').querySelectorAll('[data-byo]').forEach(b => b.onclick = () => { if (T.ok || !byeCan(T)) return closeMission(); if (+b.dataset.byo) { T.rest = dk() + 2; draw('好，沒關係。'); return; }
      if (id === 'tao') { T.rest = dk() + 1; byeWith(); vcGo({ k:'tchat', id, nm:n.name, with:1, bye:1 }); } else byeDone(T); save(); renderAll(); draw(f(B.r)); }); };
  draw(f(B.q), 1); }
function byeDone(T){ const n = npc(T.id), B = BYE[T.id], first = !T.n1; T.n1 = 1; if (B && B.year) T.yr = curY(); else T.ok = 1;
  if (n && n.alive && T.id !== 'sit') n.aff = clamp(n.aff + (first ? 12 : 4), 0, 100); if (first) repAdd(2, '答應老朋友的事有做到');
  if (B) T.th = dk() + 1; }
const byeSat = rid => { const T = (S.byeT || []).find(x => x.id === 'sit' && x.rid === rid); if (T) { byeDone(T); S.byeT = S.byeT.filter(x => x !== T); } };   // 「路過陪我坐一下」（vcard.js）
const byeWith = () => { const h = H(); V.pan = null; V.look = null; h.withN = (h.withN || 0) + 1; (h.talked = h.talked || {}).with = S.day; };   // 陪他去也算陪過（life.js lzJoin 同一套）
// ---------- 信 ----------
function byeMail(){ const L = S.byeL && S.byeL[0]; if (!L) return; const r = S.npcs.find(x => x.id === L.id); if (!r) { S.byeL.shift(); return; } const h = H(), id = byeRid(r), B = r.byeL ? BYE[id] : null;
  if (r.gone === 'retired') { r.gone = 'dead'; r.diedAt = S.day; const c = r.aff >= 50 || famParent(h, r.id); /* §B7 爸媽照要好的人算 */ adj('mood', c ? -12 : -6); adj('stress', c ? 6 : 3); whyAdd('gone', c ? 18 : 9, r.name); if (c) { lifeShift(h, 'loss', r.name); logLife(`${r.name}過世了`); } remember('npcDied', { n:r.name }); if (S.byeT) S.byeT = S.byeT.filter(T => !(T.id === 'sit' && T.rid === r.id)); }
  const w = (B ? npc(id) : null) || [npc('priest'), npc('mayor'), npc('guild')].find(x => x && x.alive && x.id !== r.id) || null, wn = w && w.alive ? w.name : '神殿', F = { n:r.name, s:wn };
  const T = B ? [`${r.name}昨晚走了，走得很安靜。`, '他最後說的是：', `「${byeFill(B.last[r.aff >= 50 || famParent(h, r.id) ? 0 : 1], F)}」`, '這幾天傍晚，我們都在墓園。', '您要是能來送他，他會很高興。'] : [`這幾天傍晚，我們都在墓園送${r.name}。`, `${h.name}跟他這麼好，`, '要是能來，他會很高興。'];
  if (!L.m) { L.m = 1; VC_Q = 1; try { addMsg('ev', `${wn}寄來「${T.join('')}」`, '信'); S.msgs[S.msgs.length - 1].rd = 1; } finally { VC_Q = 0; } }
  const e = $('evp'); e.innerHTML = `<div class="byl"><div class="ltr"><div class="byh"><span class="byf">${pimg({ ...byeP(r), age:r.age })}</span><div><b>${esc(wn)}的信</b><small>${esc(/^退休/.test(r.title || '') ? r.title : B ? '退休的' + r.title : r.title || '')}${esc(r.name)}</small></div></div><div class="ltl">${esc(agName())}老闆：</div>${T.map(t => `<div class="ltl">${esc(t)}</div>`).join('')}<div class="ltl byr">${esc(wn)}</div></div><div class="byb"><button class="pb au">帶${esc(h.name)}去送他</button><button class="pb">這次不去</button></div></div>`;
  e.onclick = null; e.scrollTop = 0; e.classList.add('on', 'bylt'); const was = S.paused; S.paused = true; const done = go => { e.classList.remove('on', 'bylt'); e.innerHTML = ''; S.paused = was; S.byeL = S.byeL.filter(x => x !== L);
    if (go) { S.graveGo = { id:r.id, n:r.name, sid:B ? id : null, host:w && w.alive ? w.id : null, c:r.aff >= 50 || famParent(h, r.id) ? 1 : 0, until:dk() + 5, gen:S.gen || 1 }; S.bigQ = (S.bigQ || []).filter(x => !(x.no === 23 && x.ctx && x.ctx.v && x.ctx.v.人 === r.name)); byeGo(); } save(); renderAll(); };
  const b = e.querySelectorAll('.byb button'); b[0].onclick = () => done(1); b[1].onclick = () => done(0); }
// 約好要去送他：收工後你們一起走到墓園，到了才演；那晚去不成就下週再去
function byeGo(){ const G = S.graveGo; if (!G) return; if (dk() > G.until || G.gen !== (S.gen || 1)) { S.graveGo = null; VC_Q = 1; try { sysSee(`（這陣子太忙，沒能去墓園送${G.n}。你託人帶了一束花過去）`); } finally { VC_Q = 0; } return; }
  if (S.lz && S.lz.day === dk() && S.lz.k === 'grave') return; const w = H().lzWant; if (w && w.day === dk() && w.k === 'grave') return; if (vcTonight()) vcGo({ k:'grave', id:G.id, nm:G.n, with:1, talk:1 }); }
function byeGraveShow(){ const G = S.graveGo, h = H(), r = S.npcs.find(x => x.id === G.id), host = G.host && npc(G.host), B = G.sid && S.day - (h.joined ?? h.born ?? 0) >= 12 && BYE[G.sid], hp = host && host.alive ? byeP(host) : null; S.graveGo = null; byeWith();
  const st = []; if (hp) st.push({ p:hp, t:`你們來了。${G.n}要是看到，一定很高興。`, st:0 }); else st.push({ t:`（墓碑上刻著${G.n}的名字。）`, st:0 }); st.push({ t:`（${h.name}把花放在墓前，站了很久。）`, st:1 }, { p:h, t:B ? a6(B.hero, h) : a6(BYE_ANY, h), st:1 });
  VC_Q = 1; byeScene({ draw:(g, W, Hh, now, s) => byeGrave(g, W, Hh, now, s, { id:G.sid, host:hp }), steps:st, end:() => { VC_Q = 0; adj('mood', G.c ? 8 : 4); adj('stress', G.c ? -8 : -4); adj('trust', 2); logLife(`去墓園送了${G.n}`); } }); }
setInterval(() => { try { if (!S || offline || !H()) return; VC_Q = BYS ? VC_Q : 0; const hr = hourOf(); byeWeek(); if (S.byeO && byeFree()) return byeAgain();
    { const T = hr >= 9 && hr < 21 && (S.byeT || []).find(T => T.th != null && T.th <= dk()); if (T && byeFree()) byeThx(T); }
    if (S.graveGo) { if (byeFree() && lzAt(H(), 'grave')) return byeGraveShow(); if (hr >= 12) byeGo(); }
    if (S.byeL && S.byeL.length && !S.graveGo && hr >= 8 && hr < 16 && byeFree() && !byeHold() && !sleeping()) byeMail(); } catch (e) { console.error(e); } }, 700);

// v21.99（任務重排 編-4b 甲，開發者 12/15）：託付的事在「委託 › 可接的」怎麼寫、點了去哪
const BYE_TN = { chen:'誇新來的鐵匠一句', tao:'帶{h}去酒館吃一次飯', guild:'新櫃台排錯時，別罵他', priest:'每年幫{n}點一盞燈', mayor:'慶典幫{n}留一個位子', reporter:'把第一篇報導拿給新記者看', gmaster:'每年幫{n}擦一塊名牌', merboss:'把{n}的算盤拿給新的會長' };
const byeTaskOn = T => { if (T.ok) return false; const B = BYE[T.id]; if (B && B.year && T.yr === curY()) return false; const r = S.npcs.find(x => x.id === T.rid); return !(r && r.gone === 'dead'); };   // 檢查員：今年做過的每年那種、人已經過世的「陪坐」不列
const BYE_TA = { chen:'鐵匠鋪', tao:'酒館', guild:'公會', priest:'神殿', mayor:'村長家', reporter:'村子裡（碰到記者）', gmaster:'公會', merboss:'驛馬車站' };
const byeTaskN = T => T.id === 'sit' ? `路過時去陪${T.n || '他'}坐一下` : byeFill(BYE_TN[T.id] || '答應的事', { n:T.n || '', s:'', h:H() ? H().name : '' });
const byeTaskAt = T => T.id === 'sit' ? `${T.n || '他'}家` : BYE_TA[T.id] || '村子裡';
function byeTaskGo(id, rid){ const T = (S.byeT || []).find(x => x.id === id && String(x.rid || '') === String(rid || '')); if (!T) return;
  const out = T.id !== 'reporter' || (typeof VC_OUT !== 'undefined' && VC_OUT.has('reporter'));   // 記者那件要真的碰到他
  if (T.id !== 'sit' && out && byeCan(T)) { closeSheet(); byeAsk(T.id); return; }
  const B = BYE[T.id]; toast(T.id === 'sit' ? `路過${T.n || '他'}家的時候，進去坐一下就好` : T.id === 'reporter' ? '在村子裡碰到新記者的時候，就能拿給他看' : B && B.year ? `去${byeTaskAt(T)}看看。一年一次，${B.mo != null ? `${B.mo + 1} 月` : '到時候'}再去` : `去${byeTaskAt(T)}看看。現在還沒到時候，等等再去`); }
