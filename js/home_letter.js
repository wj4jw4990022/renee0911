// §I2-5b　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · home_letter.js：家裡來信出事（第二階段試跑第 3、17 條，方絢 12/22「可以，照這份做」；順序和台詞：專案資料夾 試跑_v2308_第二階段/家裡來信_台詞和事件順序表.md）
//   結果一開始就決定，可是先不說：h.famT＝他要回家／在老家（r 結果、w 你選第幾個、at 哪一週到家）；h.famNo＝沒讓他回去，等第二封信（wk 哪一週到）
//   知道結果那一刻：h.famDue（r、w、said）→ 他說完話（famSay）→ 心情、信任、紀錄才算（famApply）
//   之後：h.fam.mom＝媽媽的狀況 { st:'sick' 收到信、還不知道結果／'ok' 好轉／'dead' 過世, d:哪個月, w:哪一週 }（「家人紀錄」接著用）；過世後（momDead）不說媽媽還在的話（momSay／momFix）；h.famQ＝那週的自言自語、那個月的月結卡用安靜的句子
//   r：ok 好轉、gone 過世（趕上最後一面／沒讓他回去）、late 沒趕上
'use strict';
const FAM_L = {   // 四種說話風格：正經、傲嬌、大嗓門愛吃、懶洋洋
  letter:{ just:'信上寫：媽媽今天喝了半碗粥。半碗。我再唸一次。', vain:'信上寫：我沒事，不用一直等信。……誰在等啊。', big:'信上寫：我煮了湯。媽媽說太鹹，可是她有喝。', lazy:'信上寫：我這幾天都沒睡。……坐在旁邊看著她，比較安心。', timid:'信上寫：我整晚都坐在她旁邊。她睡著了，我不敢睡。', cheery:'信上寫：我跟媽講了一個笑話。她說不好笑，可是她有握我的手。' },
  ok:{ just:['我回來了。媽媽退燒了，她說我瘦了，要我多吃。', '這是媽媽給你的。她交代要親手交，我一路拿在手上。'], vain:['回來了。她好多了。……我只是想早點跟你說。', '喏，給你。她硬要我拿來的。……她要我跟你說謝謝。'], big:['{叫你}！我媽好了！她昨天自己走去餵雞！', '這籃是她裝的。她說你一定要吃完。'], lazy:['我回來了……她好多了。我終於睡得著了。', '這個給你。很重，我一路抱回來的。'], timid:['媽好多了。我一路都在想最壞的，結果都沒有。', '這給你……我怕壓壞，路上一直抱在前面。'], cheery:['我回來了！媽好多了。我的腳一路自己在跳。', '給你，這是從老家帶來的。它一路都在聽我說話。'] },
  gone:{ just:['……我回來了。媽媽走了。我在她旁邊，到最後。', '這是她種的，最後一次收的。她說要給你。'], vain:['她走了。我沒在她面前哭。……陪我一下。', '這個給你。她說，謝謝你讓我回去。……我也是。'], big:['{叫你}……我媽走了。她最後還問我吃飽了沒。', '這是她種的。……我自己捨不得吃，給你。'], lazy:['……我回來了。她走的時候很安靜，像睡著一樣。', '這是她院子裡的。我想，放在這裡也好。'], timid:['……我趕上了。媽走的時候，我有在旁邊。', '這是媽院子裡的。我怕帶不好，一路都不敢走快。'], cheery:['我回來了。我有趕上，還跟媽說了個笑話。……她有笑。', '這是媽院子裡的。我想讓它也看看這裡。'] },
  late:{ just:['村長說，她一直在等我。我沒趕上。我不知道怎麼做才對。'], vain:['晚了一天。……陪我一下，不要說話。'], big:['我用跑的……還是沒趕上。她的湯還在鍋子裡。'], lazy:['……沒趕上。那天要是直接回去就好了。'], timid:['……沒趕上媽。我什麼都怕，怎麼偏偏沒怕這個。'], cheery:['……沒趕上媽。我一路都在想要跟她講什麼。'] },
  noOk:{ just:['家裡來信，媽媽好多了。下次，請讓我回去。'], vain:['她好了。……不是在跟你道謝，只是說一聲。'], big:['我媽好了……還好她好了。不然我真的不知道怎麼辦。'], lazy:['信上說她好了。……這兩週，我都沒睡著。'], timid:['信上說媽好了。我沒事……只是現在才敢把信打開。'], cheery:['信上說媽好了！嘿嘿……我這陣子一直在數天花板。'] },
  noGone:['……我媽走了。我永遠不會原諒你。'],
  quiet:['……我沒事。坐一下就好。', '她寄來的襪子，我一雙都還沒穿。', '今天天氣很好。她會說，快去曬棉被。'], quiet0:'……謝謝你那天叫我馬上回去。', worry:['……不知道家裡現在怎麼樣了。', '信怎麼還沒來……', '媽媽會好起來的吧。'],
  month:['我把她的信都收在一起了。這個月就這樣。', '這個月我還是會想她。工作我會好好做的。', '這個月……謝謝你讓我慢慢來。'] };
