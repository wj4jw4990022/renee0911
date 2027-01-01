// §中-根 §F3-守 §中-3　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · grass5.js：草原中段每月小期待（方絢 12/22「可以」「其他可以」；規劃 專案資料夾 草原中段每月小期待/）
//   守門的傳聞、出發前夜和「草原守門第一次挑戰一律排好、下週才去」只有草原守門還沒打倒時才有；
//   把武器打亮、比腕力、想吃那道菜照月份來，打倒守門以後也照演。都只有第一代；存檔記在 S.g5（只記遊戲裡的週數，不記畫面時間）
'use strict';
// S.g5＝{ m:這個月已經演過一樣（存月份）、ru:傳聞演過的週（-1＝取消）、sh:遠處的影子演過、vm:村民上次提的月份、tried:草原守門打過一次、eve:前夜演過的週（-1＝沒演成、早上補一句）、ans:你昨晚說的、go:出發的週、res:打完的結果、slow:說過今天先緩一緩、up／upg:把武器打亮、arm／armR／armD:比腕力（問過的週、自己去的結果、已經比完）、dish:想吃那道菜 }
function g5(){ return S.g5 || (S.g5 = {}); }
const g5On = () => !!S && !offline && (S.gen || 1) === 1 && !gateWon(0) && !!H() && !['dead', 'retired', 'left', 'dying'].includes(H().act);
const g5First = () => !!S && (S.gen || 1) === 1 && !gateWon(0) && !g5().tried;   // 草原守門還沒真的打過
const g5Kid = () => !(typeof tNew === 'function' && tNew());   // 新手前兩個月什麼都不演

// ================= 草原守門第一次挑戰：排好、下週才去 =================　§F3-守
// 排進去的那一週不出發（sim.js qCan 看這個）；你不在時留在排程裡等你回來
const g5Wait = it => it.kind === 'gate' && it.z === 0 && g5First() && (offline || it.wk0 === dk());
{ const q0 = gateQAdd; gateQAdd = function(z, by, now = true){ const first = z === 0 && g5First(), r = q0(z, by, first ? false : now); if (r && first) { const it = gateQ(0); if (it) it.wk0 = dk(); } return r; }; }
const g5Full = () => S.queue.length >= Q_MAX;
const G5_NEXT = () => pickS([`我想去打${GATE_N[0]}。下週就去！`, `老闆，${GATE_N[0]}我排進行程了，下週去`]);
// 他打怪打到一半想自己去：改成排進排程、下週去
{ const t0 = gateThink; gateThink = function(h){ if (offline || h.earlyD === dk() || h.zone !== 0 || !gateOn(0) || !g5First()) return t0.apply(this, arguments);
  if (h.act !== 'hunt' || h.gateGo === 0 || h.target || gateHold(0) || gateQ(0)) return;
  if (power(h) / gateD(0) < gateNeed(h)) return t0.apply(this, arguments);   // 打不過：照舊繞開、說一聲
  if (S.gateCh === 0) S.gateCh = null;
  if (h.hp < .7 || (h.sta != null && h.sta < 40) || g5Full()) return;
  if (gateQAdd(0, 'hero', false)) { ev('good', '守門', `${h.name}想去打草原的守門，排到下週第一個`); say(G5_NEXT()); renderAll(); } }; }
// 他來問你、你說好（gateBub 說好也走這裡）
{ const a0 = QH.gateAsk; QH.gateAsk = function(i, d){ if (i !== 0 || !d || d.z !== 0 || !gateOn(0) || !g5First()) return a0.apply(this, arguments);
  const h = H(); if (gateQ(0)) return; adj('mood', 4);
  if (g5Full()) { say('好！可是排程滿了，空出一格我就排進去'); return; }
  if (gateQAdd(0, 'hero', false)) say(pickS(['好！我排進行程了，下週就去', '等我的好消息。下週出發！'])); }; }
// 真的開打過一次（贏、輸都算）：之後再挑戰照原本的規則
const g5Done = w => { const G = g5(); if (G.tried) return; G.tried = 1; if (G.ans >= 0 && dk() - G.eve <= 4) G.res = { w, wk:dk() }; };
{ const w0 = gateWin; gateWin = function(h, T){ const z = T.z; if (z === 0 && (S.gen || 1) === 1) g5Done(1); return w0.apply(this, arguments); }; }
{ const l0 = gateLost; gateLost = function(h, T){ if (T.z === 0 && gateOn(0) && (S.gen || 1) === 1) g5Done(0); return l0.apply(this, arguments); }; }
// 出發那天早上說的話（sim.js runQueue0 叫）：先記著，7 點他走到村口才說
let G5GS = null;   // 只在這個頁面
function g5GoSay(z){ if (z !== 0 || !g5First()) return false; const G = g5(); G.go = dk(); let t = ''; if (G.eve === dk() - 1 && G.eve >= 0) t = '我出發了！'; else if (G.eve == null) { G.eve = -1; t = '昨晚睡不著……老闆，我出發了。'; } if (!t) return false; G5GS = { t, wk:dk() }; return true; }
function g5GoTick(h){ if (!G5GS) return; if (G5GS.wk !== dk() || h.act !== 'hunt') { G5GS = null; return; } if (S.q || heroMapRaw(h) === 'vil' || V.exiting && Math.abs(V.x - VD.gate) > 60) return; const t = G5GS.t; G5GS = null; say(t); }

// ================= 演出：借人生大事那套（鏡頭、停時鐘、演完站回去） =================
let G5T = null;
LFED.g5 = { x:it => it.T.x, get t(){ return G5T ? G5T.t || 0 : 0; }, get crowd(){ return G5T ? G5T.crowd || 0 : 0; },
  dur:L => L.it.T.dur, leg:L => L.it.T.leg, ids:it => it.T.ids || [],
  start:L => { const T = L.it.T; if (T.endX != null) L.endX = T.endX; if (T.start) T.start(L); },
  draw(L, el, now, h){ const T = L.it.T; T.L = L; if (T.step) el = T.step(el, L); T.draw(T, el, now, h); } };
{ const e0 = lfeEnd; lfeEnd = function(){ const L = LFE, T = L && L.k === 'g5' ? L.it.T : null, r = e0.apply(this, arguments); if (T && T.end) try { T.end(); } catch (e) { console.error(e); } return r; }; }
function g5Play(T){ if (V.inside) V.inside = null; T.y = V_WALK + VOFF[T.t || 0]; G5T = T; try { lfeStart({ k:'g5', T }, 0); } finally { G5T = null; } const L = LFE; if (!L) return;
  if (T.mute) L.lines = L.lines.filter(t => !T.mute.test(t));   // 演出接著講的那句，演完不再冒一次
  if (S.npcs) S.npcs.forEach(n => { const p = vilPos.get(n.id); if (p && Math.abs(p.x - T.x) < 75 && Math.abs(p.y - T.y) < 14 && !L.ids.includes(n.id)) L.ids.push(n.id); }); }   // 站在演出位置的路人先讓開，演完回原位
