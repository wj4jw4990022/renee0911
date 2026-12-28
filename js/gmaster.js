// §F3-發-長　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · gmaster.js：公會長老倫——第一次見面、他發的委託、變朋友以後每個月請他把公會板換一批（方絢 12/26 選「換委託」；順序表 專案資料夾 村民交情_1226/事件順序表_公會長老倫.md）
//   S.gm = { w:熟悉以後在線上過了幾週, l:上次看的是第幾週, met:見過了, tut:說明卡看過了, sw:哪個月換過 }，都跟著事務所，換勇者不重來
'use strict';
const GM_A0 = 18;        // 剛認識的交情（草圖上的數字）
const GM_END = 20.6;     // 他們晚上幾點走回去（一般村民 19 點多）
const GM_WAIT = 2;       // 熟悉以後，幾週都沒走過公會門口就不等了，直接在門口
const gmN = () => npc('gmaster'), gmNm = () => (gmN() || {}).name || '公會長';

// ---------- 樣子：跟「被遺忘的勇者」故事裡同一位（寬邊帽、徽章；灰鬍子只有老倫有） ----------
const GM_CV = new WeakMap();
function gmDeco(g, y, beard){ const r = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(a, b, w, h); }, O = '#3f2631';
  g.globalCompositeOperation = 'source-atop'; r(18, y + 10, 1, 5, '#8fb4dc'); r(29, y + 10, 1, 5, '#8fb4dc'); r(23, y + 10, 2, 5, '#f4eee0'); g.globalCompositeOperation = 'source-over';
  if (beard) { r(20, y + 8, 8, 1, '#8a8690'); r(21, y + 9, 6, 1, '#a8a4ae'); r(22, y + 10, 4, 1, '#8a8690'); }
  r(26, y + 12, 2, 2, '#f2c14e'); r(26, y + 12, 1, 1, '#fff3a0');
  r(19, y - 4, 10, 6, O); r(14, y, 20, 4, O); r(21, y - 2, 6, 3, '#4f7eb4'); r(21, y - 2, 6, 1, '#8fb4dc'); r(20, y, 8, 1, '#f2c14e'); r(16, y + 1, 16, 1, '#4f7eb4'); r(16, y + 2, 16, 1, '#34587f'); }
