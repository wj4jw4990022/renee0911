// §F3-發-貴 §F3-發-地　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · visitor.js：貴族王室的精靈伯爵（白天坐馬車來找他）、地下勢力的灰鼠（晚上站在酒館旁邊）——你跑業務從他們那裡帶回來的案子由他們託付（方絢 12/26 選「找貴族的花費便宜 20%」「地下案子的惡名少漲 20%」；順序表 專案資料夾 村民交情_1226/事件順序表_精靈伯爵和灰鼠.md）
//   跟六區據點的人放在同一份 S.op（opost.js）：S.op.n 伯爵、S.op.u 灰鼠；等著說的話一樣在 S.opQ.n、S.opQ.u
//   人物上 nw＝換來的新人還沒見過面、jl＝這一代故事選了「拆穿灰鼠」，他被帶走了、k＝第幾個灰鼠
//   S.vs = { n:{ w, l }, u:{ w, l } 熟悉以後過了幾週, tn、tu 說明卡看過了, hi 灰鼠哪一週打過招呼 }
'use strict';
const VS_OFF = .2, VSK = { noble:'n', under:'u' };   // 兩位的好處都是兩成；哪個團體的案子是誰託付的
const VSP = {
  n:{ id:'nbearl', k:'noble', tag:'貴族', o:{ role:'nbearl', title:'貴族王室', name:'精靈伯爵', sex:'m', age:38, race:'elf', pw:0, seed:'stn-earl', _cloth:'#2f5a48', look:{ style:'long', hair:'#e8e4d8', skin:'#f6dcc4' } }, log:'認識了精靈伯爵，貴族王室的案子以後由他託付',
    call:'勇者，請留步。', hi:'我是伯爵。你的名字，我不會忘。……我記性很好。', ask:['這件事，我想了三十年。想好了，交給你。', '不急。對我來說，明天和明年差不多。', '別人我也問過。他們說話太大聲了。'], sp:{ banquet:'晚宴缺一位站得直的人。點心可以吃。' },
    thx:['辦得很好。這句話，我一百年才說一次。', '馬在等，我長話短說。……謝謝你。', '你比我想的早回來。茶都還是熱的。'], fr:'我們是朋友了。我會記得很久。',
    re:['謝謝您記得。我會把事情做好。', '記、記得就記得嘛。……謝謝。', '好！那我也記住您了！', '記性好啊……我早餐吃什麼都忘了。', '您、您好……馬車好大。', '您好！馬車好漂亮喔！'], d:['我記得每一匹馬的名字。'] },
  u:{ id:'ugrat', k:'under', tag:'地下', o:{ role:'ugrat', title:'情報販子', name:'灰鼠', sex:'m', age:53, pw:0, seed:'stu-rat141', _cloth:'#6d7080' }, log:'認識了灰鼠，地下的案子以後由他託付',
    nx:[['stu-rat-b', 34, { style:'short', hair:'#4a3a30', skin:'#e4b48c' }], ['stu-rat-c', 38, { style:'side', hair:'#2e2a34', skin:'#e8b88c' }]],   // 帽子傳下去，還是叫灰鼠
    call:'喂。這邊。', hi:'噓。叫我灰鼠。案子的事，找我。別的事，沒見過我。', ask:['案子在這裡。看完，收進你的口袋，不是我的。', '這件事很小聲。你也小聲一點。', '不要問是誰要的。我也沒問，所以活到現在。'], sp:{ graveWatch:'墓園要人看一晚。很安靜，客人都不說話。' },
    thx:['乾淨。沒人看到你，我也差點沒看到。', '錢到了，人也到了。謝了。', '做得好。這句話我沒說過。'], fr:'我們是朋友了。……小聲點。',
    re:['我知道了。公事公辦。', '誰、誰要認識你啊。……好啦。', '好！……噢，要小聲。好。', '喔……沒見過。好，省事。', '你、你從哪裡冒出來的……', '灰鼠你好！……啊，要小聲！'], d:['噓。', '牆壁有耳朵。我認識它。', '我沒在等人。我在等人走。', '你問我賣什麼？我賣「我不知道」。', '帽子別碰。裡面有別人的秘密。'], fd:'有人打聽你。我說不認識。……收了他五十。' } };