const g5Mine = () => !!LFE && LFE.k === 'g5';
const g5VilOk = (h, inOk) => !(typeof CPA !== 'undefined' && CPA) /* 他正在點頭、伸懶腰跟你說話：說完再走（stay.js） */ && !famGrief(h) /* 家裡來信出事那段時間不演（§I2-5b） */ && dlyVilOk(h, inOk) && !S.bq && !lfeDue() && !bigAny() && !S.dlyP && !document.querySelector('#mission.on, #evp.on, #end.on, #dying.on, #thea') && !uiOpen();
const G5_GI = {};   // 稻草人大王的黑影（從守門那張圖變來的）
function g5Giant(c, eye){ const k = c + (eye ? 1 : 0); if (G5_GI[k]) return G5_GI[k]; const m = monCanvas(gateType(0), 'idle', 0); if (!m || !m.width) return null;
  const a = document.createElement('canvas'); a.width = m.width; a.height = m.height; const g = a.getContext('2d'); g.drawImage(m, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = c; g.fillRect(0, 0, a.width, a.height); g.globalCompositeOperation = 'source-over';
  if (eye) { const x = a.width >> 1; g.fillStyle = '#ffd75e'; g.fillRect(x - 2, a.height - 12, 2, 1); g.fillRect(x - 1, a.height - 11, 1, 1); g.fillRect(x + 2, a.height - 12, 2, 1); g.fillRect(x + 2, a.height - 11, 1, 1); }   /* §C1-6 跟南瓜頭的眼睛同一個位置 */ return (G5_GI[k] = a); }
// 說的話：跟平常頭上的泡泡同一種（白底粗框），等夜色和前景都畫好才畫，不會變灰、不會被擋住
const G5_BUB = [];
const g5H = t => byeNm(heroSay(t));   // 他說的話照個性換（§I7-8 lines_more.js）；村民、老葛、你說的不經過這裡
const g5Say = (x, y, t) => { if (t) G5_BUB.push([t, x, y]); };
{ const f0 = drawFx; drawFx = function(){ f0.apply(this, arguments); const L = G5_BUB.splice(0); if (g5Mine()) NPC_BUB = null;   // 演的時候路過的村民先不搭話
  L.forEach(([t, x, y]) => drawBubble(t, 180 + (x - cam.x) * cam.z, SH / 2 + (y + 10 - cam.y) * cam.z)); }; }
// 左上你那格：你真的在他旁邊時，跟著你、寫你在做什麼（T.me＝你現在的位置，T.hp＝他的）
const g5With = () => { const T = g5Mine() ? LFE.it.T : null; return T && T.me ? T : null; };
{ const t0 = meText; meText = function(now){ const T = g5With(); return T && !(S.q && !qWho(S.q).hero) ? T.meT() : t0(now); };
  const w0 = agcWhere; agcWhere = function(){ const T = g5With(); return T ? { w:'vil', x:T.me.x, y:T.me.y, a:1, mv:T.me.mv, left:T.me.left, crouch:T.me.crouch } : w0(); };
  const m0 = agcMe; agcMe = function(g, P, now){ const T = g5With(); if (!T) return m0(g, P, now); if (T.hp) drawSprite(g, H(), Math.round(T.hp.x), Math.round(T.hp.y), false, now, Object.assign({ noEmo:true }, T.hp)); drawSprite(g, bossP(), Math.round(P.x), Math.round(P.y), false, now, { moving:P.mv, left:P.left, crouch:P.crouch, noEmo:true });
    if (T.night) { g.fillStyle = 'rgba(18,22,60,.38)'; g.fillRect(P.x - 120, P.y - 100, 240, 140); } }; }
// 白底粗框的想像泡泡（外框兩格），尖角朝下
function g5Thought(x, y, im, k){ if (!im) return; const w = im.width + 8, hh = im.height + 6, X = Math.round(x - w / 2), Y = Math.round(y - hh - 4), o = '#3f2631';
  dlyFade(k, () => { ctx.fillStyle = o; ctx.fillRect(X - 1, Y - 2, w + 2, hh + 4); ctx.fillRect(X - 2, Y - 1, w + 4, hh + 2); ctx.fillRect(Math.round(x) - 3, Y + hh + 2, 6, 3); ctx.fillStyle = '#fff'; ctx.fillRect(X, Y, w, hh); ctx.fillRect(Math.round(x) - 1, Y + hh, 2, 3); ctx.imageSmoothingEnabled = false; ctx.drawImage(im, X + 4, Y + 3); }); }

// ---------- 守門的傳聞：再打 30 隻守門就出來時；最晚第 8 個月第 2 週 ----------　§中-4
const G5_LEFT = 30;   // v23.09 打倒 1 隻只算 1 隻，60 → 30（一樣大約早一個月）。更早 26 → 60（第二階段重跑 12/22：接討伐一次就加十幾隻，三局不是沒演就是只早一週）：他一個月大約打 45 隻，60 隻大約早一個月
let G5U = null;   // 他剛說完「老葛說，可以幫我把武器打亮！」，過一下才跳卡（只在這個頁面）
function g5RumorDue(){ const G = g5(); if (G.ru != null || G5U || !g5On() || !g5Kid() || S.day < 2) return false; if ((S.gateUp || {})[0]) { G.ru = -1; G.sh = 1; return false; }   // 守門已經出來了：整段取消
  const L = cellLeft(0, 3), hurry = L <= G5_LEFT / 2; if (!(L <= G5_LEFT || S.day >= 7) || wkOf() === 0) return false;
  if (!hurry && G.m === S.day) return false; return true; }   // 這個月演過一樣：往後挪；快來不及了就照演。這週跳過新功能卡的，當天傍晚照演（12/22 第二階段重跑：每週都有卡，會一直被擋掉）
const g5First1 = () => !!G5U || g5RumorDue();   // 守門的傳聞優先；「老葛說可以打亮」講完、卡還沒跳時也先不演別的
function g5Rumor(h){ const me = lfeMe();
  g5Play({ leg:'在廣場聽村民說話', x:VD.stage + 6, t:VT.stage || 0, dur:9200, crowd:3, endX:VD.stage + 34, meT:() => `陪${H().name}在廣場聽村民說話`,
    start(){ const G = g5(); G.ru = dk(); G.m = S.day; },
    end(){ if (!offline) { ev('', '村子', `${h.name}在廣場聽村民說，草原最裡面有個大傢伙`); save(); } },
    draw(T, p, now, h){ const X = T.x, Y = T.y, W = i => lfeWho(T.L, i), k = dlyK(p, 0, 2600), hx0 = X + 30 + 70 * (1 - k), mv = p < 2600;
      [-46, -33, -21].forEach((d, i) => dlySp(W(i), X + d, Y, now, { left:i === 2 || (i === 1 && p > 2000), moving:false, expr:p > 5200 ? 'nervous' : undefined }));
      T.hp = { x:hx0, y:Y, moving:mv, left:true }; if (me) { T.me = { x:hx0 + 15, y:Y, mv, left:true }; dlySp(me, hx0 + 15, Y, now, { moving:mv, left:true }); }
      dlySp(h, hx0, Y, now, { moving:mv, left:true, expr:p > 6400 ? 'nervous' : undefined });
      if (dlyIn(p, 700, 2900)) g5Say(X - 40, Y - 32, '草原最裡面，有個大傢伙……');
      else if (dlyIn(p, 2900, 4800)) g5Say(X - 21, Y - 32, '稻草做的，會自己走路？');
      else if (dlyIn(p, 4800, 7000)) g5Thought(X - 24, Y - 26, g5Giant('#2b2436', 1), Math.min(dlyK(p, 4800, 5200), 1 - dlyK(p, 6700, 7000)));
      if (dlyIn(p, 5400, 7000)) emoAt('驚訝', hx0, Y - 24, now); if (p >= 7000) g5Say(hx0, Y - 32, g5H(me ? '老闆，你聽到了嗎？' : '草原最裡面……？')); } }); }

// ---------- 下一次在草原打怪：遠處一個大影子慢慢走過去，他停下來看 ----------
function g5Shadow(h){ const G = g5(); if (G.sh || !(G.ru >= 0) || !g5On()) return; if ((S.gateUp || {})[0]) { G.sh = 1; return; }   // 守門先出來了：取消
  if (G.ru >= dk() || h.act !== 'hunt' || h.zone !== 0 || hourOf() > 18 || !dlyWildOk(h, false, true) || h.target && h.fighting) return;
  tfScene({ k:'g5_sh', ids:[], mk:T => { T.dur = 5200; T.dir = h.x > GX + 60 ? -1 : 1; T.cues = [[4200, () => { g5().sh = 1; if (!offline) save(); }]]; },
    draw:(p, now) => { const im = g5Giant('#6b4a3c', 1); if (!im) return; const T = TS, k = p / T.dur, W2 = im.width * 2, H2 = im.height * 2, x = T.x + T.dir * (95 - 80 * k), y = T.y - 9 + (Math.floor(p / 380) % 2), a = Math.min(dlyK(p, 0, 700), 1 - dlyK(p, T.dur - 800, T.dur)) * .62;
      ctx.save(); ctx.globalAlpha *= a; ctx.imageSmoothingEnabled = false; ctx.drawImage(im, Math.round(x - W2 / 2), Math.round(y - H2), W2, H2); ctx.restore(); },
    pose:(p, now) => ({ opt:{ noEmo:true, moving:false, left:TS.dir < 0, expr:'nervous' }, prop:(x, y) => { if (p > 700 && p < 2600) emoAt('驚訝', x, y - 24, now); else if (p >= 2600) g5Say(x, y - 32, g5H('剛剛那個……是什麼？')); } }) }); }

// ---------- 慢的玩家：聽過傳聞、守門還沒打倒，村民每個月提一句（頭上泡泡，不用回答） ----------
let G5V = null;   // 只在這個頁面
const G5_VL = up => up ? ['那個大傢伙還在。你最近變強了吧？', '大傢伙還在草原裡晃呢。', '聽說那個大傢伙又長高了。'] : ['草原那個大傢伙，聽說越走越近了。', '晚上聽得到稻草沙沙的聲音……', '那個大傢伙，你碰到了嗎？'];
function g5Vil(h, now){ const G = g5(); if (G5V) { const p = vilPos.get(G5V.id), n = npc(G5V.id); if (now - G5V.t > 4200 || !p || !n || !n.alive || heroMap(h) !== 'vil') { G5V = null; return; } if (!LFE && !S.q && !llOn()) g5Say(p.x, p.y - 32, G5V.s); return; }
  if (!(G.ru >= 0) || S.day <= dkMo(G.ru) || G.vm === S.day || !g5On() || wkOf() < 1 || hourOf() < 15 || hourOf() > 21 || gateQ(0) || LFE || S.q || S.bq || h.leg || heroMap(h) !== 'vil' || V.inside || V.x == null || lfeBusy() || (typeof BUB !== 'undefined' && BUB.cur)) return;
  const y = V_WALK + VOFF[V.t || 0], n = S.npcs.find(n => { if (!n.alive || n.gone || n.dark || (n.sick || 0) > dk()) return false; const p = vilPos.get(n.id); return p && Math.abs(p.x - V.x) < 60 && Math.abs(p.x - V.x) > 12 && Math.abs(p.y - y) < 14 && (p.a == null || p.a > .8); }); if (!n) return;
  const L = G5_VL((S.gateUp || {})[0]); G.vm = S.day; G5V = { id:n.id, t:now, s:L[S.day % L.length] }; }
{ const v0 = drawVilGuests; drawVilGuests = function(now){ v0(now); try { if (S && H() && !offline) g5Vil(H(), now); } catch (e) { if (!scnErr++) console.error(e); } }; }

// ---------- 出發前夜：去打草原守門的前一晚，他睡不著來找你坐一下；整局一次 ----------　§中-5
const G5_EVE = ['你練了這麼久，一定行。', '打不贏就跑，我等你回來。', '回來我請你吃飯。'];
const G5_RES = [['你說得對，我真的行！', '還沒做到……下次一定。'], ['我沒有跑，我打贏了！', '我有聽你的，先跑回來了。'], ['老闆，你說要請我吃飯的！', '那頓飯……先欠著吧。']];
// 明天真的會去：守門排在下週第一個、手上沒有做不完的委託、血和體力睡一晚夠
function g5EveDue(h){ const G = g5(); if (!g5On() || G.eve != null || !g5First() || !g5Kid() || h.offMis /* 有一件先放著的，下週先接回那件，還不去打守門 */) return false; const it = gateQ(0); if (!it) return false; qSort();
  if (S.queue.some(x => x.kind === 'rest' && x.wk != null && x.wk <= dk() + 1)) return false;   // 你指定下週休息：下週先休，前夜等到真的要去的前一晚
  if (S.queue.find(x => !(x.kind === 'rest' && x.wk != null)) !== it) return false;
  if (h.act === 'mission' && !(h.mission && h.mission.lv && h.mission.lv.done)) return false; if (h.bedDays > 0 || h.goneDays > 0 || h.privDays > 0 || h.visit > 0 || h.trainDays > 0 || h.strikeDays > 0 || h.slackDays > 0 || h.campOut) return false;
  return h.hp >= .6 && (h.sta == null || h.sta >= 30); }
// 前夜那天，心願這類大事先等一天（drama.js bigNext；12/22 第二階段重跑：同一晚 20:50 談心願、22:00 又演前夜）
const g5EveDay = h => { try { return !offline && !!h && (g5().eve === dk() || (hourOf() >= 15 && g5EveDue(h))); } catch (e) { return false; } };
function g5Eve(h){ const ox = VD.office, H1 = ox + 14, B1 = ox + 38;
  g5Play({ leg:'睡不著，在事務所門口坐著', mute:/下週/, x:ox + 26, t:VT.office || 0, dur:13800, endX:H1, night:1, meT:() => `陪${H().name}在門口坐一下`,
    start(){ const G = g5(); G.eve = dk(); G.ans = -1; },
    end(){ if (offline) return; const h = H(); if (h && heroMapRaw(h) === 'vil' && !['bed', 'gone'].includes(h.act)) { V.inside = 'home'; V.x = VD.home; V.t = VT.home || 0; } save(); },   // 他走回家睡
    step(el, L){ const T = L.it.T; if (el >= 7000 && !T.ok) { L.c = 7000; if (!T.asked) { T.asked = 1; g5Ask(T); } else if (!S.q && !(S.qq || []).some(q => q.key === 'g5eve')) T.ok = 1; else { const n = performance.now(); T.wt = (T.wt || 0) + (uiOpen() || S.paused ? 0 : Math.min(100, n - (T.wl || n))); T.wl = n; if (T.wt > G5_EVW) g5EveNo(); } return 7000; } return el; },
    draw(T, p, now, h){ const X = T.x, Y = T.y, walk = 1600, bk = dlyK(p, 10800, 13400), sit = p >= 1700 && p < 10600;
      ctx.save(); ctx.fillStyle = 'rgba(18,22,60,.16)'; ctx.fillRect(X - 400, Y - 300, 800, 420);
      const L = Math.min(dlyK(p, 1600, 2600), 1 - dlyK(p, 12600, 13600)), f = .92 + .08 * Math.sin(now / 240);   // 提燈的光
      if (L > 0) { const lx = ox + 26, g = ctx.createRadialGradient(lx, Y - 7, 2, lx, Y - 7, 34); g.addColorStop(0, `rgba(255,205,110,${.6 * L * f})`); g.addColorStop(1, 'rgba(255,190,90,0)'); ctx.fillStyle = g; ctx.fillRect(lx - 36, Y - 44, 72, 50); } ctx.restore();
      // 你從事務所門口提著燈走出來，坐到他旁邊
      const mk = dlyK(p, 1800, 3000), mb = dlyK(p, 11600, 12900), mx = ox + (B1 - ox) * mk * (1 - mb), mo = { moving:(p > 1800 && p < 3000) || (mb > 0 && mb < 1), left:mb > 0 || p >= 3000, crouch:p >= 3300 && p < 11200 };
      T.me = mk > 0 && mb < 1 ? { x:mx, y:Y, mv:mo.moving, left:mo.left, crouch:mo.crouch } : null; dlyFade(Math.min(mk * 4, (1 - mb) * 4), () => dlySp(bossP(), mx, Y, now, mo));
      const lamp = p < 3000 ? mx + 7 : p < 11600 ? ox + 26 : mx - 7; if (mk > 0 && mb < 1) g5Lamp(lamp, Y - (p < 3000 || p >= 11600 ? 6 : 0));
      const k = dlyK(p, 0, walk), x = bk > 0 ? H1 - 90 * bk : H1 - 90 * (1 - k); T.hp = { x, y:Y, moving:p < walk || bk > 0, left:bk > 0, crouch:sit }; dlyFade(Math.min(k * 4, (1 - bk) * 3), () => dlySp(h, x, Y, now, { moving:p < walk || bk > 0, left:bk > 0, crouch:sit, expr:p > 8800 ? 'happy' : p > 7000 && T.ok ? undefined : 'down' }));
      const s = p >= 9000 && g5().ans === -1 ? '……坐一下就好多了。' : '嗯！那我去睡了。';
      if (dlyIn(p, 700, 2700)) g5Say(x, Y - 26, '老闆，你睡了嗎？'); else if (dlyIn(p, 3000, 4600)) g5Say(x, Y - 26, g5H('我睡不著。')); else if (p >= 4600 && p <= 7000 && !T.ok && !S.q) g5Say(x, Y - 26, g5H('明天就要去打那個大傢伙了。'));
      else if (T.ok && dlyIn(p, 7000, 8900) && g5().ans >= 0) g5Say(B1, Y - 26, G5_EVE[g5().ans]); else if (T.ok && dlyIn(p, g5().ans === -1 ? 7000 : 8900, 11400)) g5Say(x, Y - 26, g5H(g5().ans === -1 ? '……坐一下就好多了。' : s)); } }); }
const g5Lamp = (x, y) => lfeArt(x - 2, y - 9, [[1, -2, 3, 1, '#6a4a3a'], [0, 0, 5, 1, '#6a4a3a'], [0, 1, 5, 6, '#ffd75e'], [1, 2, 3, 3, '#fff3c4'], [0, 7, 5, 1, '#6a4a3a']]);
// 你選一句：跟點泡泡打開的問題框同一個，不倒數、不加「老闆，問你一下」
function g5Ask(){ const q = { key:'g5eve', text:g5H('明天就要去打那個大傢伙了。'), opts:G5_EVE.slice(), data:{}, until:S.day + 1 }; S.q = q; if (typeof QI !== 'undefined') { QI.q = q; QI.t = -1e9; } renderReplies(); }
NO_AUTO.add('g5eve');
// 你 40 秒沒回話，或看到一半離開、重新整理：當作沒回，他說「……坐一下就好多了」自己回去睡，打完也不提
const G5_EVW = 40000;
function g5EveNo(){ if (S.qq) S.qq = S.qq.filter(q => q.key !== 'g5eve'); if (S.q && S.q.key === 'g5eve') { S.q = null; renderReplies(); } g5().ans = -1; }
QH.g5eve = function(i){ const G = g5(); G.ans = i; if (i >= 0) adj('mood', 3); };
// 那晚不再出現失眠、狗仔、半夜魔物闖村
['insomnia', 'paparazzi', 'nightRaid'].forEach(k => { const e = TEV.find(x => x.k === k); if (!e) return; const f0 = e.fire; e.fire = function(h){ try { if (!offline && S && h && (g5().eve === dk() || g5EveDue(h))) return; } catch (er) { console.error(er); } return f0.apply(this, arguments); }; });

// ================= 第 7 個月：把武器打亮 =================　§中-3 §E3-2
// 他傍晚說「老葛說，可以幫我把武器打亮！」→ 跳「強化」翻頁卡 → 黃框帶你按到「強化」→ 你跟他站在鐵匠鋪看老葛敲（整局一次）
// G.up：1＝卡看過了，等第一次強化武器；2＝演過了。G.upg＝黃框還在帶路
const g5G1 = () => !!S && !offline && (S.gen || 1) === 1 && !!H() && !['dead', 'retired', 'left', 'dying'].includes(H().act);   // 打倒守門以後也照演
const g5Smith = () => { const n = npc('chen'); return n && n.alive ? n : null; };
const g5W = h => { const it = gearOf(h).w; return it && fgLv(h, 'w') < FORGE_MAX ? it : null; };
const g5Eve2 = hr => hr >= 17 && hr < 20.5;
function g5UpDue(h){ const G = g5(); return G.up == null && !zgHold() && !g5RumorDue() && S.day >= 6 && wkOf() >= 1 && G.m !== S.day && S.featWk !== dk() && S.featHd !== dk() /* §K0-1-3：剛離線回來那週不跳 */ && S.ckEw !== dk() /* §B8 */ && !!g5Smith() && !!g5W(h); }
function g5Up(h, now){ const G = g5();
  if (G5U) { if (now - G5U.t < 2600) return; if (!g5VilOk(h, true) || popBusy()) { if (now - G5U.t > 30000) G5U = null; return; } const wk = G5U.wk; G5U = null; if (wk === dk()) g5UpCard(h); return; }
  if (!g5UpDue(h) || !g5Eve2(hourOf()) || S.agOut || popBusy() || g5LzBusy() || !g5Home(h, 17.5)) return;
  say('老葛說，可以幫我把武器打亮！'); if (featOn('up')) { G.up = 1; G.m = S.day; save(); return; }   // 強化早就開著的（選不用教、舊存檔）：只說這句，下次強化武器就演
  G5U = { t:now, wk:dk() }; }
function g5UpCard(h){ const it = g5W(h); if (!it) return; const rich = S.gold >= forgeP(h, 'w') && !forgeLack(forgeNeed(h, 'w')), lead = rich && !!(S.tut && S.tut.on), f = featRow('up'); popMark(); S.featDay = dk();
  flipCard(IC('強化劍', 5), f.t, [f.pg[0], f.pg[1], !rich ? '錢夠了再來，按鈕在「打造」頁。' : lead ? '我帶你去，照黃框按就好。' : f.pg[2]], () => { const G = g5(), o = S.featOpen = S.featOpen || []; if (!o.includes(24)) o.push(24); S.featWk = dk(); G.up = 1; G.m = S.day; if (lead) G.upg = 1; ev('good', '新功能', '新功能：強化'); tutDraw(); save(); }); }
// 黃框：選單 → 打造 → 強化 → 武器 → 按「強化」；按 ✕「這步先不用」就收掉
const G5_TU = { n:'g5up', when:() => true, at:() => { const q = s => document.querySelector(s), b = q('#mission.on #mBox [data-sm="up"]:not([disabled])');
  if (b) return [b, '按「強化」。']; if (q('#mission.on')) return [null, ''];
  if (sheetT === 'gear' && SS('smith')) return SM.tab === 'up' ? [q('#shB [data-b="sm_f_w"]'), '點我的武器。'] : [q('#shB [data-b="sm_t_up"]'), '點「強化」。'];
  if (sheetT === 'menu') return [q('[data-mb="craft"]'), '點「打造」。']; if (sheetT) return [null, '']; return [$('bMenu'), '點「選單」。']; } };
{ const p0 = tutPick; tutPick = function(){   // tut.js 之後才載入（index.html）
    const G = S && S.g5; if (G && G.upg) { const h = H(), it = h && g5W(h);
    if ((S.gen || 1) !== 1 || !S.tut || !S.tut.on || G.up !== 1 || tutHas('k', 'g5up') || !it || S.gold < forgeP(h, 'w') || forgeLack(forgeNeed(h, 'w'))) G.upg = 0;   // 教學關掉、演過了、錢花掉了：不再帶
    else if (!offline && !S.q && !LFE && !S.agOut && !$('tmenu') && !$('hmenu') && !(typeof DR !== 'undefined' && DR) && !document.querySelector('#thea, #end.on, #dying.on, #evp.on') && (!document.querySelector('#mission.on') || document.querySelector('#mission.on #mBox [data-sm="up"]')) && hourOf() >= 17 && hourOf() < (sheetT ? 22 : 20.5) && heroMapRaw(h) === 'vil') return G5_TU; }
  return p0.apply(this, arguments); }; }
// 按下「強化」、錢扣了（smith.js smithForge 叫）：他在村子、有空才演；不行就照平常的短動畫，下次再演
function g5Shine(h, sl, it, pw0){ const G = g5(); if (sl === 'w') G.upg = 0;   // 武器強化過了，黃框收掉；這次演不了（他不在村裡、太晚）就下次再演
  if (G.up !== 1 || sl !== 'w' || !g5G1() || !g5Smith() || S.agOut || S.q || LFE || lfeBusy() || h.gjob || h.act === 'mission' || heroMapRaw(h) !== 'vil' || heroHidden(h) && !V.inside || ['bed', 'dead', 'retired', 'left', 'dying'].includes(h.act)) return false; const hr = hourOf(); if (hr < 8 || hr >= 22) return false;
  G.up = 2; G.upg = 0; closeMission(); if (sheetT) closeSheet(); if (V.inside) { V.inside = null; h.alpha = 1; } const d = Math.round((powerN(h) - pw0) * 100), W0 = 1200, D0 = W0 + GJ_DONE, J = { t:'forge', sl:'w', at:0 };
  g5Play({ leg:'在鐵匠鋪看老葛打亮武器', mute:/打亮/, x:VD.smith, t:VT.smith || 0, dur:D0 + 6400, ids:[g5Smith().id], endX:VD.smith - 4, meT:() => `陪${H().name}在鐵匠鋪打亮武器`,
    end(){ if (!offline) { ev('good', '強化', `老葛把${h.name}的武器打亮了，+${fgLv(h, 'w')}`); renderAll(); save(); } },
    draw(T, p, now, h){ const X = T.x, Y = T.y, k = dlyK(p, 0, W0), x = X - 46 * (1 - k), mv = p < W0, q = p - D0;
      T.me = { x:x - 15, y:Y, mv, left:false }; T.hp = { x, y:Y, moving:mv, left:false };
      dlyFade(Math.min(1, k * 4), () => dlySp(bossP(), x - 15, Y, now, { moving:mv, expr:q > 0 ? 'happy' : undefined }));
      if (q > 2600 && !T.s1) T.s1 = now; if (q > 3400 && !T.s2) T.s2 = now;   // 試揮兩下
      dlyFade(Math.min(1, k * 4), () => dlySp(h, x, Y, now, { moving:mv, atkT:T.s2 || T.s1, expr:q > 0 ? 'happy' : undefined }));
      J.at = clamp(p - W0, 0, GJ_DONE - 1); J.hush = q > 0; gjDraw(h, J, X, Y, now);
      if (q > 0 && q < 2600) { const im = gjImg(gearURL(icKey(h, 'w'), topAb(it), clamp(it.z, 0, 6))), r = dlyK(q, 0, 500), out = 1 - dlyK(q, 2300, 2600), bx = X + 3, by = Math.round(Y - 28 - 20 * r);   // 武器從鐵砧浮上來
        if (!T.sq) { T.sq = 1; if (typeof SFX === 'function') SFX('quench'); }
        ctx.save(); ctx.globalAlpha *= out; pR2(bx - 2, by - 1, 28, 26, '#3f2631'); pR2(bx - 1, by - 2, 26, 28, '#3f2631'); pR2(bx, by, 24, 24, '#4a5580'); pR2(bx + 1, by + 1, 22, 22, '#2f3558'); ctx.imageSmoothingEnabled = false; if (im) ctx.drawImage(im, bx + 2, by + 2, 20, 20);
        ctx.beginPath(); ctx.rect(bx + 1, by + 1, 22, 22); ctx.clip();   // 一道亮光斜斜掃過兩次
        [600, 1500].forEach(t0 => { const s = (q - t0) / 600; if (s <= 0 || s >= 1) return; const sx = Math.round(bx - 14 + s * 44); ctx.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 24; i++) ctx.fillRect(sx + 12 - (i >> 1), by + i, 5, 1); }); ctx.restore();
        [[-5, 3, 0], [27, -3, 260], [29, 18, 520], [-6, 20, 780]].forEach(([dx, dy, t]) => { const s = ((q - 700 - t) % 1040 + 1040) % 1040; if (q < 700 + t || s > 520 || out < 1) return; g5Star(bx + dx, by + dy, s > 130 && s < 390); }); }
      if (q >= 2700) g5Say(X, Y - 26, g5H('好亮！拿起來也順手！'));
      if (q >= 4200 && !T.pw) { T.pw = 1; if (d > 0) buyFx([{ ic:'戰力', t:`戰力 +${d}` }]); } } });
  return true; }