const famMom = (h, st) => { h.fam = h.fam || {}; h.fam.mom = { st, d:S.day, w:dk() }; };
const momDead = h => !!(h && h.fam && h.fam.mom && h.fam.mom.st === 'dead');
let FAM_AT = 0, FAM_IN = 0;   // 他說完話是什麼時候（不存檔）；正在說這幾句（不經過 momSay）
const famSadL = t => [...Object.values(FAM_L.gone), ...Object.values(FAM_L.late)].some(a => a.includes(t)) || FAM_L.noGone.includes(t);   // 媽媽走了那幾句：整句慢慢講（§K總-10-11）
const famTalk = L => { TALKN++; FAM_IN++; try { L.forEach(t => { const s = String(t).replace(/\{叫你\}/g, callYou(H())); if (famSadL(t)) bubSplit(s).forEach(x => BUB_GRIEF.add(x)); say(s); }); } finally { TALKN--; FAM_IN--; } };
const famLines = (h, D) => { return D.w === 2 ? (D.r === 'ok' ? v6(FAM_L.noOk, h) : FAM_L.noGone) : v6(FAM_L[D.r], h); };

// 還在問你、在路上、在老家、等第二封信、還沒說完：這段時間不寫開心的家書、不說「一切都好」、不再約回老家
const famAsk = () => !!S && [S.q, ...(S.qq || []), ...(S.bigQ || [])].some(q => q && q.key === 'family') || !!(S && S.cb && (S.cb.mail || []).some(x => x.big));   // 急信還在路上也算
const famHold = h => !!h && !!(h.famT || h.famNo || h.famDue || famAsk());
// 他之前寫好、還沒拿給你的開心家書：不寄了（門口的信封也收起來）
function famLtr(h){ h.ltrDue = null; if (S.bq && S.bq.q && S.bq.q.key === 'letter') { S.bq = null; try { bqDraw(); } catch (e) {} } }
// ---------- 你選了之後（sim.js QH.family） ----------
function famGo(h, w){ h.famT = { r:w ? (chance(.5) ? 'late' : 'ok') : (chance(.3) ? 'gone' : 'ok'), w, at:w ? null : dk() }; h.visit = w || offline ? 3 : 2; famMom(h, 'sick'); famLtr(h); }   // 「做完再回去」下一週才出門（3 → 出門那週剩 2），兩種都離開 2 週
function famWait(h){ h.famNo = { r:chance(.5) ? 'gone' : 'ok', wk:dk() + 2 }; famMom(h, 'sick'); famLtr(h); }
// ---------- 他回來那一刻（sim.js visitReturn） ----------
function famHome(h){ const F = h.famT; delete h.famT; h.famDue = { r:F.r, w:F.w }; if (offline) famOff(h); }
function famOff(h){ const D = h.famDue; if (!D) return; if (D.said) { famApply(h); return; }   /* 話已經說過了，只差算結果 */ const t = famLines(h, D)[0].replace(/\{叫你\}/g, callYou(h)); h.famLater = { t, wk:dk(), e:famApply(h) }; }   // 離線：結果只寫一行，等你回來他說第一句
function famSay(h){ const D = h.famDue; if (!D || D.said) return; D.said = 1; FAM_AT = performance.now(); if (D.w === 2) ev('warn', '家書', `${h.name}家裡又來信了`); famTalk(famLines(h, D)); }
const famSl = () => dk() * 2 + (hourOf() >= 13 ? 1 : 0);   // 上午、下午各最多自言自語一句
// 說完了，結果才算
function famApply(h){ const D = h.famDue; if (!D) return ''; delete h.famDue; const n = h.name, P = pron(h); let t;   // 回傳紀錄寫的那一行（離線回來的卡片也用）
  if (D.r === 'ok') { famMom(h, 'ok'); ev('good', '家書', t = D.w === 2 ? `家裡來信：${n}的媽媽好多了` : `${n}的媽媽好多了`); return t; }
  famMom(h, 'dead'); h.famQ = { wk:dk(), d:S.day, w:D.w, sl:famSl() };
  if (D.w === 0) { ev('bad', '告別', t = `${n}的媽媽走了，${P}趕上了最後一面`); adj('mood', -15); logLife('媽媽過世，趕上了最後一面'); }
  else if (D.w === 1) { ev('bad', '遺憾', t = `${n}趕到之前，媽媽就走了`); adj('mood', -30); adj('trust', -10); h.st.forced += 10; remember('familyLate'); logLife('沒能見到媽媽最後一面'); }
  else { ev('bad', '遺憾', t = `家裡來信：${n}的媽媽過世了，${P}沒能回去`); adj('trust', -15); logLife('媽媽過世時，被經紀人留下來工作'); }
  return t; }
