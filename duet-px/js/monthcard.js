// §A5　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · monthcard.js：v21.28（開發者 12/11 14:35，清單 102～106）月結卡、年終、退休生涯總結
// 月結卡：月份換的那一刻跳一張，點一下就關；離線回來不跳（由「你不在的這段時間」那一張代替）；設定裡可以改成只在事務所看
// 還沒畫過草圖、也還沒進遊戲看過，版面先用現成的小卡零件，等開發者看了再調

// ---------- 月結卡 ----------
function monthSnap(h){ const y = typeof yr === 'function' ? yr() : {}; return { d:S.day, gen:S.gen, nm:h.name, kills:h.kills || 0, mk:h.misKills || 0, lv:h.lv, mis:(y.mis || 0) + (y.ag || 0), trust:h.trust, mood:h.mood, gold:S.gold, wallet:h.wallet || 0, bed:0 }; }
// 他提到這個月真的發生過的一件事（照紀錄裡這個月的事挑；每個月不講同一句）
const MC_LINE = [
  [/守門|精英怪|魔王/, 'good', 'boss', null, /打倒了/],   // 要真的打倒才說：把守門排進行程那一行也是好消息
  [/^(重傷|生病|病情惡化)$/, '', 'sick'],   // 整個分類名一樣才算：「同伴受傷」是別人的事
  [/晉升/, 'good', 'rank'],   // 「晉升」都是事務所升格
  [/轉職/, 'good', ['這個月換了新的稱呼，還有點不習慣', '升上去了。你有沒有覺得我走路比較有風']],
  [/心願達成/, 'good', ['心願實現的那天，我到現在想到還會笑', '想了那麼久的事，真的做到了']],
  [/心願落空/, '', ['那個心願……算了。下次我早點跟你說', '有些事沒做到，我還在想']],
  [/約定/, 'good', ['你說到做到，我有看到', '這個月你答應我的事，你記得。我也會記得']],
  [/約定/, 'bad', ['你答應我的事……下個月再說吧', '這個月有件事，我等了很久']],
  [/罷工|挖角|談判/, '', ['這個月跟你吵了一架。我不是不想做，只是想被好好當一回事', '吵歸吵，我還在這裡']],
  [/強化|打造|自己強化/, 'good', 'gear'],
  [/醜聞/, '', ['這個月外面的話很難聽。謝謝你沒有躲開', '報上那些事……我會記得你是怎麼處理的']],
  [/賽馬大會|武鬥大會|年度大賞/, '', ['這個月最熱鬧的就是那場大會', '大會那天人好多，我手心都是汗']],
  [/喜事|求婚|結婚/, 'good', ['這個月家裡有喜事，我走路都在笑', '這個月的事，我會記一輩子']],
  [/買馬|賣馬/, '', ['這個月跟馬有關的事，你大概也看到了']],
  [/外快/, '', ['這個月我有自己接一點小案子……你應該不會介意吧']],
  [/累倒|太累了/, '', ['這個月我倒下去過……我自己也嚇到了', '這個月身體先撐不住了。我想慢一點']],
  [/意外/, '', ['這個月受了點小傷，不礙事。下次我會看路', '那點小傷已經不痛了，你不用一直看'], () => { const h = H(); return !(h.bedDays > 0 || h.act === 'bed'); }],   // §A5 v22.84（Duet 五局第 5 局：說「不痛了」，他還躺診所）：還在躺就不講這兩句
  [/意外/, '', ['傷還沒好，我再躺幾天。你不用擔心', '躺著好無聊……快好了啦'], () => { const h = H(); return h.bedDays > 0 || h.act === 'bed'; }],
  [/搬家/, 'warn', ['這個月換了個比較差的地方睡……我會習慣的', '新住的地方有點吵。我沒事，只是跟你說一聲']],
  [/加稅|罰款|違約|搶劫|被騙|討債|官司|敗訴/, '', ['這個月錢的事不太順。你也辛苦了', '這個月被拿走不少錢……下個月賺回來'], (a, b) => b.gold + b.wallet < a.gold + a.wallet],   // v21.36（第六輪試跑錯 H）：「被偷襲」「藥水被偷」沒少錢，不算；這個月錢有變少才講
  [/^被偷$/, '', ['家裡遭小偷那件事，我到現在還在氣', '藥水被偷光了……下次我會把門鎖好']],
  [/^守住了$|防衛戰/, 'good', ['這個月守住村子那一晚，我到現在手還會抖', '村民來道謝的時候，我不知道要把手放哪裡']],   // 試跑抓到：守住村子的那個月不能講成村子被打壞（「魔物闖村」那一行通知本身是壞消息，不能拿來判斷結果）
  [/防衛戰/, 'bad', ['村子這個月被打成那樣……我一直在想那天的事', '這個月村子不好過。我想幫上更多忙']],
  [/硬撐/, '', ['這個月有幾天，我是硬撐著出門的', '累的時候還是被排出門……我有撐住啦']],   // v23.04（方絢 12/21，Duet v23.03 三局都看到「我說累的時候」，那個月他沒說過累）：被排去硬撐和他自己喊累分開
  [/疲勞/, '', ['這個月我說累的時候，你有聽到嗎', '這個月一直睡不飽……']],
  [/過勞|倦怠|擺爛/, 'bad', ['這個月我真的很累。不是身體，是心裡', '這個月有幾天，我連武器都不想拿']],
  [/退休/, '', ['這個月跟你提的那件事，我是認真的', '退休的事不急，但我會一直想']] ];