const g5Star = (x, y, big) => { x = Math.round(x); y = Math.round(y); if (big) { pR2(x - 3, y, 7, 1, '#fff3c4'); pR2(x, y - 3, 1, 7, '#fff3c4'); pR2(x - 1, y - 1, 3, 3, '#ffffff'); } else { pR2(x - 1, y, 3, 1, '#fff3c4'); pR2(x, y - 1, 1, 3, '#fff3c4'); } };

// ================= 第 5 個月：比腕力 =================　§中-1
// 第 3 週傍晚他冒泡泡 →「走，我去」→ 走進酒館、力量條拉鋸 → 按「幫他加油！」三下就贏；10 秒沒按滿照機率
// G.arm：問過的週；G.armR：他自己去的結果（隔天早上說一句）
const g5Tao = () => { const n = npc('tao'); return n && n.alive ? n : null; };
let G5A = null, G5GO = 0;   // 只在這個頁面：比腕力演到哪、說好要去了還沒出發
const g5ArmP = h => clamp(.45 + (h.trait === 'hot' ? .1 : 0) + Math.min(.15, h.lv * .005), 0, 1);   // 跟平常他自己去比一樣（map.js lzSettle）
const g5LzBusy = () => !!S.lz && S.lz.day === dk() && (!!S.lz.with || S.lz.k === 'boss') || tvBook(H()) /* §A3-10-約：只看這兩種，不看整個 tvNight，不然請客那晚會被自己擋住 */;
// 他在外面走、或傍晚已經回到家裡（出門走過去）
// 他已經坐在酒館裡：比腕力就在這裡，照樣可以開口、可以演
const g5Tav = f => { if (V.inside !== 'tavern') return f(); V.inside = 'home'; try { return f(); } finally { V.inside = 'tavern'; } };
const g5Home = (h, from) => g5VilOk(h, true) && (!V.inside || V.inside === 'home' && hourOf() >= from);
const g5Nite = h => h.act === 'mission' && !!h.mission && (nightJob(h.mission) || !!h.mission.nite);   // 今晚要上夜班
const g5ArmWk = () => S.day >= 4 && S.day <= 8 && wkOf() === 2 /* 那週沒演到，之後每個月第 3 週也留，最多留到第 9 個月 */ && (S.gen || 1) === 1 && (g5().arm === dk() || g5().arm == null && g5().m !== S.day /* 這個月演過別的就不會比了，不用留 */);   // 這週留給比腕力：新功能卡（ui.js featTick）、森林每月那一樣（zoneguide.js zgMonth）都往後挪一週
function g5ArmDue(h){ const G = g5(); return G.arm == null && !tvNight(h) && !g5First1() && S.day >= 4 && wkOf() >= (S.day > 4 ? 1 : 2) && G.m !== S.day && S.featWk !== dk() && S.ckEw !== dk() /* §B8 這週演過一段故事：改天 */ && !!g5Smith() && !!g5Tao() && !(h.date && h.date.day === dk()) && !S.agOut && hourOf() < 20.5 && !g5Nite(h) && !g5EveDue(h); }   // 做委託 18:30 才收工、你跑業務回來也趕得上；第 5 個月沒演到，之後第 2 週起就補
function g5ArmAsk(h){ const G = g5(), hr = hourOf(); if (!g5ArmDue(h) || hr < 17.5 || S.bq || g5LzBusy() || popBusy() || !g5Tav(() => g5Home(h, 17.5)) || V.inside === 'tavern' && S.lz && S.lz.k === 'arm') return;   // 他自己已經在比了就不問
  G.arm = dk(); G.m = S.day; S.bq = { q:{ key:'g5arm', text:g5H('老葛今晚要跟我比腕力。來幫我加油？'), opts:['走，我去', '你去就好'], data:{}, bid:Date.now() + '' + ri(0, 9999) }, hn:h.name, wk:dk(), h0:hr, slot:'pm', seen:0, fade:0 }; bqDraw(); save(); }