// §I2-5c 你離線回來時他人還在老家（方絢 12/23「修」）：說他在老家、還有幾週回來。W＝陪誰；你陪他去的說「我們」
const visTxt = h => h.kidGo ? `在外面看${h.kidGo}` : h.famT ? '在老家照顧媽媽' : famTxt('在老家陪爸媽', famOf(h));
const bedTxt = h => h.act === 'bed' && h.bedDays > 0 ? (h.capBed ? '在分部' : '在床上') + (bleedOn(h) ? '養傷' : bedIll(h) ? '養病' : '休息') : '';   // 回來時他還躺著（生病、累倒、復健也會躺，不說養傷）
const visWk = h => (h.visit || 0) <= 1 ? '下週就回去' : `還有 ${h.visit} 週才回去`;
function visHi(h){ if (famGrief(h)) return `${h.tripMe ? '我們' : '我'}還${visTxt(h)}，${(h.visit || 0) <= 1 ? '下週就回去' : `再 ${h.visit} 週就回去`}。`;   /* 家裡剛出事，不說開心的話 */
  const w = (h.visit || 0) <= 1 ? '下週就回去' : `再 ${h.visit} 週就回去`, at = visTxt(h), me = h.tripMe ? '我們' : '我';
  return famV([`${me}還${at}，${w}！`, `${me}還${at}。${w}${h.tripMe ? '，你不用急' : '，不用太想我'}。`, `${me}還${at}！這裡的飯好好吃，${w}！`, `${me}還${at}……這裡好好睡。${w}。`]); }
// 離線回來那張卡：這段時間才知道結果的，他一開口先說這件（e＝卡片上那一行）；還在老家／還在等消息，不說「一切都好」
function famGreet(h){ const L = h.famLater; if (L) { delete h.famLater; addMsg('hero', L.t); return L; }
  if (h.famT && h.act === 'visit') return { t:v6(FAM_L.letter, h) }; if (h.act === 'visit') return { t:visHi(h) }; return famMood(h) ? { t:'你回來了' } : null; }