const GM_DECO = { gmaster:(g, y, h) => gmDeco(g, y, h.seed === 'stg-boss') };   // 戴在頭上的東西：職業 → 怎麼畫
{ const k0 = kenCanvas; kenCanvas = function(h, kind){ const c = k0.apply(this, arguments); const D = h && GM_DECO[h.role]; if (!D || kind === 'down') return c; const o = GM_CV.get(c); if (o) return o;
  const n = document.createElement('canvas'); n.width = c.width; n.height = c.height; const g = n.getContext('2d'); g.drawImage(c, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data; let y = 0;
  for (let i = 3; i < d.length; i += 4) if (d[i]) { y = Math.floor(i / 4 / c.width); break; }
  D(g, y, h); GM_CV.set(c, n); return n; }; }

// ---------- 他說的話 ----------
NT_ROLE.gmaster = { d:['這面牆上，每一塊名牌我都擦過。', '公會的椅子都是我修的。……會搖的那張，是我坐的。', '委託單貼歪了，小事。人沒回來，才是大事。', '我每天早上先數名牌，再喝茶。順序不能反。', '年輕的時候，我也想當勇者。後來發現，總要有人在這裡等。', '櫃台的鈴鐺又壞了。……不是我敲的。', '有人問我，公會長都在做什麼。我說，在門口等人。'],
  lo:['危險的委託，先來問我。', '慢慢走。公會不會跑。', '嗯。平安就好。'], hi:['{h}，坐。今天沒有要派你出門。', '{h}，你的委託單，我都收在同一個抽屜。', '{h}，這批不喜歡就說。我再幫你找。', '你回來的時候，門會響兩聲。我聽得出來。'],
  wx:{ rain:['下雨了。……出門的人，帶傘了嗎。'], snow:['雪這麼大。今天晚一點關門好了。'], storm:['風這麼大。……還有人沒回來。'], 夏:['天氣熱，水要帶夠。別笑，真的有人忘記。'], 冬:['路上結冰了。慢一點，沒人催你。'] } };
ROLE_TALK.gmaster = ['{n}又在擦牆上的名牌', '{n}說，危險的委託他都先去看過', '{n}站在公會門口，好像在等誰'];
const GM_HI = '我是公會長{n}。以後危險的委託，我親自交給你。';
const GM_RE = ['我會活著回來，把事情做完。', '危、危險才好。……簡單的我還不想接呢。', '好！越危險越好！……開玩笑的！', '危險的啊……好。做完再睡。', '危、危險的嗎……我會先看清楚再去。', '好！我會自己回來跟你說！'];   // [正經, 傲嬌, 豪邁, 懶散, 膽小, 開朗]
const gmRe = (h, L) => L[{ timid:4, cheery:5 }[own6(h)] ?? { just:0, vain:1, big:2, lazy:3 }[voiceOf(h)] ?? 0];

// ---------- 第一次見面：勇者在大街上，他從門裡走出來、走到勇者旁邊 ----------
let GMT = null;          // 正在見面：{ id, P, n, s:他站勇者哪一邊, x, y, a, tx, c:演了多久, at, wk, k:讓開了幾位 }
let gmStay = () => !!GMT && performance.now() - GMT.at < 3000 || opStay() /* §F3-發-據 據點門口也一樣，別的演出先等 */;   // 勇者停下來、時鐘幾乎停住（map.js、main.js）
const gmBan = () => typeof CKB !== 'undefined' && CKB.ban(H());
const gmOn = () => S.day >= 2 && !(S.day === 2 && wkOf() < 1) || !paceTut() && !t1Safe();   // 有教學的：第 3 個月第 2 週起，不跟那個月剛開的新東西擠
const gmClear = () => !(S.q || S.bq || S.paused || S.agOut || sheetT || document.hidden || tutCur || S.tut && (S.tut.fk || S.tut.line) || popBusy() || turnBusy() || GVP || bigAny() || tourRound() >= 0 || defLive() || S.byeV || $('app').classList.contains('chatx') || typeof LFE !== 'undefined' && LFE || typeof DR !== 'undefined' && DR || typeof GWIN !== 'undefined' && GWIN || document.querySelector('#mission.on, #end.on, #dying.on, #evp.on, #thea, #tmenu, #pop.on'));
// 每個團體補進來的人，見面都走這一套（金老闆在 gold.js）：st 記在存檔哪裡、fam 跟哪個團體熟悉、b 從哪一棟走出來、story 哪一條故事裡有他（who＝故事裡怎麼叫他）
const GMP = { gmaster:{ st:'gm', fam:'guild', b:'guild', story:'guild', who:'公會長', tag:'公會', hi:GM_HI, re:GM_RE, call:'勇者，等一下。', off:gmBan, log:n => `認識了公會長${n.name}，危險的委託以後由他發`,
  add:() => gmPut('guild', { id:'gmaster', title:'公會長', name:'老倫', sex:'m', role:'gmaster', age:57, pw:0, seed:'stg-boss', _cloth:'#3f6ea0', look:{ style:'side', hair:'#8a8690', skin:'#eab890' } }) } };
const gmCnt = () => Object.keys(GMP).filter(id => npc(id)).length;   // 村子多畫幾位，不把別人擠掉
function gmPut(after, o){ const n = mkNpc(o, GM_A0), i = S.npcs.findIndex(x => x.id === after); S.npcs.splice(i < 0 ? 0 : i + 1, 0, n); return n; }
const gmStory = P => { const s = S.story && S.story[P.story]; return !!s && ((s.ch || 0) > 0 || (s.ends || []).length > 0 || !!s.op); };   // 故事裡已經跟他說過話了
const gmAway = id => { const P = GMP[id]; return !!P && stvUp(P.story) && stvWho(P.story) === P.who; };   // 他正在你的事務所等著講故事：不能同時站在路上
const gmMet = (P, n) => { const s = S[P.st] = S[P.st] || {}; s.met = 1; s.mw = dk(); gvQuiet(() => ev('good', P.tag, P.log(n))); };
function gmQuiet(id, P){ const n = npc(id) || P.add(); gmMet(P, n); vilPos.set(id, { v:177, in:1, w:3, t:VT[P.b] || 0 }); save(); }
// 一次只認識一位：老倫還在等，或這一週才見到他，後面的先不數
const gmTurn = id => { if (S.opMw === dk()) return false; if (id === 'gmaster') return !(S.gd && S.gd.mw === dk()); const s = S.gm; return !(s && !s.met && !gmBan()) && !(s && s.mw === dk()); };
function gmWk(){ Object.entries(GMP).forEach(([id, P]) => { if (npc(id)) { const s = S[P.st] = S[P.st] || {}; s.met = 1; return; } if (!gmTurn(id)) return; let s = S[P.st];
  if (!s) { if (famLv(bzS(P.fam).v) < 2 || !gmOn()) return; s = S[P.st] = { w:0, l:dk() }; }   // 到過一次「熟悉」就記住，之後變淡也算
  if (s.l !== dk()) { s.l = dk(); s.w++; } if (P.off && P.off()) return; if ((gmStory(P) || s.w > GM_WAIT) && gmClear()) gmQuiet(id, P); }); }   // 離線過的時間只算一週
// 正要走回家也可以叫住他；早上出村、受傷、你跟在旁邊、有急事、淋雨時不叫
const gmWalkHome = h => V.gk === 'home' && V.mv && !V.exiting && !V.pk && !V.st && !V.inside && Math.abs(V.y - V_WALK) <= 1 && heroMap(h) === 'vil' && turnNpc() && !WR && !OW && !hwOn(h) && !(h.bedDays > 0) && !vCarry() && !famGrief(h) && !llWhere(h) && !llOther0() && !llHold() && !meWith() && !wpUrgent(h) && !bigWait(h) && !llWet() && !(h.act === 'mission' && !llIdle(h));
function gmTry(now){ if (GMT || offline || V.x == null || (V.t || 0) !== 0) return; const h = H(), hr = hourOf(); if (hr < 8 || hr >= 20.3) return;
  for (const id in GMP) { const P = GMP[id], s = S[P.st], d = VD[P.b] - V.x, far = Math.abs(d); if (!s || s.met || npc(id) || !gmTurn(id) || gmStory(P) || P.off && P.off() || far < 12 || far > 240) continue;
    if (LL || LL_OUT || !gmClear() || BUB.cur || BUB.q.length || EPC || EPQ.length || !(llFree(h) === 1 || gmWalkHome(h))) return;
    const n = P.add(), sd = Math.sign(d); GMT = { id, P, n, s:sd, x:VD[P.b], y:V_DOOR, a:0, tx:V.x + sd * 20, c:0, at:now, wk:dk(), k:0 }; V.mv = false; V.left = sd < 0; gmMet(P, n); save(); SFX('gate_open', { v:.25 }); return; } }
function gmEnd(){ const G = GMT; if (!G) return; GMT = null; vilPos.set(G.id, { v:177, x:G.x, tx:G.x, y:V_WALK, ty:V_WALK, t:0, w:.8 }); popMark(); save(); }   // 說完從站的地方自己走回門口
function gmDraw(now){ if (!S || !H()) return; gmTry(now); const G = GMT; if (!G) return; const h = H();
  if (offline || G.wk !== dk() || heroMap(h) !== 'vil' || V.inside || V.x == null || V.st || Math.abs(V.x - (G.tx - G.s * 20)) > 6 || G.c > 16000) { gmEnd(); return; }
  const hold = !!S.q || S.paused || document.hidden || document.querySelector('#mission.on'), dt = hold ? 0 : Math.min(100, now - G.at); G.at = now; V.left = G.s < 0;
  vilPos.forEach((p, id) => { if (id === G.id || p.gw === G || p.cl || p.in || (p.t || 0) !== 0 || Math.abs(p.x - G.tx) > 26) return; p.gw = G; p.tx = G.tx + G.s * (34 + G.k++ * 18); p.w = 4; });   // 站在他們中間的村民讓開，一人一個位置
  G.a = Math.min(1, G.a + dt / 300); let mv = false; const left = Math.abs(G.tx - G.x), run = left > 50;
  if (G.y < V_WALK) { G.y = Math.min(V_WALK, G.y + dt * .02); mv = true; } else if (left > 1) { const v = dt * (run ? .1 : .05); G.x += clamp(G.tx - G.x, -v, v); mv = true; } else G.c += dt;   // 先走下門口，再沿著路走過來；離得遠就用跑的，邊跑邊喊
  const wl = mv && G.y >= V_WALK ? G.tx < G.x : G.s > 0, y = G.y; ctx.globalAlpha = G.a; flSh(G.x, y, 7, .2); drawSprite(ctx, G.n, G.x, y, false, now, { moving:mv, left:wl, noEmo:true }); ctx.globalAlpha = 1; f9UmbIf(G.n, G.x, y, now, mv, wl);
  if (hold) return; if (mv) { if (run && G.y >= V_WALK) pxSay(clamp(G.x, V.x - 60, V.x + 60), y - 38, G.P.call); return; }
  const t = G.P.hi.replace('{n}', G.n.name), T1 = 1000 + t.length * 95;
  if (G.c < T1) { pxSay(G.x, y - 38, t); if (!G.m) { G.m = 1; npcMsg({ n:G.n.name, id:G.id, s:G.n.sex, a:G.n.age }, t); } }
  else { if (!G.r) { G.r = 1; say(gmRe(h, G.P.re)); } if (G.c > T1 + 3200) gmEnd(); } }
{ const b0 = bqHide; bqHide = function(sc){ return !sc && gmStay() || b0(sc); }; }   // 見面時他頭上的「？」先收起來

// ---------- 變朋友以後：說明一次 ----------
function gmTeach(){ if (!S.gm || S.gm.tut || !paceTut() || !gmN() || !isFr('gmaster') || gmBan() || !gmClear() || popHold() || uiBusy() || CBS || ROADV || OFFP || performance.now() < 6000 || (S.gvQ || []).some(e => e.id === 'gmaster')) return;
  S.gm.tut = 1; save(); flipCard(`<i class="gmfc">${pimg(gmN(), 'happy')}</i>`, '換一批委託', [`公會板的委託不喜歡，可以請${gmNm()}換一批，一個月一次。`], null, () => { qTop(); openSheet('quest', 'offer'); gmSee(); }); }

// ---------- 換一批：哪些能換、換成什麼 ----------
const GM_NO = [...GV_NO, 'zg', 'rv', 'boss', 'boss2'];
const gmEl = o => !!o && o.z >= 0 && o.reward > 0 && (o.hard || o.tier === 'safe' || o.tier === 'hi') && !GM_NO.some(k => o[k]) && !(typeof tmKind === 'function' && tmKind(o) === 'timed') /* 12/28 檢查員：名字是救人、護送的會被標成限時，限時的不換 */ && !(S.wantQ || []).some(x => x && x.o && x.o.id === o.id);   // 公會板上貼的、公會聽來的
// 掛著的、排好的、正在做的、先放著的、他想接的、帶回來還沒決定的都不重複
function gmNames(){ const h = H(); return new Set([...(S.offers || []), ...(S.queue || []), ...(S.bizBack || []).map(e => e.c), ...(S.wantQ || []).map(x => x && x.o), h.mission, h.offMis && h.offMis.o].filter(Boolean).map(nmBare)); }
// 同一種的還有哪些：[地區, 層, 名字]。打得過的換打得過的、有點危險的換有點危險的；原本那件在他還不安全的新地區，就換新地區第 1 層的；困難的換另一件困難的
function gmCand(o, no){ const h = H(), P = powerS(h), T = caseTop(), L = [], put = (z, c, n) => { if (!no.has(nmBare({ n }))) L.push([z, c, n]); };
  if (o.hard) { const zs = new Set([o.z, ...S.offers.filter(gmEl).map(x => x.z)]); openCells().forEach(([z, c]) => { if (c >= 2 && zs.has(z) && (!caseHard(z) || P / cellD(z, c) >= .9)) put(z, c, hardN(z, c)); }); return L; }
  const lo = o.tier === 'hi' ? .9 : 1.35, hi = o.tier === 'hi' ? 1.25 : 9, hd = caseHard(o.z), r0 = P / cellD(o.z, o.cell || 0) * .8; openCells().forEach(([z, c]) => { const r = P / cellD(z, c); if (z <= T && caseHard(z) === hd && (hd ? c === 0 && r >= r0 /* 不會換到難很多的 */ : r >= lo && r <= hi)) layerNames(z, c).forEach(n => put(z, c, qSeasonN(n))); });
  if (!L.length) layerNames(o.z, o.cell || 0).forEach(n => put(o.z, o.cell || 0, qSeasonN(n))); return L; }
function gmPick(L, o){ if (!L.length) return null; if (o.hard) return pick(L); const z0 = caseZone(), zs = [...new Set(L.map(x => x[0]))].sort((a, b) => b - a), z = zs.find(x => x <= z0) ?? zs[zs.length - 1], M = L.filter(x => x[0] === z), cs = [...new Set(M.map(x => x[1]))].sort((a, b) => b - a).slice(0, 2), c = pick(cs); return pick(M.filter(x => x[1] === c)); }   // 地區的比例跟貼公會板一樣，層數挑最深的兩層
const gmList = () => { const no = gmNames(); return (S.offers || []).filter(o => gmEl(o) && gmCand(o, no).length); };
let GM_NEW = new Set();   // 剛換來的（委託頁掛「新」，離開就收掉）
function gmSwap(ad){ const no = gmNames(), rk = guildRk(), out = [], ids = new Set([...S.offers, ...(S.queue || []), ...(S.wantQ || []).map(x => x && x.o), H().mission, H().offMis && H().offMis.o].filter(Boolean).map(o => o.id)); let i = 0;
  const id = () => { let v; do v = +(S.day * 10 + 4 + ++i / 100).toFixed(2); while (ids.has(v)); return v; };   // 不跟公會板 0～3.5、據點 5、第一件森林 6.6、公會聽來的 7、魔王 8、9 撞
  const old = S.offers.filter(gmEl), nw = new Map(); old.forEach(o => { const c = gmPick(gmCand(o, no), o); if (!c) return; const n = o.hard ? hardOffer(c[0], c[1], id(), rk) : layerOffer(c[0], c[1], id(), o.tier, rk); if (!o.hard) n.n = c[2]; no.add(nmBare(n)); nw.set(o, n); out.push([o, n]); });
  if (!out.length) return out; if (ad) adRec().bd = 1; else S.gm.sw = S.day;   /* 看廣告換的（§F3-發-廣）一天一次，不佔公會長一個月一次的那次 */ S.offers = S.offers.map(o => nw.get(o) || o); tmSweep(); out.forEach(([o, n]) => { gvMark(n); if (mOffer === o) mOffer = null; if (CK.mis && CK.mis.o === o) CK.mis.o = null; });
  GM_NEW = new Set(out.map(x => x[1].id)); PG.qlist = 0; gvQuiet(() => ev('good', '公會', `${gmNm()}把公會板換了一批，換了 ${out.length} 件`)); save(); return out; }
// §F3-發-廣（方絢 12/28）：看廣告換一批，一天 1 次。同一套換法、同一段演出；見過公會長以後才有，認識他的那一週先不出（一次只介紹一樣）
// 回傳 null＝沒有這顆；[能不能按, 字]
function gmAdState(){ const n = S && S.gm && S.gm.met && H() ? gmN() : null; if (!n || !n.alive || typeof adCan !== 'function' || !adCan() || adN('bd') >= 1 || S.gm.mw === dk() || gmBan()) return null; const hr = hourOf();
  if (gvIll(n) || hr < 8 || hr >= 19 || gmAway('gmaster') || S.agOut || S.byeV && S.byeV.id === n.id || GVP && GVP.L.some(e => e.id === n.id) || !gmList().length) return null; return [1, DUN_AD.free() ? '直接換一批' : adTest() ? '換一批（測試用的，先不播廣告）' : '看廣告換一批']; }
function gmAdAsk(){ const s = gmAdState(); if (!s) { renderSheet(); return; } const L = gmList(), n = gmN(); GM_ST = L.map(o => o.id).join();
  openPop(`<div class="gmq"><span class="gvbf">${pimg(n)}</span><div class="gmsy">「這批不合適？我看看還有哪些。」</div><button class="gvq"${TIPA('問號', '換一批委託', '簡單的換簡單的，危險的換危險的。換來的報酬不一定比較高。接好的、限時的、跑業務帶回來的、魔王都不會換。一天一次。')} aria-label="怎麼換">${IC('問號', 2)}</button></div>
    <div class="psec f16 mu"><b>會換掉這 ${L.length} 件</b></div><div class="gmls">${L.map(o => `<div>${qIcon(o)}<span>${esc((o.n || '').replace(/^[^：]*：/, ''))}</span></div>`).join('')}</div>
    <div class="gmbt"><button class="pb" id="gmNo"><b>先不要</b></button><button class="pb au" id="gmGo"><b>${DUN_AD.free() || adTest() ? '換' : '看廣告換'}</b></button></div>${adTest() ? '<div class="smno">測試用的，先不播廣告</div>' : ''}`, '換一批委託', '任務', true, true);
  $('gmNo').onclick = closeMission; $('gmGo').onclick = async () => { const b = $('gmGo'); if (!gmAdState()) { closeMission(); renderSheet(); return; } if (gmList().map(o => o.id).join() !== GM_ST) { toast('公會板剛剛變了，再看一次'); gmAdAsk(); return; }
    b.disabled = true; const ok = await adRun(); if (!ok) { if (b.isConnected) b.disabled = false; return; } if (!gmAdState() || gmList().map(o => o.id).join() !== GM_ST) { if (b.isConnected) { closeMission(); toast('公會板剛剛變了，再看一次'); } if (sheetT) renderSheet(); return; }   /* 看完回來板子變了：不換、不記次數 */
    const all = gmList().length, R = gmSwap(1); if (!R.length) { closeMission(); renderSheet(); return; } gmShow(R.length, all - R.length); }; }

// ---------- 委託頁的按鈕 ----------
// 回傳 null＝還沒有這顆；[能不能按, 字]
function gmState(){ const n = S && S.gm && H() ? gmN() : null; if (!n) return null; const fr = n.aff >= 50, hr = hourOf(); if (!fr && !(n.frG === (H().gen || S.gen))) return null;   /* 這位勇者跟他當過朋友才列 */
  if (!n.alive) return [0, '公會長的位子空著']; if (gmBan()) return [0, '停權中不能換']; if (S.gm.sw === S.day) return [0, '下個月再換']; if (!fr) return [0, '再熟一點才能換']; if (gvIll(n)) return [0, `${n.name}生病了`];
  if (hr < 8 || hr >= 19) return [0, '公會早上 8 點開']; if (gmAway('gmaster')) return [0, `${n.name}在事務所等你`]; if (S.agOut) return [0, '你回來再換']; if (S.byeV && S.byeV.id === n.id || GVP && GVP.L.some(e => e.id === n.id)) return [0, `${n.name}在忙`]; return gmList().length ? [1, `請${n.name}換一批`] : [0, '沒有能換的']; }
const gmHead = show => { const b = gmState(), a = gmAdState(); return show || b || a ? `<div class="gmhd"><div class="sec2 f16 qbzh">公會板</div><span class="gmsws">${a ? `<button class="pb gmsw" id="gmAd"><b>${esc(a[1])}</b></button>` : ''}${b ? `<button class="pb${b[0] ? ' au' : ''} gmsw" id="gmSw"${b[0] ? '' : ' disabled'}>${b[0] ? IC('任務', 2) : ''}<b>${esc(b[1])}</b></button>` : ''}</span></div>` : ''; };
const gmNew = o => GM_NEW.has(o.id) ? '<span class="qkw gmnw">新</span>' : '';
// 上面還有接好的、帶回來的案子：把公會板捲到看得到的地方
function gmSee(){ requestAnimationFrame(() => { const e = document.querySelector('#app .gmhd'); let b = e && e.parentElement; while (b && !(b.scrollHeight > b.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(b).overflowY))) b = b.parentElement; if (b) b.scrollTop += e.getBoundingClientRect().top - b.getBoundingClientRect().top - 6; }); }
function gmBind(B){ const b = B.querySelector('#gmSw'); if (b) b.onclick = gmAsk; const a = B.querySelector('#gmAd'); if (a) a.onclick = gmAdAsk; }