function monthLine(h, m, a, b){ const K = S.gen + '/' + m; if (S.mcK && S.mcK[0] === K) return S.mcK[1]; const t = monthLine0(h, m, a, b); S.mcK = [K, t]; return t; }   // 同一張卡重開，講同一句
function monthLine0(h, m, a, b){ const E = (S.msgs || []).filter(x => x.d === m && x.k && x.k.indexOf('ev') === 0 && x.g !== '村子' && x.g !== '日記' && x.g !== '新功能');
  const cand = [], wd = famMonth(h, m); if (wd) { const p = wd.filter(t => t !== S.mcLast); return S.mcLast = pick(p.length ? p : wd); }   // §B7 另一半過世那個月
  if (famGrief(h, m)) return '這個月辛苦你了。我也是';   // §I2-5b 家裡出事、另一半剛過世：不說裝備、打贏、平平安安這些
  MC_LINE.forEach(([re, kd, L, ok, tx]) => { const hit = E.find(x => re.test(x.g) && (!kd || x.k.indexOf(kd) > 0) && (!tx || tx.test(x.t || ''))); if (hit && (!ok || ok(a, b))) cand.push(...(typeof L === 'string' ? lmMon(L, h) : L)); });   // §I7-8 L 是名字＝照個性說（lines_more.js LM_MON）
  const kills = b.kills + (b.mk || 0) - a.kills - (a.mk || 0);
  if (!cand.length) { if (kills >= 20) cand.push(`這個月打了 ${kills} 隻，手都酸了`, `${kills} 隻。我有在數`); if (b.lv > a.lv) cand.push(`升到 Lv${b.lv} 了。慢慢來，但有在往前`); if (h.mood < 35) cand.push('這個月有點悶。說不上來為什麼', '這個月……普通。下個月會好一點吧'); if (b.trust - a.trust >= 5) cand.push('這個月跟你講話，比較不用想那麼多了'); }
  // v21.29（第四輪試跑問題 A）：那個月有壞事卻沒對到上面任何一類，也不能說「平平安安」
  if (!cand.length && (E.some(x => x.k.indexOf('bad') > 0))) cand.push('這個月不太順。下個月會好一點吧', '這個月發生了一些事……我還在想', '這個月辛苦你了。我也是');
  { const P = S.pay && S.pay.last; if (!cand.length && (h.bedDays > 0 || (P && P.d === m && P.bed))) cand.push('這個月不太順。下個月會好一點吧', '這個月辛苦你了。我也是'); }   // 這個月都在躺，不說「什麼事都沒有」
  if (!cand.length) cand.push(...lmMon('calm', h));
  const t = lmPick(cand, 'mon'); S.mcLast = t; return byeNm(t); }