Object.assign(GV_OWN, { nbearl:{ lose:['人平安就好。事情可以等，我很會等。', '沒關係。我等過更久的。'], quit:['改變主意了。好，我記下了。……開玩笑的。', '嗯。那我再想三十年。'] },
  ugrat:{ lose:['人回來就好。消息我去壓。', '失手了？……你剛剛沒來過。'], quit:['不做了？行。這件事沒發生過。', '回頭也好。有些門，不進去比較好。'] } });

// ---------- 樣子：跟故事裡同一位 ----------
GM_DECO.nbearl = (g, y) => { const r = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(a, b, w, h); }; g.globalCompositeOperation = 'source-atop'; r(18, y + 10, 1, 5, '#d8b45a'); r(29, y + 10, 1, 5, '#d8b45a'); r(22, y + 10, 4, 2, '#f4eee0'); r(23, y + 12, 2, 2, '#f4eee0'); r(26, y + 11, 3, 3, '#dfe8f2'); r(27, y + 12, 1, 1, '#6aa84f'); g.globalCompositeOperation = 'source-over'; };
GM_DECO.ugrat = (g, y) => { const r = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(a, b, w, h); }, O = '#3f2631'; r(15, y - 2, 18, 7, O); r(17, y - 4, 13, 4, O); r(17, y, 14, 4, '#7d8092'); r(19, y - 2, 9, 3, '#7d8092'); r(19, y - 2, 9, 1, '#a4a8ba'); r(17, y + 3, 14, 1, '#565a6c'); r(29, y + 3, 7, 4, O); r(29, y + 3, 5, 2, '#565a6c'); r(19, y + 8, 10, 2, '#a8483a'); r(19, y + 8, 10, 1, '#d0685a'); };

// ---------- 誰在 ----------
const vsNew = (z, i) => { const P = VSP[z], q = i ? P.nx[(i - 1) % P.nx.length] : null; return { id:P.id, z, k:i || 0, ...P.o, ...(q ? { seed:q[0], age:q[1], look:q[2] } : {}) }; };
const VS_TMP = {}, vsSpr = z => opN(z) || (VS_TMP[z] = VS_TMP[z] || vsNew(z, 0));
const vsN = k => { const n = VSK[k] ? opN(VSK[k]) : null; return n && !n.nw && !n.jl ? n : null; };   // 這個團體現在由誰託付（還沒認識、被帶走了就沒有）
const vsFr = k => { const n = vsN(k); return !!n && n.aff >= 50; };
const vsBiz = o => !!o && !!o.biz && !o.story && !o.ug && !o.gvNo && !!vsN(o.bizK);   // 你跑業務帶回來的（含晚宴、墓園守夜這種不用打的）；故事的、自己上門住招待所的不算
const vsOwn = o => o && o.gv && vsBiz(o) ? VSP[VSK[o.bizK]] : null, vsRole = n => n.role === 'nbearl' || n.role === 'ugrat';
const vsCut = (k, c) => k === 'noble' && vsFr(k) ? Math.round(c * (1 - VS_OFF)) : c;   // 找貴族：談案子、應酬（biz.js bzCost）；車費、送禮照舊
const vsNote = (k, a) => k === 'noble' && a !== 'help' && vsFr(k) ? '<br>便宜 20%' : '';
const vsInf = o => o.bizK === 'under' && (o.gvF0 != null ? o.gvF0 : vsFr('under')) ? Math.round(o.inf * (1 - VS_OFF)) : o.inf;   // 地下案子做完的惡名：做完這件之前就是朋友才算（gvPaid 先記 gvF0）
// 灰鼠：這一代故事選了「拆穿」就不在了；他在事務所等著講故事、或故事那晚人在海岸，也不會站在酒館旁邊
const ratEnd = () => { const s = stvMe('under'); return !!s && s.end === 0; };
const ratAway = () => { const o = H().mission; return ratEnd() || stvUp('under') && stvWho('under') === '灰鼠' || !!(o && o.story && o.story.k === 'under' && o.story.ch === 3); };
const VR_X = () => VD.tavern + 64, VR_Y = 124, VR_ON = 20, VR_END = 23.5;   // 酒館和旅館中間；幾點到幾點站在那裡
const ratOut = () => { const hr = hourOf(), n = opN('u'); return hr >= VR_ON && hr < VR_END && !ratAway() && (!!n && !n.nw && !n.jl || !!(S.vs && S.vs.u)); };

