// §I7-15　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · wrap.js：v23.07 要走之前先收尾、道別（方絢 12/21「目前的人際關係處理最自然的方法，我想要加進這個遊戲裡面」→ 提案選「照提案先做第 1 件」；
//   草圖 專案資料夾 人際自然/草圖_收尾道別_第2版.png「可以」：不揮手，說一句話＋頭上表情；開心時他跳兩下，只在聊天、道別時跳）
// 他在跟朋友聊天、約會（站在那裡、朋友在旁邊）時要離開（洗澡、吃飯時間到、晚上結束、想找你談大事、你叫他去做別的）：
//   ① 這句先講完（再聊 0.9 秒）② 他說要走的理由（等他頭上那句講完才往下）③ 對方回一句 ④ 兩人冒開心、他跳兩下 ⑤ 他轉身走，對方往另一邊走出畫面。演的時候時鐘停住（跟其他演出一樣）。
//   道別完那晚跟這位朋友的聊天就算結束（S.lz.bye2，map.js lzByed；22:00 照樣結算交情），他不再走回原地一個人站著「聊天」；換成跟你吃飯、你改了今晚行程就不算。
// 急事（闖村、武鬥大會、受傷被擡走、緊急的委託）：不等，他說一句「抱歉，我得走了！」就走，對方愣一下（驚訝）再走開。
// 陪你吃喝那晚有大事等著：陪完走出酒館，他說「老闆，等一下，我有件事想跟你說。」，兩人一起走回事務所，到門口才開始大事（map.js bigLate）。
// 看不到（鏡頭不在、他在屋裡、你不在＝離線補算）就不演，照舊直接走。演出時間只放在這個頁面裡（不存檔），暫停、選單、問題框開著時不往前走。
'use strict';
let WR = null, WR_L = null, WR_N = null, WR_T = 0, WR_HOP = null;
// 他說要走的理由（照他的說話風格：just 正經、vain 傲嬌、big 大嗓門愛吃、lazy 懶散厭世）
const WP_WHY = {
  bath:{ just:['我得回去洗澡了。今天是第一個洗的日子，水最熱。', '時間到了，我先回去洗澡。剛才那件事，下次從這裡接。'], vain:['我要回去洗澡了啦。……你也早點回去，外面變冷了。'], big:['哇，洗澡時間到了！我先走啦！'], lazy:['……該洗澡了。先走了。'], timid:['我得回去洗澡了……太晚洗，水聲會變得好可怕。', '我、我先回去洗澡。進浴桶前我會先看裡面有沒有東西。'], cheery:['我要回去洗澡了，今天的泥巴要搬家。', '先走嘍，洗澡時間到。我要在水裡唱歌給肥皂聽。'] },
  meal:{ just:['我該回去吃飯了。今天輪到湯，湯不能等。'], vain:['肚子餓了，我回去吃飯啦。……你也要吃喔，別又忘了。'], big:['肚子餓了！我回去吃飯啦！'], lazy:['……餓了。先回去吃飯。'], timid:['我先回去吃飯……湯我會吹很久很久再喝。'], cheery:['我的肚子在敲門了，先回去吃飯。'] },
  late:{ just:['時間不早了，我先回去。剛才聊到第三件，下次從第四件開始。'], vain:['這麼晚了，我先走了啦。……路上暗，你走大路。'], big:['好晚了！我回去睡啦！'], lazy:['好睏……先回去了。'], timid:['天、天黑了……我先回去，太晚路上會太安靜。'], cheery:['月亮都出來查勤了，我先溜。改天繼續。'] },
  big:{ just:['我想起有事要找老闆。我想了一下是什麼事，現在確定了。'], vain:['我、我想起有事要找老闆。……不是急著去見他啦！'], big:['對了！我要去找老闆！先走啦！'], lazy:['……有件事得跟老闆說，先走了。'], timid:['我想起有事要找老闆……現在不去，我會一直想。'], cheery:['啊，想起要找老闆。我的腦袋剛剛自己敲了一下鈴。'] },
  order:{ just:['老闆在叫我。我先過去，請保留我的椅子。'], vain:['老闆叫我啦，真是的，沒我都不行。……我先走了喔。'], big:['老闆叫我！下次再聊！'], lazy:['老闆在叫了……先走了。'], timid:['老闆在叫我……我先去，太慢我會開始亂想。'], cheery:['老闆召喚我了。這段話你先幫我顧著，不要讓它跑掉。'] },
  other:{ just:['我等一下還有別的事。寫在手上的，剛好看到。'], vain:['還有事啦，先走了。……跟你聊天又不無聊，別亂想。'], big:['啊！我還有事！先走啦！'], lazy:['……還有點事。先走了。'], timid:['等一下還有事……我先走，再待我會忘記是什麼事。'], cheery:['我等一下還有約，對方是一隻很準時的雞。'] },
  bye:{ just:['那我先走了。再見。……我還在，是因為鞋帶。', '改天再聊。我是說真的，請你選一天。'], vain:['走了啦。……下、下次換你來找我喔。'], big:['好！那我先走啦！'], lazy:['……那我先走了。'], timid:['那我先走了……你那條路比較暗，要小心喔。', '再、再見。是明天也想見到你的那種再見。'], cheery:['再見！我會一直揮手，揮到你轉彎為止。', '改天再聊。我順便跟你的影子也說聲再見。'] },
  bigMe:{ just:['老闆，請等一下。我有一件事想跟你說，只有一件。'], vain:['老闆，等一下啦！……有件事想跟你說，現在。'], big:['老闆等等！我有事要跟你說！'], lazy:['……老闆，等一下。有件事想跟你說。'], timid:['老闆，那個……有件事想跟你說，不急，可是我怕忘記。'], cheery:['老闆，借我一下！我有件事要說，大家先幫我暫停。'] },
  bigLate:{ just:['太晚了，明天再說。我先寫在紙上，免得明天的我忘記。'], vain:['……這麼晚了，算了，明天再說。你快去睡啦。'], big:['哎呀太晚了！明天再說！'], lazy:['……算了，明天再說。'], timid:['太晚了……明天再說。我會在心裡先練習一遍。'], cheery:['本來想說的事，先讓它睡一晚，明天比較有精神。'] },
  rush:{ just:['非常抱歉，我有急事。道歉的部分，下次補完整。'], vain:['抱歉！我得走了！……不是不想理你喔！'], big:['不好意思！我先衝了！'], lazy:['……抱歉，急事。'], timid:['抱歉，我要先走……下次換我留到最後，真的。'], cheery:['抱歉抱歉，我的腳比我先接到急事了，先閃。'] },
};
// 對方回一句（照身分；交情好的、約會對象另外說）
const WP_RE = { tavern:'好啊～下次來店裡哈！', tavernY:'好啊～下次來店裡喝果汁哈！', smith:'去吧去吧！', priest:'願女神保佑你，晚安。', mayor:'好好休息啊……', reporter:'下次要給我獨家喔！', fan:'{h}掰掰！！', guild:'……路上小心。', merc:'……嗯。', merchant:'下次見喔～' };
const WP_RE_HI = ['好，改天再聊！', '快去吧，路上小心！', '嗯，下次再找你聊！'], WP_RE_LO = ['好，改天見。', '嗯，快去吧。'], WP_RE_DATE = ['嗯……明天見。', '路上小心喔。'];
const wpLine = (k, h) => { const T = WP_WHY[k] || WP_WHY.late, v = v6(T, h); return pickS(v || T.just); };
const wpRe = (n, k, h) => { const r = n.role === 'tavern' && youth(h) ? 'tavernY' : n.role; return (k === 'date' ? pick(WP_RE_DATE) : WP_RE[r] && chance(.6) ? WP_RE[r] : pick((n.aff || 0) >= 50 ? WP_RE_HI : WP_RE_LO)).replace('{h}', h.name); };   // 少年不講喝酒
// 開心跳兩下：站著 → 蹲一格 → 跳起來三格 → 落地，一下 0.8 秒（只在聊天、道別時，方絢 12/21 選「只在道別、聊天時」）
const hopDy = ms => { if (ms < 0 || ms >= 1600) return 0; const q = ms % 800; return q < 150 ? 0 : q < 300 ? 1 : q < 520 ? -3 : q < 650 ? -1 : 0; };
const hopGo = () => { if (!offline) WR_HOP = { t0:performance.now() }; };
const hopNow = () => WR_HOP ? hopDy(performance.now() - WR_HOP.t0) : 0;   // 頭上的表情跟著一起跳（map.js lzGuest）
// 他頭上那句還在講（還沒收、或還排著）：下一個人等他講完再開口（檢查員 12/21：原本時間寫死，泡泡會疊在一起、先後倒過來）
const heroTalking = () => { try { const h = H(); return BUB.h === h && (!!(BUB.cur && !BUB.cur.pin) || BUB.q.length > 0); } catch (e) { return false; } };
// 這時候演出不往前走：問題框、大事、暫停、選單、小卡（#mission，頭上泡泡也停住）
const wpByed = n => { const z = S.lz; if (!(z && z.day === dk() && ['chat', 'date'].includes(z.k) && z.id === n.id)) return; z.bye2 = z.k + '|' + z.id;
  if (S.bq && S.bq.q.key === 'lzJoin' && !S.bq.open) { S.bq = null; if (typeof bqDraw === 'function') bqDraw(); } };   // 「陪他去」的泡泡安靜收掉，不寫「他自己去了」
