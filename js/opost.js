// §F3-發-據　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · opost.js：六區據點各一位人物——站在據點門口、第一次見面、發那一區據點的委託、路過時道謝；變朋友以後那一區採集工薪水便宜 10%（方絢 12/26 選「採集工薪水便宜 10%」；順序表 專案資料夾 村民交情_1226/事件順序表_六區據點.md）
//   不放進 S.npcs（那份是村子裡的人，會被拉去酒館、神殿、村子的事件）：存在 S.op[區]，編號 op1～op6、role 'post'、z＝哪一區；npc(id) 找得到（sim.js）
//   S.op.n、S.op.u 是精靈伯爵、灰鼠（visitor.js），這裡的迴圈碰到不是 role 'post' 的要跳過
//   S.opQ[區] 等他路過要說的話；S.opV[區] = { w, l } 勇者去過那一區、過了幾週；S.opMw 最近一次當面見面是哪一週；S.opT 說明卡看過了
'use strict';
const OP_WAGE = .1, OP_IN = 6.5, OP_X = 22;   // 薪水便宜多少；幾點出來（晚上跟老倫一樣 GM_END）；站在門口右邊幾格
const OPP = [null,
  { sex:'m', cl:'#5f6b3a', t:'老獵人', ret:70, L:[['老槐', 63, 'op-1', { style:'side', hair:'#b8b0a0', skin:'#e4b48c' }], ['小槐', 38, 'op-1b', { style:'short', hair:'#5a4030', skin:'#e4b48c' }], ['槐安', 35, 'op-1c', { style:'short', hair:'#3a2a24', skin:'#e8b88c' }]],
    hi:'你就是那位勇者？我是{n}。走慢一點，腳印會跟你說話。', d:['走慢一點。腳印會跟你說話。', '剛剛那隻兔子，回頭看了我三次。', '帽子上的羽毛是撿的。鳥說送我。', '樹很老了，不用跟它比誰久。'], fr:'你走路變輕了。林子比較喜歡你了。', thx:['小屋旁邊安靜多了。謝謝你。', '我聽見了，鳥又開始唱了。'] },
  { sex:'f', cl:'#c8743a', t:'營地嚮導', ret:70, L:[['莎拉', 34, 'op-2', { style:'long', hair:'#3a2a24', skin:'#c98a5a' }], ['莎娜', 29, 'op-2b', { style:'long', hair:'#5a3426', skin:'#d49a6a' }], ['莎莉', 31, 'op-2c', { style:'long', hair:'#2c2230', skin:'#c98a5a' }]],
    hi:'先喝水，再說話。……好了，我是{n}，營地歸我管。', d:['水先喝飽，話等一下再說。', '沙子不會記得你走過，所以我記。', '迷路的時候往回走。回頭不丟臉。', '那邊那棵仙人掌叫小胖。別抱牠。'], fr:'你的水壺我裝滿了。不要問，喝就對了。', thx:['晚上可以睡在外面看星星了。', '營地的水又夠大家喝了，謝謝。'] },
  { sex:'m', cl:'#6b5a48', t:'礦工頭', ret:70, L:[['大石', 50, 'op-3', { style:'short', hair:'#5a4030', skin:'#e8b88c' }], ['小石', 33, 'op-3b', { style:'short', hair:'#3a2e2a', skin:'#e4b48c' }], ['石虎', 36, 'op-3c', { style:'side', hair:'#6a4a34', skin:'#e8b88c' }]],
    hi:'頭低一點！……撞到了？我是{n}，下次我早點講。', d:['石頭掉下來前會先咳一聲。', '帽子有洞？那是通風。', '挖了二十年，挖到最多的是便當盒。', '黑的地方不可怕，自己嚇自己才可怕。'], fr:'你站的那塊最穩。我留給你的。', thx:['坑口又能進去了。兄弟們都說謝謝。', '今天沒人受傷。這就是好消息。'] },
  { sex:'m', cl:'#3f6284', t:'據點隊長', ret:70, L:[['海隊長', 46, 'tf-post-cap', { style:'short', hair:'#6a5a4a', skin:'#e4b48c' }], ['海平', 34, 'op-4b', { style:'short', hair:'#4a3a30', skin:'#dca87c' }], ['海生', 37, 'op-4c', { style:'side', hair:'#2e2a34', skin:'#e4b48c' }]],
    hi:'我是{n}，這個港口歸我管。海不歸我管，牠不聽我的。', d:['今天風不錯。魚也這麼想。', '海鷗偷了我的早餐。第四天了。', '船都回來了，我才吃飯。', '我會暈船。……不要跟別人說。'], fr:'燈塔今晚多亮一會兒，算給你的。', thx:['船今天都平安回來了，謝謝你。', '碼頭又能曬魚了。……味道你習慣就好。'] },
  { sex:'f', cl:'#7a4a5a', t:'山屋主人', ret:78, L:[['雪婆婆', 66, 'op-5', { style:'short', hair:'#e8e4dc', skin:'#f0c8a4' }], ['雪芽', 41, 'op-5b', { style:'bun', hair:'#6a4a34', skin:'#f0c8a4' }], ['雪晴', 39, 'op-5c', { style:'long', hair:'#3a2e2a', skin:'#f0c8a0' }]],
    hi:'門口冷，站近一點。我是{n}。勇不勇敢，等手暖了再說。', d:['先烤火，再說你有多勇敢。', '雪人昨天在左邊。……今天也在左邊，那就好。', '湯好了。燙，慢慢喝。', '山不會跑，明天再爬也可以。'], fr:'我多織了一雙襪子。剛好是你的大小，真巧。', thx:['步道通了，登山的人都上來喝湯了。', '你回來了就好。事情做完是順便的。'] },
  { sex:'f', cl:'#5a6478', t:'堡壘守將', ret:70, L:[['鐵蘭', 38, 'op-6', { style:'short', hair:'#8a3a2a', skin:'#f0c8a0' }], ['鐵鳶', 30, 'op-6b', { style:'long', hair:'#3a2a24', skin:'#e8b88c' }], ['鐵心', 33, 'op-6c', { style:'short', hair:'#5a5a6a', skin:'#f0c8a4' }]],
    hi:'前線堡壘，{n}。我不說加油。我說，回來。', d:['我不說加油。我說，回來。', '這面旗補過十一次。它還是旗。', '城裡的人睡得好，就是我們的功勞。', '頭盔很重。拿下來更重。'], fr:'點名的時候，我多唸了一個你的名字。', thx:['城牆今晚守得住。是你的功勞。', '全員都在。……你也在。很好。'] }];