function g5ArmSelf(h){ const G = g5(), w = chance(g5ArmP(h)) ? 1 : 0; adj('mood', w ? 5 : -2); G.armR = { w, wk:G.arm }; G.armD = 1; G5GO = 0;   // 他自己去：今晚休閒改成比腕力
  const z = S.lz; if (dk() === G.arm && hourOf() < 21.5 && !(z && z.day === dk() && (z.with || z.bye || z.k === 'boss'))) {   // 原本挑的休閒就不去了（不另外結算，免得同一晚講兩種結果）
    S.lz = { day:dk(), k:'arm', t0:hourOf(), asked:1, talk:1, g5:1 }; } }
QH.g5arm = function(i){ const h = H(); if (i === 0 && dk() === g5().arm && hourOf() < 21.9) { G5GO = dk(); say('走！看我的！'); return; } if (i === 0) { g5().armD = 1; say('老葛剛回去了，今晚不比了。'); return; } g5ArmSelf(h); if (i === 1) say('好，那我自己去。等我的好消息！'); };
{ const s0 = lzSettle; lzSettle = function(h, z){ if (z && z.g5) return; return s0.apply(this, arguments); }; }   // 結果已經算過了
// 力量條現在推到哪（map.js PIP_DRAW.arm 畫）
const G5_ST = [.18, .38, .62, .86], G5_LO = [.18, .3, .5];
function g5ArmA(h, now){ const A = G5A; if (!A || !A.in) return armShow(h, now); const t = A.t, ez = q => 1 - (1 - clamp(q, 0, 1)) ** 3; let v;
  if (A.res != null) v = A.v0 + ((A.res ? 1 : 0) - A.v0) * ez((t - A.rt) / 300);
  else if (!A.n) v = .5 - .32 * ez(t / 1900); else { const e = t - A.lt, a = A.pv, b = G5_ST[A.n]; v = e < 350 ? a + (b - a) * ez(e / 350) : b + ((G5_LO[A.n] ?? b) - b) * clamp((e - 350) / 1600, 0, 1); }
  if (A.res == null) A.v = v; return { v, end:A.res == null || t < A.rt + 200 ? 0 : A.res ? 1 : -1, fl:A.res == null ? A.n > 0 && t - A.lt < 220 : A.res && t - A.rt < 1500 && Math.floor(now / 150) % 2, sp:A.res == null ? 0 : (t - A.rt) / 700, op:g5Smith(), crowd:A.crowd }; }