const wpBusy = () => tfBusy() || !!document.querySelector('#mission.on');
{ const d0 = drawSprite; drawSprite = function(c, p, x, y, lying, now, opt){ if (WR_HOP && c === ctx && S && p === H() && !lying) { const ms = performance.now() - WR_HOP.t0; if (ms >= 1600) WR_HOP = null; else y += hopDy(ms); } return d0(c, p, x, y, lying, now, opt); }; }
// 急事：不等話講完
const wpUrgent = h => { try { return (typeof TRIP !== 'undefined' && !!TRIP) /* 被衛兵帶走、出遠門 */ || vCarry() || tourRound() >= 0 || (typeof VRAID !== 'undefined' && !!VRAID) || (h.act === 'mission' && !!h.mission && (!!h.mission.urg || !!h.mission.qUrg)) || h.act === 'bed'; } catch (e) { return false; } };
// 現在是不是「兩個人在一起」：在聊天、約會的地方站著，朋友在旁邊（lzGuest 畫的那個）
function wpTog(h){ for (const k of ['chat', 'date']) if (lzAt(h, k)) { const n = npc(S.lz.id); if (n && n.alive) return { k, n, g:LZ[k].g, lzk:S.lz.k }; }
  if (WR_L && performance.now() - WR_L.at < 400 && V.x != null && !V.mv && !V.inside && Math.abs(V.x - WR_L.x) < 2) return WR_L;   // 上一格還在一起，這一格休閒被換掉（你叫他、大事）：照樣算
  return null; }