function monthCardHTML(h, m, a, b){ const fin = (S.finH || []).filter(x => x.d === m).pop(), c = fin ? fin.c : {}, inc = Object.values(c).filter(v => v > 0).reduce((s, v) => s + v, 0), out = -Object.values(c).filter(v => v < 0).reduce((s, v) => s + v, 0);
  const kills = b.kills + (b.mk || 0) - a.kills - (a.mk || 0), mis = Math.max(0, b.mis + (b.misL || 0) - a.mis), pic = (typeof albLoad === 'function' ? albLoad() : []).filter(p => p.g === S.gen && p.d === m && p.img).sort((x, y) => (x.hm || 0) - (y.hm || 0) /* §D4-5：回憶那張排最後 */ || (y.sc || 0) - (x.sc || 0))[0];
  // v21.69（開發者 12/13「月結單看不太懂」→ 草圖甲）：一行寫一件事，分「事務所的錢」「他這個月」；花掉的寫花在哪（最多三樣，其餘併成「等」）
  const net = Math.round(inc - out), now = Math.round(fin && fin.g != null ? fin.g : b.gold), mine = b.gen == null || b.gen === S.gen, FC = mine && typeof famCard === 'function' ? famCard(h, m) : null /* §I2-5b 家裡來信那段時間，不說平常的話 */, outs = Object.keys(c).filter(k => Math.round(c[k]) < 0).sort((x, y) => c[x] - c[y]), why = outs.slice(0, 2).map(k => `${typeof FIN_N === 'object' && FIN_N[k] || '其他'} ${fmt(-Math.round(c[k]))}`).join('・') + (outs.length > 2 ? `・其他 ${fmt(-Math.round(outs.slice(2).reduce((a, k) => a + c[k], 0)))}` : '');   /* §A5 v22.84（Duet 五局：「花掉」加起來對不上，剩下的藏在「等」裡）：第三樣以後合成「其他 N」 */   /* v22.66（12/18 討論決定 10）：只寫最多的兩樣（原本三樣塞不下，「等」前面被切掉） */
  const row = (ic, t, v, cl = '', sub = '') => `<div class="prw">${IC(ic, 2)}<div>${t}${sub ? `<small class="f14 mu mcS">${sub}</small>` : ''}</div><b class="${cl}">${v}</b></div>`;
  const meURL = (() => { try { const c = document.createElement('canvas'); c.width = c.height = 48; alFace(c.getContext('2d'), 48); return c.toDataURL(); } catch (e) { return ''; } })();
  const gv = (n, cl) => `<span class="mcG ${cl}">${IC('金幣', 1)}${n}</span>`;   // §A5 v22.84（開發者 12/20「金字不用，換成金錢圖示在數字前」）
  // §A5 v22.84（開發者 12/20）：事務所那段的圖示換成你（玩家）的大頭；賺進→收入（綠）、花掉→支出（紅）、現在有→餘額
  return `${meURL ? `<div class="psec f16 mu"><span class="mfc s mcMe"><img class="pimg" src="${meURL}" alt=""></span><b>事務所的錢</b></div>` : pSec('金幣', '事務所的錢')}
    ${(() => { const FI = { cut:'任務', hunt:'戰力', treat:'互動', merc:'一起出任務', biz:'商隊', ag:'事務所', mat:'素材', shop:'金幣', svc:'時間', care:'照顧', smith:'鐵匠', upkeep:'事務所', cbrent:'事務所', cbopen:'事務所', pay:'金幣', wage:'人際', office:'事務所', loan:'金幣', heal:'生病', cure:'生病', recycle:'素材', trav:'商隊', evi:'金幣', evo:'金幣', other:'金幣' };
      const det = (ks, cl) => ks.length ? `<div class="mcDet" hidden>${pList(ks.map(k => row(FI[k] || '金幣', ((typeof FIN_N === 'object' && FIN_N[k]) || '其他') + (k === 'upkeep' && S.upkL && S.upkL.d === m && S.upkL.n ? `（${ZONES[S.upkL.z].n} +${fmt(S.upkL.n)}）` : '') /* §G3 */, gv(`${c[k] > 0 ? '+' : '−'}${fmt(Math.abs(Math.round(c[k])))}`, cl), '', k === 'heal' && S.healL && S.healL.d === m ? `含利息 ${fmt(S.healL.it)}，還欠 ${fmt(S.healL.left)}` : ['evi', 'evo'].includes(k) && fin && fin.dt ? fin.dt.filter(x => x.k === k && Math.round(x.v)).map(x => `${esc(x.t)} ${fmt(Math.abs(Math.round(x.v)))}`).join('、') : '')))}</div>` : '';
      const ins = Object.keys(c).filter(k => Math.round(c[k]) > 0).sort((x, y) => c[y] - c[x]);
      const tap = (lab, v, cl, ks) => ks.length ? `<div class="mcTap" onclick="const d=this.nextElementSibling;d.hidden=!d.hidden;this.classList.toggle('on',!d.hidden)">${pList([row('金幣', `<span class="${cl}">${lab}</span> <span class="mcArr"><i class="arr"></i></span>`, v)])}</div>${det(ks, cl)}` : pList([row('金幣', `<span class="${cl}">${lab}</span>`, v)]);
      // §A5 v22.84（開發者 12/20「收入跟支出不用顯示小字明細，點下去後展開詳細明細，排法跟月結卡一樣」）
      return tap('收入', gv(inc >= .5 ? `+${fmt(Math.round(inc))}` : '0', 'cg'), 'cg', ins) + tap('支出', gv(out >= .5 ? `−${fmt(Math.round(out))}` : '0', 'cr'), 'cr', outs) + pList([row('金幣', '餘額', gv(fmt(now), ''))]); })()}
    ${(() => { const L = S.pay && S.pay.last; if (!mine || !L || L.d !== m) return '';   // §G2-薪 v22.84（開發者 12/20「勇者薪資不用另外打出來」）：薪酬算在「支出」裡，不另列一段；只留金幣飛過去、他講一句
      const fl = L.n > 0 && !L.flown; if (fl) setTimeout(() => { L.flown = 1; }, 7000);   // v23.04（Duet v23.03 第 3 局：重開月結卡，「+242」疊在他頭像上）：金幣飛過去、+N 只在第一次打開時演
      return `<div class="mcPayW${fl ? ' fly' : ''}">${fl ? [0, 1, 2].map(i => `<span class="mcPayB b${i}">${IC('金幣', 3)}</span>`).join('') + `<b class="mcPayN">+${fmt(L.n)}</b>` : ''}${L.jl || FC || L.n > 0 && !(L.owe > 0) && !L.pb && famGrief(h, m) ? '' : pSay(h, L.bed ? mcPayLine(h, 'payBed') : L.none ? mcPayLine(h, 'payNone') : !L.n && L.held > 0 && !L.owe && !L.pb ? mcPayLine(h, 'payHeld') : L.owe > 0 && L.mo === 1 ? mcPayLine(h, 'payOwe1', CKB.L('甲1少發')) : L.owe > 0 ? (L.o0 > 0 && L.owe > (L.new0 || 0) ? (L.new0 > 0 ? `老闆，上個月欠的加上這個月的，還欠我 ${fmt(L.owe)}……` : `老闆，上個月的薪酬還欠我 ${fmt(L.owe)}……`) : mcPayLine(h, 'payOwe', `老闆，這個月的薪酬還欠我 ${fmt(L.owe)}……`, fmt(L.owe))) :   /* v22.88（Duet 薪酬試玩：第二個月沒新薪酬還說「這個月」） */ L.pb > 0 ? (L.n > 0 ? `薪酬先扣 ${fmt(L.pb)} 還你，我拿到 ${fmt(L.n)}。${L.pbL > 0 ? `還欠你 ${fmt(L.pbL)}` : L.pbL === 0 ? '借的錢還清了！' : ''}` : `這個月的薪酬都拿去還你了（${fmt(L.pb)}）。${L.pbL > 0 ? `還欠你 ${fmt(L.pbL)}` : '還清了！'}`) /* v22.90（Duet v22.89 第 3 局：扣了多少、還欠多少都看不到） */ : !L.n ? '這個月的薪酬都拿去還你了。下個月再加油' : L.o0 > 0 ? mcPayLine(h, 'payBack') : L.avg > 0 && L.n >= L.avg * 1.6 ? mcPayLine(h, 'payBig') : L.avg > 0 && L.n <= L.avg * .5 ? mcPayLine(h, 'payLow') : mcPayLine(h, 'payOk', pick(['謝啦老闆！這個月辛苦了', '薪酬收到了，下個月也交給我', '拿到了！今晚加個菜'])))}${L.owe > 0 ? `<div class="f14 cr" style="text-align:center;margin-top:4px">薪酬 ${fmt(L.due)} 金，發了 ${fmt(L.n)}，還欠 ${fmt(L.owe)}</div>` : ''}</div>`; })()}
    ${pSec('戰力', `${esc(b.nm || h.name)}這個月`)}
    ${pList([row('危險', '打倒的怪', `${fmt(kills)} 隻`), row('任務', '做完的委託', `${mis} 件`), row('戰力', '等級', b.lv > a.lv ? `Lv${a.lv} → Lv${b.lv}` : `Lv${b.lv}`, b.lv > a.lv ? 'cg' : '')])}
    ${!mine ? '' : S.pay && S.pay.last && S.pay.last.jl ? `<div class="f14 mu" style="text-align:center;margin-top:6px">${esc(h.name)}被關著，這個月不用發薪酬</div>` : FC ? (FC.t ? pSay(h, FC.t) : '') + (FC.n ? `<div class="f14 mu" style="text-align:center;margin-top:6px">${esc(FC.n)}</div>` : '') : pSay(h, !famMonth(h, m) /* 另一半剛過世那個月，先說安靜的那句 */ && S.healL && S.healL.d === m && !S.healL.left && (S.healL.say || S.healThx === S.gen) ? (S.healThx = 0, S.healL.say = S.healL.say || heroSay(mlPick('healDone', h), h)) : monthLine(h, m, a, b))}
    ${pic ? `<div class="pb ns albc mcP"><img src="${pic.img}" alt=""><small class="f14">${esc(pic.t || '')}</small></div>` : ''}
    ${S.mcHint ? '' : (S.mcHint = 1, '<div class="f12 mu" style="text-align:center;margin-top:6px">點右上角關掉・設定裡可以改成只在事務所看</div>')}`; }   // v22.66（12/18 討論決定 10）：看過一次就不再寫