// ---------- 認識 ----------
function vsAdd(z, i){ const n = mkNpc(vsNew(z, i), GM_A0); S.op[z] = n; return n; }
function vsMeet(z){ const n = opN(z) || vsAdd(z), h = H(), P = VSP[z]; n.nw = 0; [h.mission, h.offMis && h.offMis.o].forEach(o => { if (o && o.biz && o.bizK === P.k && !o.gv) o.gvNl = 1; });   // 已經出發的那件：出發前沒寫過會扣，打輸就不扣
  if (S.vs) delete S.vs[z]; gvQuiet(() => ev('good', P.tag, P.log)); return n; }
const vsStory = z => { if (z === 'u') { const s = stvMe('under'); return !!s && ((s.ch || 0) > 0 || !!s.op || !!s.bk || !!s.on || !!s.sn); } const s = S.story && S.story.noble; return !!s && ((s.ch || 0) > 0 || (s.ends || []).length > 0); };   // 故事裡已經見過了（伯爵要等第一章喝完茶，先來的是管家）
const vsTurn = () => S.opMw !== dk() && !(S.gm && (!S.gm.met && !gmBan() || S.gm.mw === dk())) && !(S.gd && (!S.gd.met || S.gd.mw === dk()));   // 一週只當面認識一位；老倫、金老闆先
const vsWant = z => { const n = opN(z); if (n && n.jl) return ''; if (!n || n.nw) return S.vs && S.vs[z] && !bzLock(VSP[z].k) && vsTurn() ? 'meet' : ''; return S.opQ && S.opQ[z] ? 'thx' : ''; };
function vsSweep(){ if (!S.op) return;   // S.op 還沒有：等 opost.js 先把舊進度補好
  const st = S.vs = S.vs || {}, r = opN('u'); if (VS && performance.now() - VS.at > 3000) vsStop();   // 說到一半把畫面拉走：收掉
  if (r && !r.jl && ratEnd()) { r.jl = 1; if (S.opQ) delete S.opQ.u; }
  ['n', 'u'].forEach(z => { const n = opN(z), P = VSP[z]; if (n && (!n.nw || n.jl) || z === 'u' && ratEnd()) { delete st[z]; return; } if (VS && VS.z === z) return;
    if (!n && vsStory(z)) { vsMeet(z); return; } if (bzLock(P.k)) return; let s = st[z]; if (!s) { if (famLv(bzS(P.k).v) < 2 || !gmOn()) return; s = st[z] = { w:0, l:dk() }; }
    if (s.l !== dk()) { s.l = dk(); s.w++; } if (s.w > GM_WAIT && vsTurn()) { vsMeet(z); S.opMw = dk(); } }); }   // 離線過的時間只算一週
function vsMonth(){ const n = opN('u'); if (!n || n.jl) return; n.age += LIFE_K / 12; if (n.age < 70) return; const s = stvMe('under'); if (s && (s.ch > 0 && s.ch < STV_N.under || s.op || s.bk) || VS && VS.z === 'u') return;   // 故事講到一半先不換人；伯爵是精靈，不會老
  if (S.opQ) delete S.opQ.u; const o = vsAdd('u', (n.k || 0) + 1); o.nw = 1; if (S.vs) delete S.vs.u; gvQuiet(() => ev('', '地下', '灰鼠年紀大了，帽子傳給另一個人。那個人也叫灰鼠')); }
{ const t0 = npcLifeTick; npcLifeTick = function(){ const r = t0.apply(this, arguments); try { vsMonth(); } catch (e) { console.error(e); } return r; }; }
{ const g0 = opGen; opGen = function(){ const n = opN('u'), s = S.story && S.story.under; if (n && (n.jl || s && s.end === 0)) { delete S.op.u; if (S.vs) delete S.vs.u; } VS = null; return g0.apply(this, arguments); }; }   // 換勇者：上一代被帶走的，這一代重新認識