function wpWhy(h, T){ if (wpUrgent(h)) return 'rush'; if (bigWait(h)) return 'big';
  const r = routineNow(h); if (r === 'bath') return 'bath'; if (r === 'dn' || r === 'dnT') return 'meal';
  const z = S.lz, hr = hourOf(); if (hr >= 21.9 || (z && z.done)) return 'late';
  if (z && z.day === dk() && z.k !== T.lzk && !S.agOut && !z.own /* 他自己換下午的事，不說是你叫的 */) return 'order';   // 你叫他去做別的（life.js 換掉那晚的休閒）
  return 'other'; }   // 拿家書、顧小孩這類：不說是你叫的
// 他要走了：vilGoal 外面包一層，演完之前先站在原地
function wpGoal(h, g){
  if (h !== H() || offline) { if (offline) WR = null; return g; }
  if (WR) { if (wpUrgent(h)) { say(wpLine('rush', h)); const W = WR; WR = null; wpGo(W.n, W.x + 16, W.y, W.dir, 1); wpByed(W.n); return g; } return WR.g; }   // 道別到一半來了急事：不等
  const T = wpTog(h); if (!T) return g;   // 道別過的那段聊天 lzAt 就不算（map.js lzByed），不會重演
  if (g && g[0] === T.g[0] && !g[1]) return g;   // 還在原地聊
  const y = V_WALK + VOFF[V.t || 0]; if (!tfSeen(V.x, y)) return g;   // 看不到：照舊直接走
  if (typeof llOn === 'function' && llOn()) llCut();   // §I2-3f：聊到一半的話題先收掉，道別照演
  if ((typeof TS !== 'undefined' && TS) || (typeof tfOther === 'function' && tfOther(1))) { WR_L = null; wpGo(T.n, V.x + 16, y, 1); wpByed(T.n); return g; }   // 別的演出正在演：不演道別，朋友自己走開（不原地消失）
  const why = wpWhy(h, T), x = V.x, n = T.n, gx = g && VD[g[0]] != null ? VD[g[0]] : x - 1, dir = gx < x ? 1 : -1;   // 對方往他要走的反方向離開
  WR_L = null;
  if (why === 'rush') { say(wpLine('rush', h)); wpGo(n, x + 16, y, dir, 1); wpByed(n); return g; }
  if (BUB.h === h) BUB.q = [];   // 他前面還沒講的閒聊先丟掉，道別那句不用排隊（檢查員 12/21）
  const mt = T.k === 'date' && ghEve(n) ? (why === 'late' || why === 'bath' || why === 'meal' && routineNow(h) === 'dn') && !CKB.sofa(h) ? 1 : ghShop(n) ? 3 : 2 : 0;   // §I7-15-1 伴侶：1＝一起走回家、2＝伴侶先回家等他（gohome.js）
  WR = { k:T.k, n, g:T.g, x, y, p:0, real:0, why, mt, L1:mt === 1 ? ghL1() : wpLine(why, h), L2:mt === 1 ? GH_L2 : mt === 3 ? GH_L4 : mt ? GH_L3 : wpRe(n, T.k, h), dir, said:0 };
  return WR.g; }
{ const g0 = vilGoal; vilGoal = function(h){ const g = g0(h); try { return wpGoal(h, g); } catch (e) { console.error(e); WR = null; return g; } }; }
// 時間往前走（暫停、選單、問題框開著時不走）
// 對方離開：伴侶晚上走回家（gohome.js），其他人往反方向走出畫面
function wpGo(n, x, y, dir, surp){ if (ghGo(n, x, surp)) return; WR_N = { n, x, y, p:0, dir, surp:surp ? 1 : 0 }; }
function wpEnd(ok){ const W = WR; if (!W) return; WR = null; WR_L = null;   /* 道別完就忘掉「上一格還在一起」，不然馬上又道別一次（試跑 12/24） */ if (ok && W.mt === 1) ghStart('walk', W.n, W.x + 16, V.t || 0); else wpGo(W.n, W.x + 16, W.y, W.dir);
  if (W.why !== 'order') wpByed(W.n); }   // 道別完那晚跟這位朋友的聊天就結束（22:00 照樣結算，map.js lzTick 看 S.lz 本身）