// 月份換了（main.js 在新的一個月第 1 週開始時呼叫）
// v21.45（錯 AF）：新開的遊戲第一個月也要有底，月初才跳得出第一張月結卡
setInterval(() => { try { if (S && S.day === 0 && !S.mSnap && !offline && H() && !['dead', 'retired', 'left', 'dying'].includes(H().act)) S.mSnap = monthSnap(H()); } catch (e) {} }, 300);
let MC_W = 0;   // §D4-2 89-21：月結卡正在排隊等著跳（main.js slowMul：住院快轉先停，免得卡片晚好幾天才跳）
let MC_Q = 0;   // v23.06：這次開著的頁面已經排了月結卡（補跳那段不重複排）
function monthTurn(){ const h = H(); if (!h || ['dead', 'retired', 'left', 'dying'].includes(h.act)) return;
  const a = S.mSnap, b = monthSnap(h), m = S.day - 1; if (S.misL && S.misL.d === m) b.misL = S.misL.n; S.mSnap = b;   // v21.69：年底件數會歸零，歸零前先記著
 
  if (!a || a.d !== m || (a.gen != null && a.gen !== S.gen)) return;   // 舊存檔的第一個月、剛換代：沒有上個月的底，不跳
  S.mcData = { m, a, b, off:offline ? 1 : 0 };   // 事務所「收支」頁也看得到最近這一張；off＝離線補算時產生的（不會跳，新手第 3 個月那張卡不等它）
  if (S.day === 1 && S.tut && S.tut.m1 && !S.mcQuiet) S.mcPend = m;   // v23.06（第一階段檢查第 12 條）：新手的第一張月結卡，離線、重新整理錯過了，回來補跳（tut1.js）
  if (offline || S.mcQuiet) return;
  if (S.day % 12 === 0) return;   // 年終那一張比較大，這個月不另外跳月結
  if (mcT1() && S.tut.on) { S.mcW = S.day; qPark(['retire']); return; }   // 新手第一張：他先講一句「要算帳了」，再跳卡（tut1.js）
  const show = () => { MC_W = 0; try { if (H() !== h) return; openPop(monthCardHTML(h, m, a, b), '月結・第 ' + ym(m), '金幣', 0, 1); } catch (e) { console.error(e); } };
  MC_Q = MC_W = 1; S.mcW = S.day; qPark(['retire']); if (typeof popWhenFree === 'function') popWhenFree(() => afterTalk(show)); else show(); }