function g5ArmTap(){ const A = G5A; if (!A || !A.in || A.res != null || A.t < 1900 || A.n >= 3 || A.t - A.lt < 180) return; A.pv = A.v; A.n++; A.lt = A.t; if (typeof SFX === 'function') SFX('ui_pick'); g5Btn(); }
// §I2-10（方絢 12/24 順序表「二、跟老葛比腕力」）：不賭錢了。贏＝小莎端一碗燉肉，他坐下來吃；你說過要請宵夜就再推一碗過去，兩個人一起吃；輸＝甩甩手，不扣錢
const ARM_SNACK = 20;   // 宵夜一碗多少金
function armRes(h, z){ { const b = S.bq; if (b && !b.open && (b.q.key === 'g5arm' || b.q.key === 'lzJoin')) { if (b.q.key === 'g5arm') g5().armD = 1; S.bq = null; bqDraw(); } }   /* 開始比了：「？」收掉，不再問要不要去看 */  const w = chance(clamp(g5ArmP(h) + (z.cheer ? .2 : 0), 0, 1)) ? 1 : 0, me = !!z.with, two = w && z.snack && me && S.gold >= ARM_SNACK; if (w && z.snack && !two) { z.snack = 0; if (me) ev('', '比腕力', '事務所的錢不夠，說好的宵夜下次再請'); } z.res = w; adj('mood', w ? 5 : -2);
  if (w) (me ? say : gladSay)(me ? `贏了！${z.cheer ? '都是你幫我加油' : '你有看到嗎'}！` : '比腕力贏了，小莎請我吃燉肉！'); else say(pickS(['……輸了，手好痠', '下次一定贏回來！']));
  if (two) { const c = ARM_SNACK; S.gold -= c; finAdd('treat', -c); adj('trust', 1); adj('mood', 2); ev('good', '比腕力', `${h.name}比腕力贏了老葛，你請他吃宵夜（-${c} 金）`); } }