const famQuiet = h => !!h && (!!h.famDue || (!!h.famQ && dk() - h.famQ.wk <= 1));   // 剛知道的那一週（回來那週＋下一週）
const famRest = h => !!h && (!!h.famDue || (!!h.famQ && h.famQ.w !== 2 && dk() === h.famQ.wk));   // 剛回來那週：不去鐵匠鋪
// 合成一版 12/22：家裡出事、另一半剛過世那段時間。心願、武鬥大會這些大事先等一等（受重傷、差點死掉照談），月結領薪水也不說開心的話
const famGrief = (h, m) => !!h && (famHold(h) || famQuiet(h) || (m == null ? famWidQ(h) : ((w => !!w && (w.d === m || w.d === S.day))(famWid(h))))),   // 平常看那週＋下一週；月結卡（給 m）才看月份
  FAM_BIG = [1, 2, 3, 11, 13, 22, 27], famBigOk = x => FAM_BIG.includes(x.no) || (x.no === 23 && ((x.ctx && x.ctx.flags) || []).includes('另一半'));   // 照談的：受傷、差點死掉、太累、答應的事快到期、危險的案子、家裡來信、告別、另一半過世他來跟你說
// 那段時間開心的話不說，安靜做完就好（§I2-5b）：做完委託和事務所任務、升級、休假、午餐、寶箱（voLine、L 回空的，say 收到空的就不說）；直接寫死的開心話用 gladSay
const GLAD = ['go' /* 出門打怪那句 */, 'enc' /* 路上順手打怪 */, 'missionWin', 'agWin', 'agWinHard', 'showLike', 'lvUp', 'restDay', 'lunch', 'chest', 'mimicWin'], famHush = k => GLAD.includes(k) && !!S && famGrief(H()), gladSay = t => { if (!(S && famGrief(H()))) say(t); };
const famBusy = () => !!S.q || awBusy() /* 頒獎看完才說 */ || (typeof DR !== 'undefined' && !!DR) || (typeof LFE !== 'undefined' && !!LFE) || !!document.querySelector('#mission.on, #thea');
const famIn = h => !busyAway(h) && !h.mission && h.act !== 'visit' && !isAsleep() && hourOf() >= 7 && hourOf() < 22;
function famTick(){ const h = S && H(); if (!h || ['dead', 'retired', 'left', 'dying'].includes(h.act)) return;
  if (offline) { if (h.famDue) famOff(h); if (h.famNo && dk() >= h.famNo.wk) { h.famDue = { r:h.famNo.r, w:2 }; delete h.famNo; famOff(h); } return; }
  const trip = h.tripPend === 'visit' || (typeof TRIP !== 'undefined' && TRIP && TRIP.k === 'visit');
  if (h.famT && !(h.visit > 0) && h.act !== 'visit' && !trip) famHome(h);   // 回程被別的事打斷（被關……）：結果照樣說
  if (h.famNo && dk() >= h.famNo.wk && (dk() > h.famNo.wk + 2 || famIn(h)) && !famBusy()) { h.famDue = { r:h.famNo.r, w:2 }; delete h.famNo; }
  if (h.famLater && !famBusy() && famIn(h)) { const L = h.famLater; delete h.famLater; famTalk([L.t]); }
  const D = h.famDue; if (!D) return; if ($('thea')) { FAM_AT = performance.now(); return; }   // 整頁劇情開著：等看完再算他講完了沒
  if (!D.said) { if (!trip && !famBusy()) famSay(h); return; }
  if ((!BUB.cur && !BUB.q.length && performance.now() - FAM_AT > 1500) || performance.now() - FAM_AT > 45000 /* 難過的話講得慢（§K總-10-11），等他說完 */) { famApply(h); renderAll(); } }
setInterval(() => { try { famTick(); } catch (e) { console.error(e); } }, 400);
{ const d0 = dayStart; dayStart = function(){ if (offline) try { famTick(); } catch (e) { console.error(e); } return d0.apply(this, arguments); }; }