// §J5-序（方絢 12/24）：月結卡還沒看完就關掉、重新整理：同一個月回來補跳一次，排著的問題等它看完。S.mcW＝還沒看完的是哪個月跳的
const mcT1 = () => S.day === 1 && S.mcPend === 0;   // 新手第一張：還沒打開過的由 tut1.js 補跳，打開過、看到一半的由這裡補
const mcAgain = () => !!S && !offline && !MC_Q && !S.mcQuiet && !!S.mcData && (S.mcW === S.day || mcT1());
{ let on = 0, wait = 0; setInterval(() => { try { if (!S || offline || OFFP || S.mcW == null) return;
  if (mcOpen()) { on = 1; return; } if (on) { on = 0; S.mcW = null; save(); return; }
  if (S.mcW !== S.day || S.mcQuiet) { S.mcW = null; return; } if (wait || mcT1() || !mcAgain() || performance.now() < 8000 /* 剛打開先等離線補算、招呼 */) return;
  wait = 1; popCalm(() => { wait = 0; if (!mcAgain()) return; MC_Q = 1; monthCardAgain(); }); } catch (e) {} }, 400); }
function monthCardAgain(){ const d = S.mcData, h = H(); if (!d) return toast('還沒有上個月的月結'); openPop(monthCardHTML(h, d.m, d.a, d.b), '月結・第 ' + ym(d.m), '金幣', 0, 1); }