function wpFrame(){ const now = performance.now(), dt = Math.min(100, now - (WR_T || now)); WR_T = now; const h = S && H();
  if (h && !offline) wpBigTick(h);
  owTick(h, dt);
  if (WR_N) { if (offline || !h || heroMap(h) !== 'vil') WR_N = null; else if (!wpBusy()) { WR_N.p += dt; if (!(WR_N.surp && WR_N.p < 1000)) WR_N.x += WR_N.dir * TF_V * dt; if (Math.abs(WR_N.x - cam.x) > 180 / cam.z + 40) WR_N = null; } }
  if (!WR) return;
  if (offline || !h || heroMap(h) !== 'vil' || V.inside || V.x == null || Math.abs(V.x - WR.x) > 3) { wpEnd(); return; }   // 演到一半他不見了：不留尾巴
  if (wpBusy()) return; if ((WR.real += dt) > 20000) { wpEnd(); return; }   // 等太久（只算看得到、沒停住的時間）
  if (WR.p >= 1000 && WR.p < 1100 && heroTalking()) return;   // ② 他那句講完才往下
  WR.p += dt; const p = WR.p;
  if (!WR.said && p >= 900) { WR.said = 1; say(WR.L1); }
  if (!WR.aff && p >= 2900) { WR.aff = 1; if (WR.why !== 'order') llByeAff(WR.n, WR.x + 16, WR.y); }   // §I7-12 道別時跳交情
  if (!WR.hop && p >= 2700) { WR.hop = 1; hopGo(); }
  if (p >= 4300) wpEnd(1); }