// ---------- 那段時間的月結卡：照他當時知道的事說話（monthcard.js） ----------
// 回傳 null＝照平常；t＝他說的那句（空的就不說）；n＝旁白小字
function famCard(h, m){ if (h.famT && h.act === 'visit') return h.famT.at === dk() || h.famT.at == null ? { t:'', n:`${h.name}正在回老家的路上` } : { t:v6(FAM_L.letter, h) };
  if (h.famT || h.famDue || h.famNo) return { t:'' };
  const Q = h.famQ; if (!Q || !(m === Q.d || (m === Q.d - 1 && dk() - Q.wk <= 1))) return null;
  const L = FAM_L.month.slice(0, Q.w === 2 ? 1 : Q.w === 1 ? 2 : 3); return { t:L[m % L.length] }; }   // 沒讓他回去、沒趕上的，不說「謝謝你讓我慢慢來」
// ---------- 心情那幾個字 ----------
const famMood = h => famHold(h) ? '很擔心家裡' : momDead(h) && dk() - h.fam.mom.w < 4 ? '還在想媽媽' : '';
// ---------- 媽媽過世以後，不說媽媽還在的話 ----------
const momKid = /當[^，。！？]{0,6}爸媽|是爸媽/;   // 說的是他自己當了爸媽
const momFix = (t, h = S && H()) => !h || !momDead(h) || momKid.test(t) ? t : String(t).replace('家裡來信了，都好。', '').replace(/爸爸媽媽|爸媽/g, '爸爸').replace(/爸、媽/g, '爸');
const MOM_F = { home:'far', mom:{ st:'dead' }, dad:{ st:'ok' } }, momAlive = t => !famOk(t, MOM_F);   // 哪些句子媽媽過世後還能說（回憶、打比方），跟家人紀錄用同一份（family.js famOk）
function famWor(h){ if (h.famWs === famSl() || S.q) return null; h.famWs = famSl(); return h.famWl = pick(FAM_L.worry.filter(t => t !== h.famWl && (h.famNo || !/信/.test(t)))); }   // 還在等家裡消息：不說開心的閒聊，上午下午各最多擔心一句
function famMut(h){ const Q = h.famQ; if (!Q || h.famDue || famSl() === Q.sl || S.q) return null; Q.sl = famSl(); const L = FAM_L.quiet.filter(t => !/天氣很好/.test(t) || S.weather === 'clear'); if (Q.w === 0) L.push(FAM_L.quiet0); return Q.last = pick(L.filter(t => t !== Q.last)); }   // 剛知道的那一週，他自己冒出來的話只有這幾句
// 那段時間不笑：把「哈哈哈」「嘿嘿」拿掉；拿掉就沒話了回空的
const famCalm = t => { if (t === '哈哈哈！你很煩耶') return '……謝謝你，好一點了';   /* 只拿掉笑聲意思會變成嫌你煩 */ const r = t.replace(/(?:哈{2,}|嘿{2,}|嘻{2,})[！!～~，,。…]*/g, ''); return r === t ? t : r.replace(/^[！!～~，,。…\s]+$/, '').replace(/[，,、～~\s]+$/, ''); };
// 他要說的話先過這裡；null＝這句不說。回答你的話一定有聲音
function momSay(t){ const h = S && H(); if (FAM_IN || !h) return t; const me = talkNow();
  if (!me && !momKid.test(t)) { if (h.famT && h.act === 'visit') return null; if (famQuiet(h)) return famMut(h); }
  if (famGrief(h)) { t = famCalm(t); if (!t) return me ? '……好。' : null; }
  if (!momDead(h)) return t; const r = momFix(t, h); return !momAlive(r) ? r : me ? '……沒事，我只是想到家裡的事。' : null; }
{ const c0 = chatter; chatter = function(){ const h = H(); if (h && famWidQ(h)) return;   /* §B7 另一半剛過世：平常的閒聊先不說 */
    if (h && (famHold(h) || famQuiet(h))) { const t = famQuiet(h) ? famMut(h) : h.famT && h.act === 'visit' ? null : famWor(h); if (t) { FAM_IN++; try { say(t); } finally { FAM_IN--; } } return; } return c0.apply(this, arguments); }; }
{ const q0 = dqAsk; dqAsk = function(h, slot){ if (h && (famHold(h) || famQuiet(h))) return false; return q0(h, slot); }; }   // 早餐、回粉絲信這種小問題也先不問
// 舊存檔：媽媽已經在舊版過世的，補上；停在「放你三週假」的那一題，字改成現在的
function famOld(o){ const h = o && o.hero; if (!h) return; [o.q, ...(o.qq || []), ...(o.bigQ || [])].forEach(q => { if (q && q.key === 'nego' && Array.isArray(q.opts)) q.opts = q.opts.map(t => typeof t === 'string' ? t.replace('三週', '一週') : t); });
  if (h.fam && h.fam.mom) return; const L = (h.log || []).find(x => /^(家人過世，趕上了最後一面|沒能見到家人最後一面|家人過世時，被經紀人留下來工作)$/.test(x.t)); if (L) { h.fam = h.fam || {}; h.fam.mom = { st:'dead', d:L.d, w:L.d * 4 }; } }
{ const a0 = ask; ask = function(key, text, opts, data, days){ { const h = S && H(); if (h && Q_AUTO.includes(key) && (h.act === 'visit' || famQuiet(h) || famWidQ(h))) return; }   /* 人在老家、剛知道的那一週、另一半剛過世：記者、下戰帖的不找他 */ if (S && momDead(H()) && key !== 'family') { text = momFix(text); if (Array.isArray(opts)) opts = opts.map(o => typeof o === 'string' ? momFix(o) : o); } return a0(key, text, opts, data, days); }; }
{ const d = DREAMS.find(x => x.k === 'parents'); if (d) { const n = d.n; Object.defineProperty(d, 'n', { get:() => momFix(n), enumerable:true, configurable:true }); } }