// ---------- 年終（每年第 12 個月第 4 週結束）----------
const YE_FUTURE = { first:['第一年就這樣過了。老實說，我本來以為撐不到年底', '明年我想打得更深一點。你會陪我吧'],
  mid:['明年想把裝備弄好一點，再往下一區走', '明年我想多存一點錢。你也是吧', '新的一年，一樣麻煩你了', '明年……先平安就好。然後再貪心一點'],
  good:['有你在，明年我什麼都敢試', '明年也一起。這句我是認真的'], low:['明年……我想過得輕鬆一點', '新的一年，希望我們能好好講話'],
  late:['我在想，再做一年左右，就差不多了', '明年的這個時候，我可能不在這張桌子前面了'] };
function yearSnap(h){ const y = Object.assign({}, typeof yr === 'function' ? yr() : {}), L = (S.finH || []).slice(-11), inc = L.reduce((a, x) => a + Object.values(x.c || {}).filter(v => v > 0).reduce((s, v) => s + v, 0), 0), out = L.reduce((a, x) => a + Object.values(x.c || {}).filter(v => v < 0).reduce((s, v) => s - v, 0), 0);
  return { y, inc, out, kills:(h.kills || 0) + (h.misKills || 0) - (S.yKills0 || 0), lv:h.lv, lv0:S.yLv0 || 1 }; }