// ---------- 小卡：問一次 → 公會裡，他把舊的撕下來、釘上新的 ----------
let GM_ST = '';
function gmAsk(){ const s = gmState(); if (!s || !s[0]) { if (s) toast(s[1]); renderSheet(); return; } const L = gmList(), n = gmN(); GM_ST = L.map(o => o.id).join();
  openPop(`<div class="gmq"><span class="gvbf">${pimg(n)}</span><div class="gmsy">「這批不合適？我看看還有哪些。」</div><button class="gvq"${TIPA('問號', '換一批委託', '簡單的換簡單的，危險的換危險的。換來的報酬不一定比較高。接好的、跑業務帶回來的、魔王都不會換。一個月一次。')} aria-label="怎麼換">${IC('問號', 2)}</button></div>
    <div class="psec f16 mu"><b>會換掉這 ${L.length} 件</b></div><div class="gmls">${L.map(o => `<div>${qIcon(o)}<span>${esc((o.n || '').replace(/^[^：]*：/, ''))}</span></div>`).join('')}</div>
    <div class="gmbt"><button class="pb" id="gmNo"><b>先不要</b></button><button class="pb au" id="gmGo"><b>請他換</b></button></div>`, '換一批委託', '任務', true, true);
  $('gmNo').onclick = closeMission; $('gmGo').onclick = () => { const s = gmState(); if (!s || !s[0]) { closeMission(); if (s) toast(s[1]); renderSheet(); return; } if (gmList().map(o => o.id).join() !== GM_ST) { toast('公會板剛剛變了，再看一次'); gmAsk(); return; } const all = gmList().length, L = gmSwap(); if (!L.length) { closeMission(); renderSheet(); return; } gmShow(L.length, all - L.length); }; }