// ---------- 見面、道謝 ----------
// in 馬車開進來 → come 走到他旁邊 → talk 說話 →（時鐘恢復）back 走回去 → out 馬車開走
let VS = null;           // { z, k:'meet'|'thx', P, n, ph, s:站勇者哪一邊, hx, x, y, tx, cx:馬車, c, at, wk, t, T1, e, m:讓開了幾位 }
const vsStay = () => !!VS && ['in', 'come', 'talk'].includes(VS.ph) && !offline && performance.now() - VS.at < 3000;
{ const s0 = gmStay; gmStay = () => s0() || vsStay(); }   // 勇者停下來、時鐘停住、別的演出先等：跟公會長見面同一套
const VC_D = 72;   // 馬車停在勇者右邊多遠：他和馬車要一起在畫面裡（下面鏡頭往右讓一點）
// 從酒館出來常常已經過了 10 點半（算睡覺時間），可是他還走在路上：灰鼠一樣叫得到他（跟 gmWalkHome 同一套，只少了「睡了」那條）
const vsLate = h => sleeping() && V.gk === 'home' && V.mv && !V.exiting && !V.pk && !V.st && !V.inside && Math.abs(V.y - V_WALK) <= 1 && heroMap(h) === 'vil' && turnNpc() && !WR && !OW && !hwOn(h) && !(h.bedDays > 0) && !vCarry() && !famGrief(h) && !llWhere(h) && !gmStay() && !TS && !tfOther(1) && !CH && !V.look && !llHold() && !meWith() && !wpUrgent(h) && !bigWait(h) && !llWet() && !(h.act === 'mission' && !llIdle(h));
function vsTry(now){ if (VS || GMT || offline || V.x == null || (V.t || 0) !== 0) return; const h = H(), hr = hourOf();
  for (const z of ['n', 'u']) { let d; if (z === 'n') { if (hr < 8 || hr >= 18 || stvUp('noble')) continue; d = VD.station - V.x; if (d < 60 || d > 150) continue; }
    else { if (!ratOut() || VR_A < .9 || youth(h)) continue; d = VR_X() - V.x; if (Math.abs(d) < 12 || Math.abs(d) > 120) continue; }
    const k = vsWant(z); if (!k) continue; if (LL || LL_OUT || !gmClear() || BUB.cur || BUB.q.length || EPC || EPQ.length || !(llFree(h) === 1 || gmWalkHome(h) || z === 'u' && vsLate(h))) return;
    const P = VSP[z], s = d > 0 ? 1 : -1, n = vsSpr(z); if (z === 'u') (S.vs = S.vs || {}).hi = dk();   // 剛說過話，這週不再打招呼
    VS = { z, k, P, n, s, hx:V.x, tx:V.x + s * 20, c:0, tt:0, m:0, at:now, wk:dk(), a:z === 'n' ? 0 : 1, ph:z === 'n' ? 'in' : 'come', x:z === 'n' ? V.x + 48 : VR_X(), y:z === 'n' ? V_WALK : VR_Y, cx:VD.gate + 34 };
    V.mv = false; V.left = s < 0; save(); return; } }