// 陪你吃喝那晚，陪完時有大事在等：走出酒館說一句，一起走回事務所（map.js bigLate、lzNow）
function wpBigTick(h){ const z = S.lz; if (S.bigLate != null && (S.bigLate !== dk() || (typeof DR !== 'undefined' && DR) || !bigAny())) { if (S.bigLate !== dk() || !bigAny()) S.bigLate = null; }
  if (!z || z.day !== dk() || z.k !== 'boss' || !z.done) return;
  if (!z.bigAsk && bigAny() && !S.agOut && heroMap(h) === 'vil' && hourOf() < 22.3) { z.bigAsk = 1; S.bigLate = dk(); }
  if (z.bigAsk && !z.bigSaid && S.bigLate === dk() && !S.agOut && !V.inside && V.x != null && !S.q) { z.bigSaid = 1; say(wpLine('bigMe', h)); }
  if (z.bigSaid && !z.bigBye && hourOf() >= 22.45 && !S.agOut && bigAny() && !(typeof DR !== 'undefined' && DR)) { z.bigBye = 1; say(wpLine('bigLate', h)); S.bigLate = null; } }   // 說了明天再說，這晚就不再開   // 22:30 前沒走到事務所：講一句，明天再談（大事照舊排著）
// ---------- §H9-1a 他來事務所找你（談大事、寄信），你剛好出門（方絢 12/22 看過事件順序表）----------
// 正走過來或已經站在門口：停一下，頭上說一句，說完去做當時該做的事；你回來、他有空，再走來找你。你早就出門了：他根本不會走過去，不說這句
// OW 不存檔。他還在走階梯、正跟朋友道別、你還開著頁面：先記著（on＝0，不定住他），8 秒內能講才停下來講，太久就算了（免得走遠了才說）；停下來最多 9 秒（真實時間）一定放開
let OW = null, OW_ON = false;
const owGoing = h => { try { if (offline || TRIP || V.x == null || V.inside || V.pk || V.exiting) return false; if (S.bq && !S.bq.open && S.bq.q.key === 'letter') return offDoor(); /* 信封已經冒出來、人還在門口 */ if (!(bigWait(h) || ltrWait(h))) return false; if (WR) return WR.why === 'big'; const g = vilGoal(h); return !!g && g[0] === 'office'; } catch (e) { return false; } };
function owTick(h, dt){
  if (!h || offline) { OW = null; OW_ON = false; return; }
  if (!S.agOut) { OW = null; OW_ON = owGoing(h); return; }
  if (OW_ON) { OW_ON = false; OW = { h, x:V.x, p:0, r:0, on:0 }; }
  if (!OW) return;
  if (OW.h !== h || heroMap(h) !== 'vil' || heroHidden(h) || sleeping() || V.inside || V.exiting || TRIP || wpUrgent(h)) { OW = null; return; }   // 有急事、進屋了、被別的事帶走：不說了
  OW.r += dt;
  if (!OW.on) { if (OW.r > 8000 || lzAt(h, 'chat') || lzAt(h, 'date')) { OW = null; return; } if (V.st || V.pk || WR || wpBusy()) return;
    OW.on = 1; OW.r = 0; OW.x = V.x; VD.__ow = V.x; VT.__ow = V.t || 0; if (BUB.h === h) BUB.q = []; bubble('啊，老闆出門了。等他回來再說。'); return; }
  if (Math.abs(V.x - OW.x) > 3 || OW.r > 9000) { OW = null; return; }
  if (wpBusy()) return;
  OW.p += dt; if (OW.p >= 2600 && !heroTalking()) OW = null; }