const GM_PAP = ['#fdf6e0', '#f6e6c0', '#fdf6e0', '#f8ecd0', '#f6e6c0'];
function gmPaper(g, x, y, i, nw){ haR(g, x - 1, y - 1, 11, 14, '#3f2631'); haR(g, x, y, 9, 12, nw ? '#ffffff' : GM_PAP[i % 5]); haR(g, x + 2, y + 3, 5, 1, '#8a6a4a'); haR(g, x + 2, y + 5, 4, 1, '#b89a78'); haR(g, x + 2, y + 7, 5, 1, '#b89a78'); haR(g, x + 5, y + 9, 2, 2, nw ? '#d8483a' : '#a8786a'); }
// t＝演了幾毫秒；k＝幾張（最多畫 5 張）；回傳演到哪一拍（給聲音用）
const GM_T = k => ({ a:1100, b:1100 + k * 430, c:1100 + k * 430 + 350, d:1100 + k * 430 + 350 + k * 560 });
function gmScene(g, t, k, now){ const T = GM_T(k), n = gmN(), w = Math.max(32, k * 11 + 5), bx = 7, sx = i => bx + Math.round((w - k * 11 + 3) / 2) + i * 11, by = 5, fy = 49; agRM(g, 'bg_office', 0, 54);
  haR(g, bx - 2, by - 2, w + 4, 25, '#3f2631'); haR(g, bx, by, w, 21, '#a8703c'); haR(g, bx, by, w, 2, '#c8905a'); haR(g, bx + 2, by + 3, w - 4, 16, '#c89a62');   /* 蓋在牆上原本那塊布告欄的位置 */
  const ti = t < T.a ? -1 : t < T.b ? Math.floor((t - T.a) / 430) : k, pi = t < T.c ? -1 : t < T.d ? Math.floor((t - T.c) / 560) : k, px = i => sx(i) + 4;
  for (let i = 0; i < k; i++) { const u = t - T.c - i * 560; if (u >= 330) { const s = u < 400 ? 1 : 0; gmPaper(g, sx(i), by + 4 + s, i, 1); haR(g, sx(i) + 3, by + 3 + s, 3, 3, '#3f2631'); haR(g, sx(i) + 4, by + 4 + s, 1, 1, '#ffd23f'); } else if (i > ti || i === ti && t - T.a - i * 430 < 170) { const sh = i === ti ? Math.floor(now / 50) % 2 : 0; gmPaper(g, sx(i) + sh, by + 4, i, 0); haR(g, sx(i) + 3, by + 3, 3, 3, '#3f2631'); haR(g, sx(i) + 4, by + 4, 1, 1, '#c8c4bc'); } }
  // 他走到哪一張下面
  const at = u => u < T.a ? -14 + (px(0) + 14) * Math.min(1, u / 1000) : u < T.b ? px(clamp(Math.floor((u - T.a) / 430), 0, k - 1)) : u < T.c ? px(k - 1) + (px(0) - px(k - 1)) * (u - T.b) / 350 : px(clamp(Math.floor((u - T.c) / 560), 0, k - 1));
  let x = 0; for (let j = 0; j < 8; j++) x += at(Math.max(0, t - j * 22)); x /= 8; const mv = t < T.d && Math.abs(at(t) - at(Math.max(0, t - 90))) > .5, left = t >= T.b && t < T.c && k > 1, d = t >= T.d;
  drawSprite(g, n, Math.round(x), fy, false, now, { moving:mv, left, noEmo:true, expr:d ? 'happy' : 'normal' });
  // 撕下來的往下飄，落到地上淡掉；要釘的從手上舉上去
  for (let i = 0; i < k; i++) { const u = t - T.a - i * 430 - 170; if (u > 0 && u < 1100) { const q = u / 1100; g.globalAlpha = clamp((1 - q) * 4, 0, 1); gmPaper(g, Math.round(sx(i) + Math.sin(u / 130 + i) * 4), Math.round(by + 4 + 34 * q * q + 4 * q), i, 0); g.globalAlpha = 1; } const v = t - T.c - i * 560; if (v > 60 && v < 330) { const q = (v - 60) / 270; gmPaper(g, sx(i), Math.round(by + 24 - 20 * q), i, 1); } }
  return [ti, pi, t >= T.c ? t - T.c - Math.max(0, Math.min(k - 1, pi)) * 560 >= 330 : false]; }