function vsLeave(){ const G = VS; if (G.e && G.t && S.opQ && S.opQ[G.z] === G.e) { opDrop(G.z); save(); } G.ph = G.ph === 'in' ? 'out' : 'back'; popMark(); }
function vsStop(){ if (!VS) return; if (['in', 'come', 'talk'].includes(VS.ph)) vsLeave(); VS = null; }
function vsDraw(now){ ratDraw(now); vsTry(now); const G = VS; if (!G) return; const h = H(), hold = !!S.q || S.paused || !!sheetT || document.hidden || !!document.querySelector('#mission.on'), on = ['in', 'come', 'talk'].includes(G.ph);
  if (offline || G.wk !== dk() && on || now - G.at > 3000) { vsStop(); return; }
  if (on && (heroMap(h) !== 'vil' || V.inside || V.x == null || V.st || S.agOut || Math.abs(V.x - G.hx) > 6 || G.tt > 24000)) vsLeave();
  const dt = hold && on ? 0 : Math.min(100, now - G.at); G.at = now; G.tt += dt; if (on) V.left = G.s < 0;
  const carM = G.ph === 'in' || G.ph === 'out', car = G.z === 'n'; let mv = false, wl = G.s > 0;
  if (on) vilPos.forEach(p => { if (p.gw === G || p.cl || p.in || (p.t || 0) !== 0) return; if (Math.abs(p.x - G.tx) <= 26) { p.gw = G; p.tx = G.tx + G.s * (34 + G.m++ * 18); p.w = 4; } else if (car && Math.abs(p.x - G.hx - VC_D) < 40) { p.gw = G; p.tx = G.hx + VC_D + 48 + G.m++ * 18; p.w = 16; /* 等到馬車開走：太早走回來會被馬車擋住 */ } });   // 站在他們中間、停車的地方的人讓開
  if (G.ph === 'in') { const L = G.cx - G.hx - VC_D; G.cx -= Math.min(L, dt * clamp(L * .002 + .012, .012, .085)); if (L < .5) G.ph = 'come'; }
  else if (G.ph === 'come') { G.a = Math.min(1, G.a + dt / 350); const d = G.tx - G.x; mv = Math.abs(d) > 1 || G.y < V_WALK; G.x += clamp(d, -dt * .06, dt * .06); G.y = Math.min(V_WALK, G.y + dt * .03); if (mv) wl = d < 0; else { G.ph = 'talk'; G.c = 0; } }
  else if (G.ph === 'talk') { if (!hold) vsTalk(G, h, dt); }
  else if (G.ph === 'back') { const to = car ? G.hx + 48 : VR_X(), d = to - G.x, ty = car ? V_WALK : VR_Y; mv = Math.abs(d) > 1; G.x += clamp(d, -dt * .05, dt * .05); if (!mv || Math.abs(d) < 24) G.y += clamp(ty - G.y, -dt * .02, dt * .02); wl = d < 0;
    if (!mv) { if (car) { G.a -= dt / 350; if (G.a <= 0) { G.ph = 'out'; G.c = 0; } } else { VS = null; VR_A = 1; } } }
  else { G.c += dt; if (G.c > 300) G.cx += dt * Math.min(.09, (G.c - 300) * .0001 + .015); if (G.cx > VD.gate + 40) { VS = null; return; } }
  if (car) { ctx.save(); ctx.globalAlpha = clamp((VD.gate + 38 - G.cx) / 22, 0, 1); drawRideSpr(ctx, 'coach_' + (carM ? Math.floor(now / 170) % 4 : 0), Math.round(G.cx), V_WALK + 1, G.ph !== 'out'); ctx.restore(); if (G.ph === 'in' && !hold) pxSay(Math.min(G.cx, G.hx + 74), V_WALK - 40, G.P.call); if (carM) return; }
  ctx.save(); ctx.globalAlpha = clamp(G.a, 0, 1); flSh(G.x, G.y, 7, .2); drawSprite(ctx, G.n, G.x, G.y, false, now, Object.assign({ moving:mv, left:wl, noEmo:true }, G.ph === 'talk' && G.e ? gvArm(G.e, G.c, G.T1) : null)); ctx.restore(); f9UmbIf(G.n, G.x, G.y, now, mv, wl);
  if (hold) return; if (G.ph === 'come' && !car && Math.abs(G.tx - G.x) > 14) pxSay(G.x, G.y - 40, G.P.call); if (G.ph === 'talk') vsSay(G, h, now); }
function vsTalk(G, h, dt){ if (!G.t) { if (G.k === 'meet') { G.n = vsMeet(G.z); S.opMw = dk(); save(); /* 開口了才算認識：馬車開到一半被打斷，下次再來 */ G.t = G.P.hi; G.T1 = 1000 + G.t.length * 95; npcMsg({ n:G.n.name, id:G.n.id, s:G.n.sex, a:G.n.age }, G.t); } else { const e = S.opQ && S.opQ[G.z]; if (!e) { vsLeave(); return; } G.e = e; G.t = e.t; G.T1 = gvT0(e) + gvLen(e); } return; } G.c += dt; }
function vsSay(G, h, now){ if (!G.t) return; const c = G.c, T1 = G.T1, e = G.e, x = G.x, y = V_WALK - (gvT0(e) ? 50 : 40); if (e) { gvHand(e, c, V.x, V_WALK, x, G.y, T1); if (c < gvT0(e)) return; } if (c < T1) { pxSay(x, y, G.t); return; }
  if (!e) { if (!G.r) { G.r = 1; say(gmRe(h, G.P.re)); } if (c > T1 + 3000) vsLeave(); return; }
  const T2 = T1 + (e.v && !e.hide ? GV_POP : 0), T3 = T2 + (e.fr && !e.hide ? 2400 : 0);
  if (c < T2) { if (!G.s1) { G.s1 = 1; SFX(e.v > 0 ? 'ui_pick' : 'ui_no', { v:.5 }); } f3Top(() => llPlate(G.n.name, e.v, x, V_WALK - 34, c - T1, GV_POP)); }
  else if (c < T3) { pxSay(x, y, G.P.fr); if (!G.s2) { G.s2 = 1; toast(`和${G.n.name}變成朋友了${gvPk(G.n)}`); gvFr(e); } } else vsLeave(); }