const OP_SAY = { '清掉小屋旁的毒蘑菇':'小屋旁邊長了毒蘑菇。……我差點煮了一鍋。', '幫獵人趕走哥布林':'哥布林把獵人的靴子全拿走了。左腳的也拿。', '護送獵人到林子裡':'有個新來的獵人要進林子。他會怕，但他不說。', '綠洲水邊的仙人掌怪':'蠍子睡在水邊，大家不敢去裝水。', '護送商人穿過沙丘':'有個商人要過沙丘。他的地圖拿反了，我不放心。', '清掉河床上的沙蟲':'沙蟲在乾河床那邊打轉。商隊的駱駝不肯走了。',
  '水脈邊的骷髏礦工':'水脈那邊有骷髏在挖礦。挖得比我們還勤快。', '護送礦車回營地':'一車礦要回來。路不遠，但是有東西跟著它。', '清掉礦坑深處的石魔像':'石魔像堵在最深那條坑道。講道理沒用，我試過了。', '海岸深處的螃蟹':'螃蟹佔了最裡面那片灘。牠們還會排隊。', '護送漁夫到暗礁':'老漁夫要去暗礁收網。他說不用陪。你陪他。', '清掉洞窟裡的魚人':'魚人躲在退潮的洞窟裡，晚上出來看我們曬的魚。眼神不太好。',
  '山道上的冰狼':'冰狼守在山道上三天了。砍柴的人都不敢上去。', '護送登山客上山':'有個登山的孩子要上山看日出。陪他走一段吧。', '清掉雪原上的雪怪':'雪原上有雪怪。上山的人，今天都沒來喝湯。', '內城大廳的黑騎士':'黑騎士在內城大廳站了一夜，沒說話。我不喜歡這麼安靜的敵人。', '護送補給到前線':'補給要送到前線。那是三十個人的晚餐。', '清掉城裡深處的暗黑法師':'城裡深處有人在唸咒。唸得很難聽，也很危險。' };