function gmShow(n, left){ const k = clamp(n, 1, 5), T = GM_T(k);
  openPop(`<div class="gmst"><canvas id="gmCv" width="400" height="216"></canvas><div class="gmsy" id="gmSy">「等我一下。」</div><small id="gmSk">點一下畫面，跳到最後</small><button class="pb au" id="gmOk" style="visibility:hidden"><b>看看新的</b></button></div>`, '換一批委託', '任務', true, true);
  const c = $('gmCv'), g = c.getContext('2d'), un = {}; let t = 0, at = 0, nail = 0, fin = 0; const once = (id, f) => { if (!un[id]) { un[id] = 1; f(); } };
  const end = () => { if (fin) return; fin = 1; t = Math.max(t, T.d + 1200); $('gmSy').textContent = left ? '「換好了。有的找不到別的，先留著。」' : '「換好了。這批你看看。」'; $('gmSk').style.visibility = 'hidden'; $('gmOk').style.visibility = ''; }, out = () => { closeMission(); if (sheetT === 'quest') { renderSheet(); gmSee(); } };
  c.onclick = end; $('gmOk').onclick = out; $('popX').onclick = out; $('mission').onclick = e => { if (e.target.id === 'mission') out(); };
  const loop = now => { if (!c.isConnected || $('gmCv') !== c || !$('mission').classList.contains('on')) return; t += Math.min(80, at ? now - at : 0); at = now; g.setTransform(4, 0, 0, 4, 0, 0); g.imageSmoothingEnabled = false; g.clearRect(0, 0, 100, 54);
    try { const [a, , ] = gmScene(g, t, k, now); if (!fin) { for (let i = 0; i <= Math.min(a, k - 1); i++) once('t' + i, () => SFX('ui_card', { v:.6 })); while (nail < k && t >= T.c + nail * 560 + 330) { nail++; SFX('nail', { v:.5 }); } if (t >= T.d + 250) end(); } } catch (e) { console.error(e); end(); return; }
    requestAnimationFrame(loop); }; requestAnimationFrame(loop); }

// ---------- 每隔一下看一次 ----------
let GM_BT = '';
setInterval(() => { try { if (!S || !H() || !S.npcs || offline) return; gmWk(); gmTeach();
  if (GM_NEW.size && sheetT !== 'quest' && !$('mission').classList.contains('on')) GM_NEW.clear();
  const b = sheetT === 'quest' && !QPZ && !$('mission').classList.contains('on') ? JSON.stringify([gmState(), gmAdState()]) : ''; if (b && GM_BT && b !== GM_BT) renderSheet(); GM_BT = b;   // 天黑、換月：按鈕上的字跟著換
} catch (e) { console.error(e); } }, 700);