function yearCard(t, html){ try { openPop(html, t, '代表作', 0, 1); $('mBox').classList.add('yebox'); } catch (e) { console.error(e); } }
function yearEnd(h, Y){ if (!h || ['dead', 'retired', 'left', 'dying'].includes(h.act)) return;
  const yN = Math.floor(S.day / 12) + 1; S.yKills0 = (h.kills || 0) + (h.misKills || 0); S.yLv0 = h.lv;
  if (typeof yearSum === 'function') try { const R = yearSum(); if (R) { Y.inc = R.inc; Y.out = R.out; } } catch (e) { console.error(e); }   // 年度總結不再只限有記帳助理
  // 年結只留一筆（開發者 12/15「依建議」）：yearSnap 在月底結帳之前拍，只有前 11 個月；這裡改用結帳之後 12 個月都算進去的數字（年終那一筆、這一年多的錢、有賺獎都用這個）
  const left = typeof tenureMo === 'function' ? tenureMo(h) - (servedMo(h) + 1) : 99, first = servedMo(h) < 13, late = left <= 15;
  let line; if (late && !h.jl && typeof retireHint === 'function' && !h.retHint) { retireHint(h); line = pick(YE_FUTURE.late); } else line = pick(h.jl ? YE_FUTURE.low : first ? YE_FUTURE.first : late ? YE_FUTURE.late : h.trust >= 70 ? YE_FUTURE.good.concat(YE_FUTURE.mid) : h.trust < 35 ? YE_FUTURE.low : YE_FUTURE.mid);
  const stage = typeof careerStage === 'function' ? careerStage(h) : 0, was0 = h.lookS != null ? h.lookS : servedMo(h) <= 12 ? careerStage({ age:h.age - servedMo(h) / 12 * LIFE_K }) : stage, changed = stage !== was0;   /* 來不到一年的跟剛簽約時比；舊存檔第一次不說 */ h.lookS = stage;
  logLife(`第 ${yN} 年年終`); ev('good', '年終', `第 ${yN} 年結束了：這一年進來 ${fmt(Math.round(Y.inc))} 金、出去 ${fmt(Math.round(Y.out))} 金`);
  if (offline) return;
  const r = rankOf(), rp = clamp(S.rep, 0, 100), seg = rp >= 75 ? '良心事務所' : rp >= 55 ? '風評不錯' : rp >= 35 ? '有些負評' : rp >= 15 ? '血汗事務所' : '沒人想來', am = Y.y.n ? Math.round(Y.y.mood / Y.y.n) : Math.round(h.mood);
  const aw = [[Y.kills >= 300 ? '打怪王' : Y.kills >= 120 ? '勤勞獎' : '', `這一年打倒 ${fmt(Y.kills)} 隻`], [Y.y.hurt === 0 ? '平安獎' : '', '一整年沒有重傷'], [am >= 70 ? '笑容獎' : '', `一整年平均心情 ${am}`], [Y.inc - Y.out > 0 ? '有賺獎' : '', `事務所這一年多了 ${fmt(Math.round(Y.inc - Y.out))} 金`], [h.lv - Y.lv0 >= 3 ? '成長獎' : '', `升了 ${h.lv - Y.lv0} 級`]].filter(x => x[0]);
  const tt = `年終・第 ${yN} 年`, html = `<div class="yeSnow"><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="mcT f16" style="text-align:center"><b>第 ${yN} 年・年終</b></div>
      ${pSec('排程', '這一年')}<div class="ptls">${[['危險', fmt(Y.kills), '打倒的怪'], ['任務', (Y.y.mis || 0) + (Y.y.ag || 0), '做完的委託'], ['生病', Y.y.hurt || 0, '重傷'], ['心情', am, '平均心情'], ['金幣', fmt(Math.round(Y.inc - Y.out)), '這一年多的錢']].map(([ic, v, n]) => pTile(IC(ic, 2), `<b${String(v).length > 5 ? ' class="f16"' : ''}>${v}</b>`, TIPA(ic, n, ''))).join('')}</div>
      ${pSec('名聲', '事務所評等')}${pList([`<div class="prw">${IC('名聲', 2)}<div>${esc(RANKS[r][1])}</div><b class="cg">名聲 ${fmt(Math.round(S.fame))}</b></div>`, `<div class="prw">${IC('心情', 2)}<div>外面的風評</div><b>${seg}</b></div>`])}
      ${pSec('代表作', '頒獎')}${pList(aw.length ? aw.map(x => `<div class="prw">${IC('金牌', 2)}<div>${esc(x[0])}</div><b class="mu f14">${esc(x[1])}</b></div>`) : ['<div class="prw"><div class="mu">今年沒有拿到獎。明年再來</div></div>'])}
      ${changed ? `<div class="f14 co" style="text-align:center;margin:6px 0">${esc(h.name)}看起來跟去年不太一樣了：${esc(CAREER_LOOK[stage] || '')}</div>` : ''}
      ${(() => { const E = typeof eldersHere === 'function' ? eldersHere().filter(n => !n.ill) : []; return E.length ? `<div class="f14 mu" style="text-align:center;margin:6px 0">${E.map(n => esc(n.name)).join('、')}也來了，說：「${pick(['又一年了。你們比我們那時候厲害', '年終這頓，我每年都來', '看到事務所還亮著燈，我就放心了'])}」</div>` : ''; })()}
      ${(() => { const F = typeof famCard === 'function' ? famCard(h, S.day - 1) : null, W = famMonth(h, S.day - 1); return !F ? pSay(h, W ? pick(W) : line) /* §B7 另一半在第 12 個月過世 */ : (F.t ? pSay(h, F.t) : '') + (F.n ? `<div class="f14 mu" style="text-align:center;margin:6px 0">${esc(F.n)}</div>` : ''); })()}`;
  const show = () => { MC_W = 0; if (H() === h) yearCard(tt, html); };
  qPark(['retire']); if (typeof f9Year === 'function' && f9Year(h, tt, html)) return;   // §I4-10：先演廣場放煙火，演完才跳年終卡
  MC_W = 1; if (typeof popWhenFree === 'function') popWhenFree(show); else show(); }