{ const c0 = camTarget; camTarget = function(h, view, hm){ const r = c0.apply(this, arguments); if (VS && VS.z === 'n' && VS.ph !== 'out' && hm === 'vil' && !V.look && V.pan == null && performance.now() - VS.at < 1000) r[0] += 34; return r; }; }   // 馬車在的時候鏡頭往右讓一點，他和馬車都看得到

// ---------- 灰鼠平常站在酒館和旅館中間 ----------
let VR_A = 0, VR_AT = 0, VR_BY = null;   // 現在多清楚；上一格的時間；路過打招呼的那句
function ratDraw(now){ const dt = Math.min(100, now - VR_AT), fresh = now - VR_AT > 1500; VR_AT = now; if (VS && VS.z === 'u') return; const on = ratOut(); VR_A = fresh ? on ? 1 : 0 : clamp(VR_A + (on ? dt : -dt) / 700, 0, 1); if (VR_A <= 0) { VR_BY = null; return; }
  const n = vsSpr('u'), known = !!vsN('under'), h = H(), mv = VR_A < 1, x = VR_X() + (1 - VR_A) * 12, y = VR_Y, here = heroMap(h) === 'vil' && V.x != null && !V.inside && (V.t || 0) === 0, dx = here ? V.x - x : 999;
  if (!mv) vilPos.forEach(p => { if (!p.cl && !p.in && (p.t || 0) === 0 && Math.abs(p.x - x) < 14 && Math.abs(p.tx - x) < 14) { p.tx = x + (p.x < x ? -24 : 24); p.w = 2; } });   // 別人不站在他身上
  ctx.save(); ctx.globalAlpha *= VR_A; flSh(x, y, 7, .2); drawSprite(ctx, n, x, y, false, now, { moving:mv, left:mv ? on : Math.abs(dx) < 80 ? dx < 0 : Math.floor(now / 5200) % 2 === 0 /* 沒人的時候左右看 */, noEmo:true }); ctx.restore(); f9UmbIf(n, x, y, now, mv, false);
  if (known) vilHits.push({ r:[x - 9, y - 26, 18, 28], k:'npc', id:n.id });
  if (known && here && !mv && !youth(h) && Math.abs(dx) < 36 && !(S.vs && S.vs.hi === dk()) && !vsWant('u') && !gmStay() && !LL && !opSoft() && !sleeping()) { (S.vs = S.vs || {}).hi = dk(); VR_BY = { at:now, t:n.aff >= 50 && chance(.5) ? VSP.u.fd : pick(VSP.u.d) }; }   // 一週打一次招呼，不用停
  if (VR_BY) { if (now - VR_BY.at < 3400 && !gmStay()) pxSay(x, y - 38, VR_BY.t); else VR_BY = null; } }
{ const t0 = ntTap; ntTap = function(n){ if (!vsRole(n)) return t0.apply(this, arguments); const P = VSP[n.z], L = n.aff >= 50 && P.fd ? P.d.concat(P.fd) : P.d, c = L.length > 1 ? L.filter(t => t !== n.lt) : L; return n.lt = pick(c); }; }
{ const d0 = gmDraw; gmDraw = function(now){ d0(now); if (!S || !H() || !S.op) return; try { vsDraw(now); } catch (e) { VS = null; if (!scnErr++) console.error(e); } }; }   // 畫壞了也要放開他

// ---------- 變朋友以後：說明一次 ----------
const VS_T = { n:['找貴族便宜 20%', '精靈伯爵替你打過招呼了。去找貴族王室聊聊、請吃飯，都便宜 20%。'], u:['惡名少漲 20%', '灰鼠幫你壓消息。地下的案子做完，惡名少漲 20%。'] };
function vsTeach(){ if (!paceTut() || !S.op) return; const z = ['n', 'u'].find(k => !(S.vs && S.vs['t' + k]) && vsFr(VSP[k].k) && !(S.opQ && S.opQ[k])); if (!z || VS || OPT || !gmClear() || popHold() || uiBusy() || CBS || ROADV || OFFP || performance.now() < 6000) return;
  (S.vs = S.vs || {})['t' + z] = 1; save(); flipCard(`<i class="gmfc">${pimg(opN(z), 'happy')}</i>`, VS_T[z][0], [VS_T[z][1]]); }
setInterval(() => { try { if (!S || !H() || !S.npcs || offline) return; vsSweep(); vsTeach(); } catch (e) { console.error(e); } }, 900);