let ARM_T = null;   // 只在這個頁面：看到結果多久了
function armAt(h, now){ const z = S && S.lz; if (!z || z.k !== 'arm' || z.res == null || z.day !== dk()) return null; if (!ARM_T || ARM_T.z !== z) ARM_T = { z, t:0, l:now, r0:now }; ARM_T.t += clamp(now - ARM_T.l, 0, 100); ARM_T.l = now; return ARM_T.t; }
const armHold = h => { const z = S.lz, A = ARM_T; return !!A && A.z === z && z.k === 'arm' && !z.done && V.inside === 'tavern' && A.t < (z.res ? 2700 + 13000 : 3600) && performance.now() - A.r0 < 20000; };   // 結局還沒演完：時鐘幾乎停住（main.js slowMul）
function armShow(h, now){ const z = S && S.lz; if (!ARM_T || ARM_T.z !== z || z.k !== 'arm' || z.res == null) return null; const t = ARM_T.t, q = 1 - (1 - clamp(t / 300, 0, 1)) ** 3; return { v:.5 + ((z.res ? 1 : 0) - .5) * q, end:t < 200 ? 0 : z.res ? 1 : -1, fl:z.res && t < 1500 && Math.floor(now / 150) % 2, sp:t / 700, op:g5Smith(), crowd:[], solo:!z.with }; }
function armShake(h, t){ if (t > 500 && t < 3400) flArm(h, 1, Math.floor(t / 110) % 2 ? 'up' : 'diag'); }   // 甩甩手
const G5_STEW = [['..mm.cc.mm..', '.mmmgccmmmg.', 'bbbbbbbbbbbb', 'wwwwwwwwwwww', '.wwwwwwwwww.', '...ssssss...'], ['............', '....mm.cc...', 'wbbbbbbbbbbw', 'wwwwwwwwwwww', '.wwwwwwwwww.', '...ssssss...'], ['............', '............', 'wddddddddddw', 'wwwwwwwwwwww', '.wwwwwwwwww.', '...ssssss...']], G5_STP = { m:'#b5653a', c:'#f08a3c', g:'#7ac058', b:'#8a4a2a', w:'#f4e6d0', s:'#c9b08a', d:'#d8c4a0' };
// t 演到哪（毫秒）、two 你也一起吃、D 吃完要多久
function armStew(h, now, t, two, D){ const tao = npc('tao'), k = clamp((t - 200) / 1300, 0, 1), bk = clamp((t - 3000) / 1300, 0, 1), q2 = two ? clamp((t - 3300) / 600, 0, 1) : 0, st = t < D * .55 ? 0 : t < D * .85 ? 1 : 2, eat = t > 3300 && st < 2, e2 = two && t > 4300 && st < 2, sx = 100 - 30 * k + 32 * bk, dc = haSpr('g5stew' + st, G5_STEW[st], G5_STP);
  tavBack(ctx); RM('counter', 2, 48); tvPlqIn(); RM('juice', 10, 32); FD(MEAL_FS.mstool(), 34, 52); if (two) FD(MEAL_FS.mstool(), 68, 52);
  const one = (o, x, eN, flip, ph) => { const c = (now + ph) % 1500, a = !eN || c >= 900 ? '' : c < 300 ? 'chest' : 'cheek', y = 44 + (eN && Math.floor((now + ph) / 260) % 2 ? 1 : 0); drawSprite(ctx, o, x, y, false, now, { moving:false, left:flip, noEmo:true, armF:a, expr:'happy' }); return [a, y]; };
  const [a1, y1] = one(h, 40, eat, false, 0), b1 = two ? one(bossP(), 74, e2, true, 700) : null; FD(MEAL_FS.mtab(), 38, 53); if (two) FD(MEAL_FS.mtab(), 54, 53);
  if (tao && tao.alive && bk < 1) drawSprite(ctx, tao, sx, 53, false, now, { moving:k > 0 && k < 1 || bk > 0, left:bk <= 0, noEmo:true });
  const bowl = (x, y, on) => { ctx.drawImage(dc, Math.round(x), Math.round(y - dc.height)); if (on) for (let i = 0; i < 2; i++) { const s = (Math.floor(now / 250) + i * 2) % 5; ctx.globalAlpha = .7; pR(Math.round(x) + 5 + i * 5, y - dc.height - 2 - s, 1, 2, '#ffffff'); ctx.globalAlpha = 1; } };
  if (k > 0) bowl(t < 1700 ? sx - 18 : 41, t < 1700 ? 45 : 46, st < 2); if (two && q2 > 0) { bowl(72 - 13 * q2, 46, st < 2); if (q2 < 1) flGrip(bossP(), 74, 44, 'chest', -1); }   // 第二碗：你從你那邊推過去
  if (eat && a1) { const c = now % 1500, q = c < 600 ? c / 600 : 1; FD(MEAL_FS.spoon(), Math.round(45 - q), Math.round(41 - 5 * q)); if (a1 === 'cheek') flGrip(h, 40, y1, a1, 1); }
  tavDim(now); if (t > 1300 && t < 3300) g5PSay(66, 34, '贏的人吃這碗。'); if (two && t > 3500 && t < 5600) g5PSay(66, 34, '說好的宵夜！'); if (st === 2 && Math.floor(now / 1400) % 2) emoAt('開心', 40, 26, now % 1400); }
// 「幫他加油！」按鈕：放在畫面下半，手指好按
function g5Btn(){ let b = $('g5btn'); const A = G5A, on = !!A && A.in && A.res == null && A.t >= 1900 && A.n < 3 && g5Mine() && lfeRun() && !uiOpen(); if (!on) { if (b) b.hidden = true; return; }
  if (!b) { b = document.createElement('button'); b.id = 'g5btn'; b.type = 'button'; b.className = 'g5btn'; b.onpointerdown = e => { e.stopPropagation(); e.preventDefault(); g5ArmTap(); }; b.onclick = e => { e.stopPropagation(); if (!e.detail) g5ArmTap(); }; $('mapw').appendChild(b); }   // 鍵盤按也算
  { const c = $('chat'), m = $('mapw').getBoundingClientRect(), q = c && c.getClientRects().length ? c.getBoundingClientRect().top : m.bottom - 60; b.style.bottom = Math.round(m.bottom - q + 46) + 'px'; }   // 放在狀態列上面，不蓋訊息
  b.hidden = false; const t = `幫他加油！<i>${[0, 1, 2].map(i => `<u class="${i < A.n ? 'on' : ''}"></u>`).join('')}</i>`; if (b._t !== t) { b._t = t; b.innerHTML = t; } }
function g5ArmPlay(h){ const W0 = 2400, A = G5A = { t:0, n:0, lt:0, pv:.18, v:.5, res:null, crowd:[] };
  g5Play({ leg:'在酒館比腕力', x:VD.tavern, t:VT.tavern || 0, dur:1e9, crowd:2, ids:[g5Smith().id], mute:/看我的/, endX:VD.tavern + 6, meT:() => `幫${H().name}加油`,
    start(L){ A.crowd = L.crowd.slice(0, 2); V.inside = null; soloZero(h); h.withN = (h.withN || 0) + 1; (h.talked = h.talked || {}).with = S.day; S.lz = { day:dk(), k:'arm', t0:hourOf(), asked:1, talk:1, done:1, g5:1 }; },
    end(){ const a = G5A; G5A = null; g5Btn(); if (S.lz && S.lz.g5) S.lz = { day:dk(), k:'drink', t0:S.lz.t0, asked:1, talk:1, done:1, g5:1 }; /* 比完留在酒館吃喝，不再比一次 */ if (offline || a.res == null) return; renderAll(); save(); },
    step(el, L){ const T = L.it.T; A.in = el >= W0 && !A.out; A.t = el - W0; if (!A.in) return el;
      if (A.res == null && (A.n >= 3 && A.t > A.lt + 500 || A.t > 11900)) { const w = A.n >= 3 || chance(g5ArmP(h)); A.res = w ? 1 : 0; g5().armD = 1; A.rt = A.t; A.v0 = A.v; adj('mood', w ? 8 : -1); adj('trust', 2); ev(w ? 'good' : '', '比腕力', w ? `${h.name}跟老葛比腕力贏了，你在旁邊幫他加油` : `${h.name}跟老葛比腕力輸了`); A.end = w ? 13000 : 5800; T.dur = W0 + A.rt + A.end + 600; if (w && typeof SFX === 'function') SFX('coin'); }
      if (A.t > (A.rt ?? 1e9) + A.end) { A.in = false; A.out = 1; } return el; },
    draw(T, p, now, h){ const X = T.x, Y = T.y, k = dlyK(p, 0, 1700), f = A.out ? 1 : 1 - dlyK(p, 1700, 2200), x = X - 50 * (1 - k); T.me = { x:x - 14, y:Y, mv:p < 1700, left:false }; T.hp = { x, y:Y, moving:p < 1700, left:false };
      if (A.out) return; dlyFade(Math.min(k * 4, f), () => { dlySp(bossP(), x - 14, Y, now, { moving:p < 1700 }); dlySp(h, x, Y, now, { moving:p < 1700 }); }); g5Btn(); } }); }