// ---------- 年資階段（清單 101）：畫面不寫幾歲，從外表和說話看出來。頭像要等美術畫，這裡先定階段和文字 ----------
// v21.61：改照人生階段——0 少年、1 青年、2 壯年、3 老年
const CAREER_LOOK = ['', '肩膀寬了一點，眼神比較穩', '頭髮帶了一點灰，講話比以前穩', '頭髮全白了，講話不急了'];   // v21.61：跟頭像的頭髮同一個時間換
const careerStage = h => Math.max(0, ['少年', '青年', '壯年', '老年'].indexOf(lifeStage(h.age || 20)));

// ---------- 退休生涯總結（清單 106）：放在結局「生平」那一頁，看完進歷代勇者牆 ----------
function careerSum(h){ const yrs = Math.max(1, Math.round((S.day - (h.joined != null ? h.joined : h.born)) / 12)), won = Object.keys(S.gateWon || {}).length, G = h.gear || {};
  const boss = [h.bossKill ? `打倒魔王 ${h.bossKill} 次` : '', won ? `打倒 ${won} 區的守門` : ''].filter(Boolean).join('、') || '沒有打過魔王';
  const tre = (h.charms || []).map(k => (typeof TREASURES !== 'undefined' && TREASURES[k] ? TREASURES[k].n : k)).slice(0, 4), gear = ['w', 'body'].map(sl => G[sl] && typeof itemName === 'function' ? itemName(h, G[sl]) + (fgLv(h, sl) ? ` +${fgLv(h, sl)}` : '') : '').filter(Boolean);
  const stay = h.retStay ? `你開口留過他一次，他多做了 ${h.retStay} 個月${h.stayGood === 1 ? '，他說很慶幸有留' : h.stayGood === 0 ? '，他說那段日子很辛苦' : ''}` : h.retAsked ? '你開口留過他，他沒有答應' : '你沒有留他';
  const last = h.lastThing === 'trip' ? '退休前，你陪他走了最後一趟' : h.lastThing === 'meal' ? '退休前，你們吃了一頓很久的飯' : '';
  return { yrs, boss, money:Math.round(h.wallet || 0), tre:tre.concat(gear).join('、') || '沒有留下什麼寶物', stay, last, kills:h.kills || 0 }; }
function careerHTML(h){ if (h.act !== 'retired') return ''; const c = careerSum(h);
  return `<div class="esec"><span>生涯總結</span><span class="num s mu"><b>當了 ${c.yrs} 年勇者</b></span></div>
    <div class="pb erows">${[['危險', c.boss], ['金幣', `存了 ${fmt(c.money)} 金`], ['寶物', '帶過的：' + c.tre], ['心願', c.stay], c.last ? ['生平', c.last] : null].filter(Boolean).map(([ic, t]) => `<div>${IC(ic, 2)}<span class="f14">${esc(t)}</span></div>`).join('')}</div>`; }
// 12/16 試跑第一階段（開發者選甲「卡片關掉才浮出來」）：月結卡、年終卡開著時，「信任 +1」「放棄，沒報酬」這類浮字會蓋住卡片上的數字 → 先排著，卡片關掉再一個一個浮出來
const mcOpen = () => !!document.querySelector('#mission.on #mBox :is(.mcMe, .mcG, .mcP, .mcS, .mcT, .yeSnow)');
{ const t0 = toast, Q = []; let tm = null;
  const flush = () => { if (mcOpen()) return; clearInterval(tm); tm = null; Q.splice(0).forEach((x, i) => setTimeout(() => t0(x), i * 1700)); };
  toast = function(t){ if (!mcOpen()) return t0(t); if (!Q.includes(t)) Q.push(t); if (!tm) tm = setInterval(flush, 400); }; }

// §G2-薪 v22.96（開發者 12/20「以你的建議進行修改」）：月結卡上他講的那句，從 money_lines.js 挑，照他的說話風格換；old＝原本那句（也放進去一起挑），amt＝欠多少（換掉 {欠}）
// 同一張卡重開不換句子（87-37）：挑過的記在 S.pay.last.say
function mcPayLine(h, k, old, amt){ const L = S.pay && S.pay.last; if (L && L.say && L.sayK === k) return L.say;
  let t = k !== 'payOwe1' && typeof ML === 'object' ? mlPick(k, h) : ''; if (old && (!t || chance(.25))) t = old; if (!t) return old || '';
  if (amt != null) t = t.split('{欠}').join(amt); t = typeof heroSay === 'function' ? heroSay(t, h) : t; if (L) { L.say = t; L.sayK = k; } return t; }