const OP_RE = ['好，我記住了。', '知道啦。……謝謝。', '沒問題！以後多指教！', '喔……那我可以坐一下嗎。', '好、好的，我會小心。', '認識新朋友了！太好了！'];   // [正經, 傲嬌, 豪邁, 懶散, 膽小, 開朗]
GV_OWN.post = { lose:['人回來就好。這裡我們再想辦法。', '沒事，先坐一下。門口的位子給你。'], quit:['嗯，知道了。我再找人幫忙。', '改變主意了？……好吧，路上小心。'] };

// ---------- 帽子（外框兩格粗；跟採集工那種小帽子不一樣，看得出是管這裡的人） ----------
const OPD = (() => { const O = '#3f2631', R = g => (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(a, b, w, h); }; return [null,
  (g, y) => { const r = R(g); y -= 2; r(18, y - 6, 12, 9, O); r(20, y - 4, 8, 6, '#4f7a3a'); r(20, y - 4, 8, 1, '#7aa85a'); r(20, y + 1, 8, 1, '#8a5a34'); r(12, y + 2, 24, 5, O); r(14, y + 3, 20, 2, '#4f7a3a'); r(14, y + 3, 20, 1, '#7aa85a'); r(29, y - 9, 5, 10, O); r(31, y - 7, 1, 7, '#ff9a7a'); r(30, y - 6, 1, 6, '#e8604a'); r(32, y - 6, 1, 6, '#e8604a'); },
  (g, y) => { const r = R(g); y -= 4; r(17, y - 3, 14, 3, O); r(14, y - 1, 20, 10, O); r(19, y - 1, 10, 2, '#fff8e4'); r(16, y + 1, 16, 6, '#f3ead2'); r(16, y + 1, 16, 1, '#fff8e4'); r(16, y + 3, 16, 1, '#d8b98a'); r(16, y + 6, 16, 1, '#d8b98a'); r(22, y + 1, 4, 4, O); r(23, y + 2, 2, 2, '#4ac0c8'); r(31, y + 7, 5, 11, O); r(32, y + 7, 2, 9, '#f3ead2'); },
  (g, y) => { const r = R(g); y -= 3; r(17, y - 4, 14, 3, O); r(15, y - 2, 18, 8, O); r(19, y - 2, 10, 1, '#ffe28a'); r(17, y, 14, 5, '#f2c14e'); r(17, y, 14, 1, '#ffe28a'); r(12, y + 4, 24, 4, O); r(14, y + 5, 20, 1, '#c98f2a'); r(20, y - 1, 8, 7, O); r(22, y + 1, 4, 3, '#fff3b0'); r(23, y + 1, 2, 2, '#ffffff'); },
  (g, y) => { const r = R(g); y -= 3; r(14, y - 4, 20, 9, O); r(16, y - 2, 16, 4, '#f7f4ea'); r(16, y - 2, 16, 1, '#ffffff'); r(16, y + 2, 16, 2, '#2f5a86'); r(22, y - 1, 4, 5, O); r(23, y, 2, 3, '#f2c14e'); r(13, y + 4, 22, 4, O); r(15, y + 5, 18, 1, '#22405e'); },
  (g, y) => { const r = R(g); y -= 3; r(16, y - 5, 16, 3, O); r(14, y - 3, 20, 6, O); r(18, y - 3, 12, 1, '#b07a5a'); r(16, y - 2, 16, 4, '#8a5a44'); r(16, y - 2, 16, 1, '#b07a5a'); r(12, y + 2, 24, 6, O); r(14, y + 4, 20, 2, '#f3f1ea'); r(14, y + 5, 20, 1, '#d8d4c8'); },
  (g, y) => { const r = R(g); y -= 3; r(20, y - 11, 8, 9, O); r(22, y - 9, 4, 7, '#d8443a'); r(22, y - 9, 4, 1, '#ff8a70'); r(17, y - 5, 14, 3, O); r(14, y - 3, 20, 11, O); r(18, y - 3, 12, 1, '#d0d8e4'); r(16, y - 1, 16, 6, '#9aa6b8'); r(16, y - 1, 16, 1, '#d0d8e4'); r(16, y + 4, 16, 2, '#6a7488'); r(23, y - 1, 2, 7, '#f2c14e'); }]; })();