// 屋裡說的話：照屋裡那張圖的位置換算到畫面上，蓋在最上面
const G5_PB = []; const g5PSay = (x, y, t) => { const m = ctx.getTransform(), d = cv.width / 360; G5_PB.push([t, (m.a * x + m.e) / d, (m.d * y + m.f) / d]); };
{ const a0 = PIP_DRAW.arm; PIP_DRAW.arm = function(h, now){ const A = G5A; if (!A || !A.in) { const e = armAt(h, now); if (e != null && S.lz.res && e > 2700) { armStew(h, now, e - 2700, S.lz.snack && S.lz.with, 13000); return; } if (e != null && !S.lz.res) armShake(h, e); a0.call(this, h, now); if (e != null && e > 250 && e < 2700) g5PSay(42, 33, g5H(S.lz.res ? '贏了！' : '下次一定贏回來！')); return; }
    const t = A.t, r = A.rt; if (A.res && t > r + 5300) { armStew(h, now, t - r - 5300, 0, 6200); return; } if (A.res === 0) armShake(h, t - r); a0.call(this, h, now);
    if (A.res == null) { if (t < 1900) g5PSay(42, 33, g5H('老葛力氣好大……！')); else if (A.n && t - A.lt < 800) g5PSay(17, 36, '加油！'); return; }
    if (t < r + 2700) { if (t > r + 250) g5PSay(42, 33, g5H(A.res ? A.n >= 3 ? '贏了！都是你幫我加油！' : '贏了！你有看到嗎！' : '下次一定贏回來！')); } else g5PSay(68, 34, featOn('up') ? '手勁不錯，下次再比！' : '手勁不錯。哪天來鋪子，我幫你把武器打亮！'); }; }
{ const d0 = drawPip; drawPip = function(now){ const A = G5A; if (A && A.in && g5Mine() && !offline) { try { pipScene(H(), now, { k:'arm', sig:1 }, 1); pipVeil(1 - A.t / 350); const e = A.rt != null ? A.t - A.rt - A.end + 350 : 0; if (e > 0) pipVeil(e / 350); } catch (e) { if (!scnErr++) console.error(e); } } else d0(now);   // 酒館裡：蓋住村子那一格
  G5_PB.splice(0).forEach(([t, x, y]) => typeof t === 'function' ? t(x, y) /* §I7-12 跳交情 */ : drawBubble(t, x, y)); }; }

// ================= 第 6 個月：想吃那道菜 =================　§中-2
// 傍晚走過酒館，頭上冒出一道菜 → 待辦多一行、「一起吃飯」多一個小圖 → 那兩週約他吃飯就吃得到
// G.dish＝{ k:哪道、left:剩幾週、lw:算過的週、end:1 吃到了／-1 沒約 }
const G5_DS = { chick:['烤雞', '有烤雞'], soup:['南瓜濃湯', '有南瓜濃湯'], pie:['莓果派', '有莓果派'] };
const G5_DA = {
  chick:[['....bbbbb.....', '..bbbllbbbb...', '.bbllbbbbbbb..', '.blbbbbbbbbbww', '.bbbbbbbbbddww', '..dbbbbbbdd...', 'pppppppppppppp', '.gpppppppppg..'], ['..............', '......bbb.....', '....wwbbbb....', '....wbbbbbbww.', '...wwwbbbbddww', '...bbdbbbdd...', 'pppppppppppppp', '.gpppppppppg..'], ['..............', '..............', '..............', '..............', '....w....w....', '...wwwwwwww...', 'pppppppppppppp', '.gpppppppppg..'], { b:'#d9803a', l:'#f7c282', d:'#a8562a', w:'#fff4dc', p:'#f4eee0', g:'#7ab84a' }],
  soup:[['..o.oo.o....', '.oooowoooo..', 'boooooowooob', 'bbbbbbbbbbbb', '.bbbbbbbbbb.', '...bbbbbb...'], ['............', '............', 'b.oooowooo.b', 'bbbbbbbbbbbb', '.bbbbbbbbbb.', '...bbbbbb...'], ['............', '............', 'b..........b', 'bbbbbbbbbbbb', '.bbbbbbbbbb.', '...bbbbbb...'], { o:'#f2a23a', w:'#fff4dc', b:'#6eaadc' }],
  pie:[['...ccccccc...', '..crcrcrcrc..', '.crcrcrcrcrc.', 'ccccccccccccc', '.ddddddddddd.', '..ddddddddd..'], ['...cccc......', '..crcrcr.....', '.crcrcrcr....', 'ccccccccrr...', '.dddddddddpp.', '..ddddddddd..'], ['.............', '.............', '.............', '.....c...c...', '.ppppppppppp.', '..ddddddddd..'], { c:'#eaa56c', r:'#c0364f', d:'#bd6c4a', p:'#f4eee0' }] };
const g5DishC = (k, i) => haSpr('g5d_' + k + i, G5_DA[k][i], G5_DA[k][3]), G5_DU = {};
const g5DishI = (k, s = 2) => { const c = g5DishC(k, 0); if (!c) return ''; const u = G5_DU[k] || (G5_DU[k] = c.toDataURL()); return `<img src="${u}" width="${c.width * s}" height="${c.height * s}" style="image-rendering:pixelated" alt="${G5_DS[k][0]}">`; };
const g5Want = () => { const D = S && S.g5 && S.g5.dish; return D && !D.end && D.left > 0 && (S.gen || 1) === 1 ? D : null; };
function g5Todo(){ const D = g5Want(), h = H(); return D && !(h.date && h.date.day === dk() && h.date.k === 'meal') ? ['', `他想吃${G5_DS[D.k][0]}，約他吃飯就吃得到（剩 ${D.left} 週）`, 'dish', '', g5DishI(D.k, 1.5), 'w'] : null; }
const g5DishTag = () => { const D = g5Want(); return D ? `<span class="g5dt">${g5DishI(D.k, 2)}</span>` : ''; };
function g5DishDue(h){ const G = g5(); if (G.dish || g5Nite(h) || g5First1() || S.day < 5 || (G.arm == null && S.day < 6 && wkOf() < 3) || wkOf() < 1 || G.m === S.day || S.featWk === dk() || S.ckEw === dk() /* §B8 */ || !g5Tao() || h.date && h.date.day === dk() || S.agOut || S.bq || !featOn('tlk')) return false;
  const M = TALK.find(t => t.k === 'meal'); return !talkLeft(h, 'meal') && S.gold >= M.cost && !meetNo(h); }   // 約得到的時候才開口
function g5DishAsk(h){ const G = g5(), k = pick(Object.keys(G5_DS));
  g5Play({ leg:'走過酒館門口', x:VD.tavern, t:VT.tavern || 0, dur:6400, endX:VD.tavern - 8,
    start(){ G.dish = { k, left:2, lw:dk() }; G.m = S.day; },
    end(){ if (offline) return; addMsg('hero', g5H(`小莎這兩週${G5_DS[k][1]}……好香。`)); renderAlerts(); save(); },
    draw(T, p, now, h){ const X = T.x, Y = T.y, q = dlyK(p, 0, 1500), x = X - 8 - 46 * (1 - q); dlyFade(Math.min(1, q * 4), () => dlySp(h, x, Y, now, { moving:p < 1500, expr:p > 1700 ? 'happy' : undefined }));
      for (let i = 0; i < 3; i++) { const s = (now / 700 + i / 3) % 1; ctx.save(); ctx.globalAlpha *= .6 * (1 - s); pR2(X + 4 + i * 4, Math.round(Y - 24 - s * 12), 1, 3, '#ffffff'); ctx.restore(); }   // 門口飄出來的香味
      if (dlyIn(p, 1800, 3600)) g5Thought(x, Y - 24, g5DishC(k, 0), Math.min(dlyK(p, 1800, 2100), 1 - dlyK(p, 3350, 3600))); if (p >= 3600) g5Say(x, Y - 30, g5H(`小莎這兩週${G5_DS[k][1]}……好香。`)); } }); }
// 每過一週少一週；你不在的時候不倒數
let G5_LV = null, G5_LT = 0;
function g5DishTick(h){ const n = performance.now(); if (n - G5_LT > 5000) G5_LV = null; G5_LT = n;   // 剛離開過（切到別的畫面再回來）：那段時間不倒數
  const D = S.g5 && S.g5.dish; if (!D || D.end) { G5_LV = null; return; } const w = dk();
  if (D.lw !== w) { if (G5_LV === D.lw && w === D.lw + 1) D.left--; D.lw = w; renderAlerts(); } G5_LV = w;
  if (D.left <= 0 && hourOf() >= 9 && hourOf() < 21 && !S.q && !S.bq && !LFE && !lfeBusy() && !(h.date) && h.act !== 'bed' && !heroHidden(h)) { D.end = -1; say(`我自己去吃了${G5_DS[D.k][0]}。下次一起去吧！`); renderAlerts(); save(); } }