const owHold = h => !!OW && !!OW.on && h === OW.h && !!S.agOut && !offline;
{ const g0 = vilGoal; vilGoal = function(h){ const g = g0(h); return owHold(h) ? ['__ow', 0] : g; }; }
const owTxt = h => owHold(h) ? '來事務所找你，你剛好出門了' : '';
// 畫：演的時候朋友站在他右邊（跟 lzGuest 一樣的位置），講完往另一邊走出畫面
function wpDraw(now){ const h = H(); if (!h || heroMap(h) !== 'vil') return;
  if (WR) { const x = WR.x + 16, y = WR.y, p = WR.p; V.left = false; drawSprite(ctx, WR.n, x, y, false, now, { moving:false, left:true, noEmo:true }); const um = f9UmbIf(WR.n, x, y, now, false, true);   // §I4-10-雨：道別時傘也撐著
    if (p < 900) { const t = Math.floor(now / 1600) % 2; emoAt(WR.k === 'date' ? '戀愛' : t ? '開心' : '想到了', t ? x : WR.x, y - 22 - (t ? um : 0), now); }   // ① 這句先講完
    else if (p >= 1100 && p < 2700) tfSay(x, y - 34 - um, WR.L2);   // ③ 對方回一句（他那句講完才開口）
    else if (p >= 2700) { emoAt('開心', x, y - 22 - um, now); emoAt('開心', WR.x, y - 24 + hopNow(), now); } }   // ④ 兩人冒開心（他跳兩下）
  if (WR_N) { const surp = WR_N.surp && WR_N.p < 1000; drawSprite(ctx, WR_N.n, WR_N.x, WR_N.y, false, now, { moving:!surp, left:surp ? true : WR_N.dir < 0, noEmo:true }); const um = f9UmbIf(WR_N.n, WR_N.x, WR_N.y, now, !surp, surp ? true : WR_N.dir < 0); if (surp) emoAt('驚訝', WR_N.x, WR_N.y - 22 - um, now); } }
{ const v0 = drawVilGuests; drawVilGuests = function(now){ v0(now); try { wpDraw(now); } catch (e) { if (!scnErr++) console.error(e); } }; }
// 演的時候、走開的時候，原本站在他旁邊的朋友不另外畫；朋友那晚不再回到路上（map.js guestIds）
{ const l0 = lzGuest; lzGuest = function(now){ const h = H(); for (const k of ['chat', 'date']) if (lzAt(h, k)) { const n = npc(S.lz.id); if (n) WR_L = { k, n, g:LZ[k].g, lzk:S.lz.k, x:V.x, at:performance.now() }; }
    if (WR) return; return l0(now); }; }   // 道別過的那晚，回到原地也不再冒出來
const wpGuest = () => { const a = ghGuest(); if (WR) a.push(WR.n.id); if (WR_N) a.push(WR_N.n.id); const z = S.lz; if (z && z.day === dk() && z.id && lzByed(z)) a.push(z.id); return a; };   // 道別過的朋友這晚不再回到路上（跟 lzByed 同一個依據；你又叫他去找同一位就照常出現）
// 聊天時輪到他開心，也跳兩下（lzGuest 的泡泡：朋友開心 → 他想到了 → 他開心）
{ let last = -1; setInterval(() => { try { const h = S && H(); if (!h || offline || WR || wpBusy() || (typeof llOn === 'function' && llOn()) || !lzAt(h, 'chat')) { last = -1; return; } const b = Math.floor(performance.now() / 1600) % 4; if (b !== last) { last = b; if (b === 3) hopGo(); } } catch (e) {} }, 200); }
// 上面的狀態字：道別那幾秒寫在跟誰道別（ui.js，排在「在事務所門口」前面）
const wrTxt = h => WR && h === H() ? WR.mt === 1 ? `和${WR.n.name}準備回家` : `和${WR.n.name}道別` : ghTxt(h);
// 時鐘：演的時候停住（看得到才停）
function wpSlowHook(){ if (typeof slowMul !== 'function' || !slowMul.tf2 || slowMul.wp) return; const s1 = slowMul;
  slowMul = function(){ try { wpFrame(); ghFrame(); } catch (e) { console.error(e); } const r = s1(); if (r === 0) return 0; if (WR && tfSeen(WR.x, WR.y) || ghStop()) return 0; return r; };
  Object.assign(slowMul, s1); slowMul.wp = 1; }   // 別的檔留下的記號（tf、tf2、trip、raid、lv…）全部帶著，免得它們包不上去
setInterval(() => { try { wpSlowHook(); if (!S || !H()) return; wpFrame(); } catch (e) { console.error(e); } }, 1000);