GM_DECO.post = (g, y, h) => { const f = OPD[h.z]; if (f) f(g, y); };

// ---------- 誰在 ----------
const opNew = (z, i) => { const P = OPP[z], q = P.L[i ? 1 + (i - 1) % (P.L.length - 1) : 0]; return { id:'op' + z, z, k:i, role:'post', title:P.t, name:q[0], sex:P.sex, age:q[1], pw:0, seed:q[2], look:q[3], _cloth:P.cl }; };
const opN = z => (S && S.op && S.op[z]) || null, opAll = () => S && S.op ? Object.values(S.op) : [], opMet = () => opAll().filter(n => !n.nw && !n.jl /* 被帶走的灰鼠（visitor.js） */);   // opMet＝見過面的（名單、小卡）；換來的新人要等見面
const OP_TMP = {}, opSpr = z => opN(z) || (OP_TMP[z] = OP_TMP[z] || opNew(z, 0));   // 還沒認識的也是這個樣子
const opCan = z => !!OPP[z] && zoneOpen(z) && !!OUTPOST[z] && (z !== 1 || zgOn('case'));   // 森林的等「獵人小屋的案子」那張卡
const opFr = z => { const n = opN(z); return !!n && n.aff >= 50; };
const safeWage = z => { const w = SAFE_WAGE_Z[+z]; return opFr(+z) ? Math.round(w * (1 - OP_WAGE)) : w; };   // 採集工一個月多少（office9.js）
const opOffice = z => z === 4 && stvUp('out') && stvWho('out') === '據點隊長';   // 他在你的事務所等著講故事
const opDoor = z => { const Z = ZONES[z], F = BFRONT[OUTPOST[z]]; return Z && Z.rect0 && F ? [Z.rect0[0] + 2 + F[0] / 2, RY1 - 13] : null; };   // 荒地開了王都分部以後，postDoor 會變成分部門口，這裡一律算據點那棟
const opOut = z => opStand(z) && !(TF_CAP && TF_CAP.z === z);   // 問守夜時由 tufa.js 畫他
const opStand = z => { const hr = hourOf(), h = H(); return opCan(z) && hr >= OP_IN && hr < GM_END && !opOffice(z) && !(postZ(h) === z && (guardOn(h) || moonOut(h))); };
const opNm = z => opSpr(z).name;