// 那晚在酒館：小莎端過來、他說一句、慢慢吃完
let G5D = null;
const g5DishOn = h => { const D = g5Want(), z = S.lz; return D && z && z.day === dk() && z.k === 'boss' && (z.dk === 'meal' || z.meal) && !z.done ? D : null; };
function g5DishDraw(h, now, D){ if (!G5D || G5D.wk !== dk()) G5D = { wk:dk(), t0:now, t:0, ln:now }; G5D.t += Math.min(100, Math.max(0, now - G5D.ln)); G5D.ln = now; const t = G5D.t, tao = npc('tao'), k = clamp((t - 600) / 1500, 0, 1), bk = clamp((t - 2600) / 1500, 0, 1), sx = 96 - 32 * k + 32 * bk, st = t < 10000 ? 0 : t < 17000 ? 1 : 2, dc = g5DishC(D.k, st), eat = t > 5200 && st < 2;
  tavBack(ctx); RM('counter', 2, 48); tvPlqIn(); RM('juice', 10, 32);
  drawSprite(ctx, bossP(), 22, 51, false, now, { moving:false, noEmo:true, expr:t > 2400 ? 'happy' : undefined });
  FD(MEAL_FS.mstool(), 34, 52); const ec = now % 1500, eA = !eat || ec >= 900 ? '' : ec < 300 ? 'chest' : 'cheek', eY = 44 + (eat && Math.floor(now / 260) % 2 ? 1 : 0); drawSprite(ctx, h, 40, eY, false, now, { moving:false, noEmo:true, armF:eA, expr:t > 2200 ? 'happy' : undefined }); FD(MEAL_FS.mtab(), 38, 53);
  if (tao && tao.alive && bk < 1) drawSprite(ctx, tao, sx, 53, false, now, { moving:k > 0 && k < 1 || bk > 0, left:bk <= 0, noEmo:true });
  if (k > 0 && dc) { const x = t < 2300 ? sx - 14 : 42, y = t < 2300 ? 44 : 45; ctx.drawImage(dc, Math.round(x), Math.round(y - dc.height)); if (st < 2) for (let i = 0; i < 2; i++) { const s = (Math.floor(now / 250) + i * 2) % 5; ctx.globalAlpha = .7; pR(Math.round(x) + 5 + i * 5, y - dc.height - 2 - s, 1, 2, '#ffffff'); ctx.globalAlpha = 1; } }
  if (eat) { const c = now % 1500, q = c < 600 ? c / 600 : 1; if (c < 900) FD(MEAL_FS.bite(), Math.round(44 + (43 - 44) * q), Math.round(42 - 5 * q)); if (eA === 'cheek') flGrip(h, 40, eY, eA, 1); }
  tavDim(now); if (t > 2500 && t < 5200) g5PSay(41, 30, g5H(`${G5_DS[D.k][0]}！你還記得！`)); if (t > 17000) emoAt('愛心', 40, 24, now); }
['tavern', 'tmeal'].forEach(k => { const f0 = PIP_DRAW[k]; PIP_DRAW[k] = function(h, now){ const D = g5DishOn(h); if (D) return g5DishDraw(h, now, D); return f0.apply(this, arguments); }; });
function g5Ate(h){ const D = g5Want(); if (!D) return; D.end = 1; adj('mood', 5); adj('trust', 1); ev('good', '吃飯', `你帶${h.name}去吃了他想吃的${G5_DS[D.k][0]}`); renderAlerts(); }
{ const d0 = dateSettle; dateSettle = function(h){ const m = h.date && h.date.k === 'meal'; const r = d0.apply(this, arguments); if (m) g5Ate(h); return r; };
  const c0 = dateCheck; dateCheck = function(h, hr){ const d = h.date, z = S.lz, m = d && d.k === 'meal' && d.day !== dk() && z && z.day === d.day && z.k === 'boss' && !z.done; const r = c0.apply(this, arguments); if (m && z.done) g5Ate(h); return r; }; }   // 吃到一半離線：照樣算吃到了

// ---------- 打完那天晚上回到村子：提起你昨晚說的話；前夜演過、早上狀況不夠：說一聲 ----------
function g5After(h){ const G = g5(), hr = hourOf(); if (offline || (S.gen || 1) !== 1 || S.q || LFE || lfeBusy()) return;
  if (G.res) { const R = G.res; if (dk() - R.wk > 3) { G.res = null; return; } if (G.ans < 0 || (dk() === R.wk && hr < 17) || hr >= 22.4 || heroMap(h) !== 'vil' || heroHidden(h) || ['bed', 'dead', 'retired', 'left', 'dying'].includes(h.act) || GWIN) return; G.res = null; say(G5_RES[G.ans][R.w ? 0 : 1]); save(); return; }
  if (G.eve >= 0 && !G.tried && !G.slow && G.go == null && dk() === G.eve + 1 && hr >= 8 && hr < 20 && gateQ(0) && h.act !== 'bed' && !heroHidden(h)) { G.slow = 1; say('今天先緩一緩。養好精神，我就去打那個大傢伙。'); } }

// 今晚輪到他演一段（傳聞、比腕力、想吃的、打亮武器）：傍晚的「要不要一起」「今天的小事」先不冒泡泡，免得每次都被擠掉
function g5Hold(){ try { const h = H(), hr = hourOf(); if (hr >= 15 && hr < 22 && tvNight(h)) return true; /* §I2-10：今晚要請客、洗碗、套圈圈、去酒館比賽 */ if (!g5G1() || !g5Kid() || hr < 15 || hr >= 21 || h.act === 'mission' && heroMapRaw(h) !== 'vil') return false; return g5On() && g5RumorDue() || g5UpDue(h) || g5ArmDue(h) || g5DishDue(h); } catch (e) { return false; } }
{ const j0 = lzJoinAsk; lzJoinAsk = function(){ if (g5Hold()) return; return j0.apply(this, arguments); };
  const a0 = ask; ask = function(key, text, opts, data, days){ if (key === 'daily' && !offline && (g5Hold() || hourOf() >= 12 && tvBook(H()))) { if (data && data.id === 'diceY' || tvBook(H()) /* §A3-10-約 約好了：不問，也不替他決定 */) { if (typeof dqUnseen === 'function') dqUnseen({ key, data }); return; } /* 套圈圈要演一段：那晚有別的就不問 */ bqAuto({ key, text, opts, data:data || {} }, false); return; } return a0.apply(this, arguments); }; }

// 輪到演的那晚，他打完怪就回村，不在外面紮營
{ const c0 = campWant; campWant = function(h){ if (h === H() && g5Hold()) return false; return c0.apply(this, arguments); }; }

// ================= 每一格畫面看一次（開 3 倍、10 倍也不會漏掉） =================
function g5Month(h, hr){ const G = g5(); if (G5GO) { if (G5GO !== dk() || hr >= 22) { G5GO = 0; g5ArmSelf(h); } else if (g5Tav(() => g5VilOk(h, true))) { G5GO = 0; g5ArmPlay(h); } return; }
  if (G.arm != null && !G.armD && !G5A && !S.bq && !S.q) { if (dk() <= G.arm + 2) g5ArmSelf(h); else G.armD = 1; return; }   // 說好要去、或比到一半卻離開了：他自己比完，隔天早上說結果
  if (G.armR && dk() > G.armR.wk) { const R = G.armR; if (dk() > R.wk + 2) G.armR = null; else if (hr >= 7.5 && hr < 12 && !S.q && !S.bq && h.act !== 'bed' && !heroHidden(h)) { G.armR = null; say(R.w ? '昨晚比腕力，我贏了老葛！' : '昨晚比腕力輸給老葛了……下次一定贏回來！'); save(); } return; }
  g5ArmAsk(h); if (hr >= 17 && hr < 20 && g5DishDue(h) && !popBusy() && g5Home(h, 18.5) && !g5LzBusy() && (hr >= 18.5 || Math.abs(V.x - VD.tavern) < 90)) g5DishAsk(h); }
function g5Tick(){ if (offline) G5_LV = null; if (!S || offline || LFE || !H()) return; const h = H(), hr = hourOf();
  if ((S.q && S.q.key === 'g5eve') || (S.qq || []).some(q => q.key === 'g5eve')) { g5EveNo(); if (dk() === g5().eve && (S.gen || 1) === 1) say('……坐一下就好多了。'); }   // 演到一半離開或重新整理
  g5GoTick(h); g5After(h); g5Shadow(h); if (g5G1() && g5Kid()) { if (g5().up == null && S.day >= 9 && featOn('up')) g5().up = 1; g5Up(h, performance.now()); g5DishTick(h); g5Month(h, hr); }
  if (!g5On()) return;
  if (hr >= 22 && hr < 25.5 && g5EveDue(h) && !S.agOut && g5VilOk(h, true)) { g5Eve(h); return; }
  if (hr >= 16.5 && hr < 21 && g5RumorDue() && g5Home(h, 19) && !g5LzBusy() && !popBusy() && !tutCur && (cellLeft(0, 3) <= G5_LEFT / 2 || !(S.tut && (S.tut.line || S.tut.fk))) /* 快來不及了就不等黃框； 卡片剛收、教學帶路時先等 */ && (hr >= 19 || Math.abs(V.x - VD.stage) < 90)) g5Rumor(h); }
{ const hook = () => { if (typeof slowMul !== 'function' || !slowMul.lv || slowMul.g5) return !!(typeof slowMul === 'function' && slowMul.g5); const s0 = slowMul; slowMul = function(){ try { g5Tick(); } catch (e) { if (!scnErr++) console.error(e); } return s0(); }; Object.assign(slowMul, s0); slowMul.g5 = 1; return true; };
  if (!hook()) { const iv = setInterval(() => { if (hook()) clearInterval(iv); }, 200); } }