// ---------- 左上小畫面：他坐在床邊照顧媽媽 ----------
function famRoom(h, now){ const nt = rNight(), k = now % 6400, wipe = k > 2600 && k < 4600, br = Math.floor(now / 1100) % 2;
  rmBack('old'); RM('pic', 34, 22); RM('rug', 44, 51); RM('bed_house', 4, 48);
  { const cv = rideCanvas('mom', 'room'); ctx.save(); ctx.translate(17, 30); ctx.rotate(-Math.PI / 2); ctx.drawImage(cv, -8, -8); ctx.restore(); }   // 媽媽躺著
  RM('blk_house', 19, 42 - br);
  hO(77, 41, 14, 2, '#8a5a3a'); hO(79, 45, 2, 5, '#6a4228'); hO(87, 45, 2, 5, '#6a4228'); hO(80, 35, 8, 4, '#e8eef6'); pR(81, 36, 6, 1, '#8ec0dc');   // 小桌、一盆水：放在窗戶下面，不擋住牆上量身高的刻度（方絢 12/23「修」）
  const s = Math.floor(now / 300) % 3; pR(82, 31 - s, 1, 1, '#ffffff'); pR(85, 32 - (s + 1) % 3, 1, 1, '#ffffff');
  const lean = wipe ? 3 : 0; drawSprite(ctx, h, 48 - lean, 47, false, now, { moving:false, left:true, noEmo:true, expr:nt && !wipe ? 'tired' : 'sad' });
  if (wipe) { const d = Math.floor(now / 250) % 2; pR(11, 23 + d, 5, 10, '#3e2731'); pR(13, 25 + d, 3, 6, '#f4eee0'); pR(13, 25 + d, 1, 6, '#c0cbdc'); }   // 幫她擦汗：毛巾蓋在額頭上，右邊不描邊，眼睛才看得到
  rmDimK('old', now); }
{ const v0 = PIP_DRAW.visit; PIP_DRAW.visit = function(h, now, c){ if (h.kidGo) return v0.apply(this, arguments); if (h.famT) return famRoom(h, now); if (!momDead(h)) return v0.apply(this, arguments);
    const R0 = momHide; momHide = (c && c.sig) === 'tea' ? 2 : 1;   /* 下午喝茶改成陪爸爸 */ try { return v0.apply(this, arguments); } finally { momHide = R0; } }; }