// ---------- 認識 ----------
function opAdd(z, i){ S.op = S.op || {}; const n = mkNpc(opNew(z, i || 0), GM_A0); S.op[z] = n; const m = H() && H().mission; if (m && m.post === z) m.gvNl = 1; return n; }   // 正在做的那件：出發前沒寫過會扣，打輸就不扣
const opLog = n => gvQuiet(() => ev('good', '據點', `認識了${OUTPOST_N[n.z]}的${n.name}，這裡的委託以後由他發`));
function opKnow(z){ let n = opN(z); if (n && !n.nw) return n; if (!n) n = opAdd(z); n.nw = 0; opLog(n); return n; }   // 不演，直接算認識
// 他走過門口時要做什麼：認識、道謝、打輸說一句
function opPend(z){ const n = opN(z); if (!n || n.nw) return S.opMw === dk() || S.gm && S.gm.mw === dk() || S.gd && S.gd.mw === dk() ? '' : 'meet'; return S.opQ && S.opQ[z] ? 'thx' : ''; }
const opWait = z => !offline && opOut(z) && !!opPend(z);   // 有話要說：守夜先不問（tufa.js）
// 做完、打輸：先記著，等他路過（giver.js gvPaid、gvFail）
//   一好一壞都有：先說先發生的那件，說完接著說另一件（記在 nx）；同一種的加在一起
function opPush(n, x){ const Q = S.opQ = S.opQ || {}, g = H().gen || S.gen, e0 = Q[n.z], e = e0 && e0.g === g ? e0 : null, ls = x.lose ? 1 : 0, old = [e, e && e.nx].find(o => o && (o.lose ? 1 : 0) === ls);
  if (ls && n.aff < 50) { [e, e && e.nx].forEach(o => { if (o) o.fr = 0; }); n.frG = 0; }   // 又掉回 50 以下：「變成朋友」先不說
  const o = { ...x, id:n.id, nm:n.name, g, wk:dk(), fr:!ls && (x.fr || old && old.fr) ? 1 : 0, v:x.v + (old ? old.v : 0), it:ls ? [] : (old && old.it || []).concat(x.it || []).slice(-4) };
  if (!e) Q[n.z] = o; else if (old === e) { if (e.nx) o.nx = e.nx; Q[n.z] = o; } else e.nx = o; }
function opDrop(z){ const e = S.opQ && S.opQ[z]; if (!e) return; if (e.nx) S.opQ[z] = e.nx; else delete S.opQ[z]; if (e.g === (H().gen || S.gen)) gvFr(e); }
// 每隔一下看一次：過期的收掉、太久沒碰到就直接認識、舊進度補上
function opSweep(){ if (!S || !H() || offline || typeof zoneOpen !== 'function') return; const h = H(), g = h.gen || S.gen, hurt = h.act === 'bed' || h.bedDays > 0 || h.hw || carryOn();
  if (!S.op) { S.op = {}; const top = topZ(); if (top >= 2) { const L = []; for (let z = 1; z < top; z++) if (opCan(z)) L.push(opAdd(z)); if (L.length) gvQuiet(() => ev('good', '據點', `認識了各區據點的人：${L.map(n => n.name).join('、')}`)); } }   // 舊進度：前面幾區早就去過了，合成一行；最新的那區留著當面認識
  Object.keys(S.opQ || {}).forEach(z => { const e = S.opQ[z], n = opN(z); if (!n || n.name !== e.nm || e.g !== g || e.lose && hurt || dk() - e.wk > (e.lose ? 1 : GV_KEEP)) if (!(OPT && OPT.z === +z || VS && VS.z === z)) opDrop(z); });
  if (OPT && performance.now() - OPT.at > 3000) { if (OPT.t) opEnd(); else OPT = null; }   // 說到一半把畫面拉走：收掉
  { const s = stvMe('out'); const n = opN(4); if (s && (s.op || s.bk || s.ch > 0 && (!n || s.ch < STV_N.out)) && (!n || n.nw)) opKnow(4); }   // 據點隊長來過事務所講故事：早就認識了
  opAll().forEach(n => { if (n.aff >= 50) n.frG = g; });
  const V0 = S.opV = S.opV || {}; for (let z = 1; z <= 6; z++) { const n = opN(z); if (n && !n.nw) { delete V0[z]; continue; } if (!opCan(z)) continue; const r = ZONES[z].rect, near = heroMapRaw(h) === 'wild' && h.x >= r[0] && h.x <= r[2]; let v = V0[z];
    if (!v) { if (near) V0[z] = { w:0, l:dk() }; continue; } if (v.l !== dk()) { v.l = dk(); v.w++; } if (v.w > GM_WAIT && !(OPT && OPT.z === z)) opKnow(z); } }
function opMonth(){ opAll().forEach(n => { if (n.role !== 'post') return; /* 伯爵、灰鼠在 visitor.js */ n.age += LIFE_K / 12; if (n.age < OPP[n.z].ret) return; const s = n.z === 4 && stvMe('out'); if (s && (s.ch > 0 && s.ch < STV_N.out || s.op || s.bk) || OPT && OPT.z === n.z) return;   // 故事講到一半先不換人
  opDrop(n.z); const o = opAdd(n.z, (n.k || 0) + 1); o.nw = 1; gvQuiet(() => ev('', '據點', `${n.name}年紀大了，${OUTPOST_N[n.z]}換${o.name}來顧`)); }); }
function opGen(){ opAll().forEach(n => { n.aff = Math.round(n.aff * .5 + ri(0, 10)); }); S.opQ = {}; OPT = null; }   // 換勇者：交情留一半（sim.js）
{ const t0 = npcLifeTick; npcLifeTick = function(){ const r = t0.apply(this, arguments); try { opMonth(); } catch (e) { console.error(e); } return r; }; }

// ---------- 路過門口：停下來聽他說（時鐘停住，main.js） ----------
let OPT = null;          // { z, n, k:'meet'|'thx', c:說了多久, w:等了多久, at, s:他站勇者哪一邊 }
const opStay = () => !!OPT && !offline && performance.now() - OPT.at < 1000;
const OP_A = {}; let OP_PX = null, OP_AT = 0, OP_BY = null;   // 各區的人現在多清楚；上一格勇者在哪
const opHard = () => !!(S.q || S.bq || S.paused || sheetT || document.hidden || tutCur || S.tut && (S.tut.fk || S.tut.line) || document.querySelector('#mission.on, #end.on, #dying.on, #evp.on, #thea, #tmenu, #pop.on') || DR || GWIN || TS || defLive() || bigAny());
const opSoft = () => { const s = SCN; SCN = null; try { return turnBusy() || !!BUB.cur || BUB.q.length > 0 || popHold(); } finally { SCN = s; } };   // 看板、感想還沒說完：先在門口等
const opCome = h => heroMapRaw(h) === 'wild' && !heroHidden(h) && !h.fighting && !(h.bedDays > 0) && h.act !== 'bed' && !h.hw && !carryOn() && !h.dlv && !h.dlv2 && !(h.leg && (h.leg.stop > performance.now() || h.leg.enc && h.leg.met && !h.leg.done2)) && routineNow(h) !== 'lunch' && !(h.mission && withPerson(h.mission) && h.mission.lv && !h.mission.lv.done);   // 帶著人（救到的人、牛羊、迷路旅人）、受傷、路上正在跟別人說話或打怪都不停；早上剛從門裡出來也停，opTalk 讓他先走出來（時鐘停著，透明不會自己變回來）
function opTry(now){ const h = H(), px = OP_PX; OP_PX = heroMapRaw(h) === 'wild' ? h.x : null; if (OPT || offline || OP_PX == null || !opCome(h)) return;
  for (let z = 1; z <= 6; z++) { const d = opDoor(z); if (!d) continue; const x = d[0] + OP_X, dx = h.x - x; if (Math.abs(h.y - d[1]) > 24 || !(Math.abs(dx) < 50 || px != null && Math.abs(px - h.x) < 200 && (px - x) * dx < 0)) continue; if (!opOut(z) || (OP_A[z] || 0) < .9 || !tfSeen(x, d[1]) || opHard()) return;
    const k = opPend(z); if (k) { OPT = { z, k, c:0, w:0, at:now, s:x >= h.x ? 1 : -1 }; return; }
    const n = opN(z); if (n && !n.nw && S.opHi !== dk() && !opSoft() && Math.abs(dx) < 36) { S.opHi = dk(); OP_BY = { z, at:now, t:n.aff >= 50 && chance(.5) ? OPP[z].fr : pick(OPP[z].d) }; } return; } }   // 沒事時一週打一次招呼，不用停
function opBegin(G){ const P = OPP[G.z]; S.opHi = dk();   // 剛說過話，這週不再打招呼
  if (G.k === 'meet') { const n = opN(G.z) || opAdd(G.z); n.nw = 0; S.opMw = dk(); G.n = n; G.t = P.hi.replace('{n}', n.name); G.T1 = 1000 + G.t.length * 95; opLog(n); npcMsg({ n:n.name, id:n.id, s:n.sex, a:n.age }, G.t); save(); return; }
  const e = S.opQ[G.z]; G.n = opN(G.z); G.e = e; G.t = e.t; G.T1 = gvT0(e) + gvLen(e); }
function opEnd(){ const G = OPT; OPT = null; if (G && G.e && S.opQ && S.opQ[G.z] === G.e) { opDrop(G.z); save(); } popMark(); }
function opTalk(now, x, y){ const G = OPT, h = H(); if (offline || heroMapRaw(h) !== 'wild' || Math.abs(h.x - x) > 260 || !opOut(G.z)) { G.t ? opEnd() : OPT = null; return; }
  const dt = Math.min(100, now - G.at); G.at = now; if (S.q || S.paused || sheetT || document.hidden || document.querySelector('#mission.on')) return;
  if ((h.alpha ?? 1) < 1) { h.alpha = Math.min(1, h.alpha + dt / 500); if (!G.t) return; }
  if (!G.t) { if (opSoft() && G.w < 5000) { G.w += dt; return; } if (G.k === 'thx' && !(S.opQ && S.opQ[G.z])) { OPT = null; return; } opBegin(G); }
  G.c += dt; const c = G.c, T1 = G.T1, e = G.e;
  if (!e) { if (c < T1) pxSay(x, y - 40, G.t); else { if (!G.r) { G.r = 1; say(gmRe(h, OP_RE)); } if (c > T1 + 2600) opEnd(); } return; }
  const T2 = T1 + (e.v && !e.hide ? GV_POP : 0), T3 = T2 + (e.fr && !e.hide ? 2400 : 0);
  gvHand(e, c, h.x, h.y, x, y, T1); if (c < gvT0(e)) return; if (c < T1) pxSay(x, y - (gvT0(e) ? 50 : 40), G.t); else if (c < T2) { if (!G.s1) { G.s1 = 1; SFX(e.v > 0 ? 'ui_pick' : 'ui_no', { v:.5 }); } f3Top(() => llPlate(G.n.name, e.v, x, y - 34, c - T1, GV_POP)); }
  else if (c < T3) { pxSay(x, y - 40, '我們是朋友了！以後有事找我。'); if (!G.s2) { G.s2 = 1; toast(`和${G.n.name}變成朋友了：採集工薪水便宜 10%`); gvFr(e); } } else opEnd(); }
function opDraw(now){ if (!S || !H()) return; const dt = Math.min(100, now - OP_AT), fresh = now - OP_AT > 1500; OP_AT = now;
  for (let z = 1; z <= 6; z++) { const d = OPP[z] && opDoor(z); if (!d || !tfSeen(d[0] + OP_X, d[1])) { delete OP_A[z]; continue; } const on = opOut(z), a0 = OP_A[z], a = OP_A[z] = a0 == null || fresh ? on ? 1 : 0 : clamp(a0 + (on ? dt : -dt) / 700, 0, 1);
    if (a > 0) { const mv = a < 1, x = Math.round(d[0] + OP_X * a), y = d[1], h = H(), lf = OPT && OPT.z === z ? h.x < x : on ? !(heroMapRaw(h) === 'wild' && h.x > x && h.x - x < 80) : true; ctx.save(); ctx.globalAlpha *= a; flSh(x, y, 7, .2); drawSprite(ctx, opSpr(z), x, y, false, now, Object.assign({ moving:mv, left:mv ? !on : lf, noEmo:true }, OPT && OPT.z === z && OPT.e ? gvArm(OPT.e, OPT.c, OPT.T1) : null)); ctx.restore(); f9UmbIf(opSpr(z), x, y, now, mv, lf);   // 從門裡走出來、走回門裡
      if (OP_BY && OP_BY.z === z && !OPT) { if (now - OP_BY.at < 3400 && on) pxSay(x, y - 40, OP_BY.t); else OP_BY = null; } } }
  opTry(now); if (OPT) { const d = opDoor(OPT.z); opTalk(now, d[0] + OP_X, d[1]); } }
{ const t0 = drawThings; drawThings = function(now, view){ t0(now, view); if (view !== 'wild') return; try { opDraw(now); } catch (e) { OPT = null; if (!scnErr++) console.error(e); } }; }   // 畫壞了也要放開他
// 馬站著時蓋在勇者前面的那半（馬頭、馬背以下），從「馬・站」那張切出來，切法跟跑步那四張一樣
if (ART.ride && ART.ride.horse_stand) { const R = ART.ride.horse_stand, W = R.w; ART.ride.horse_standF = { ...R, px:[...R.px].map((c, i) => { const y = Math.floor(i / W), x = i % W; return y > 3 && y < 10 && x < 14 ? ' ' : c; }).join('') }; }
// 停下來聽的時候：他站好、面向說話的人（馬也站著，map.js）
{ const t0 = tfHeld; tfHeld = function(h){ const r = t0.apply(this, arguments); if (r || !opStay() || h !== H()) return r; return { opt:{ moving:false, left:OPT.s < 0 } }; }; }
{ const l0 = legTxt; legTxt = function(h){ return h === H() && opStay() && OPT.n ? `在跟${OPT.n.name}說話` : l0.apply(this, arguments); }; }
// 點他
const opHit = (x, y) => { for (let z = 1; z <= 6; z++) { const d = opDoor(z); if (d && opN(z) && !opN(z).nw && (OP_A[z] || 0) > .5 && Math.abs(x - d[0] - OP_X) < 11 && y > d[1] - 26 && y < d[1] + 4) return z; } return 0; };
{ const t0 = ntTap; ntTap = function(n){ if (n.role !== 'post') return t0.apply(this, arguments); const P = OPP[n.z], L = n.aff >= 50 ? P.d.concat(P.fr) : P.d, c = L.filter(t => t !== n.lt); return n.lt = pick(c); }; }

// ---------- 變朋友以後：說明一次（六區共用） ----------
function opTeach(){ if (S.opT || !paceTut()) return; const n = opAll().find(x => x.role === 'post' && x.aff >= 50 && !(S.opQ && S.opQ[x.z])); if (!n || OPT || !gmClear() || popHold() || uiBusy() || CBS || ROADV || OFFP || performance.now() < 6000) return;
  S.opT = 1; save(); flipCard(`<i class="gmfc">${pimg(n, 'happy')}</i>`, '採集工薪水便宜 10%', [`${n.name}幫你去談了。${ZONES[n.z].n}的採集工，每個月薪水便宜 10%。`]); }
setInterval(() => { try { if (!S || !H() || !S.npcs || offline) return; opSweep(); opTeach(); } catch (e) { console.error(e); } }, 900);
