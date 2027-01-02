// §F3-發　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · giver.js：委託是誰發的；做完了，勇者跟那個人的交情變好（方絢 12/26；順序表 專案資料夾 村民交情_1226/事件順序表.md）
//   委託上記 gv（人的編號）、gvN（名字）、gvA（加多少）、gvM（1＝他自己的事；沒有＝幫外地的人轉達）、gvP（原本發的人，換人接手時記）
//   等著道謝的記在 S.gvQ；他從村口走進來時，發的人在村口等他。數值結算當下就加，這裡的演出跳過也不會少加
//   跑業務談來的案子照舊加團體的交情（biz.js bizAfter）；貴族、地下的另外加伯爵、灰鼠個人的（§F3-發-貴、地 visitor.js vsBiz）
'use strict';
const GV_A = { n:8, h:12 };       // 一般委託、危險的（困難委託、魔王）：加多少交情（方絢 12/26 選「一般 +8，危險 +12」）
const GV_L = { lose:3, quit:5 };   // 打輸、你叫他回來：扣多少交情（方絢 12/26 選「打輸扣 3，叫他回來扣 5」）；他自己放棄的照打輸算
const GV_KEEP = 2;                // 沒走進村口的話，最多等幾週；過了就不演
const GV_JOB = {};                // 這件是誰自己的事：村民的職業，或有職位的人的編號
{ const put = (who, list) => list.forEach(n => (GV_JOB[n] = GV_JOB[n] || []).push(who));
  put('農家的', ['清掉田邊的史萊姆', '幫農夫找走失的牛', '找回農夫掉的懷錶', '打倒會動的稻草人', '守衛秋收的麥田', '清掉林邊的蘑菇怪']);
  put('牧場的', ['抓住撞壞柵欄的野豬', '找回被稻草人搶走的草帽']);
  put('藥師', ['採集蜂巢裡的蜂蜜', '收集蘑菇怪的孢子', '護送藥師進森林', '採集沙蟲窩邊的仙人掌果', '採集雪蓮']);
  put('麵包店的', ['採集野豬出沒處的野莓']); put('裁縫店的', ['找回被哥布林偷走的項鍊', '收集白色的蜘蛛蛋', '找回布商的錢袋']); put('tavern', ['收集藍色的小菇傘']); put('smith', ['收集黑騎士斷掉的槍頭']); put('旅館的', ['救出困在流沙的旅人']);
  put('獵人', ['調查草原上的怪腳印', '掃蕩森林的哥布林', '趕走冰狼群']);
  put('神殿見習生', ['採集森林深處的草藥', '找回木乃伊身上的古代護符']); put('priest', ['採集森林深處的草藥', '找回木乃伊身上的古代護符']);
  put('tao', ['採集樹樁怪身上的木耳']); put('reporter', ['調查荒地遺跡']); put('chen', ['採集石魔像身上的核心礦石', '採集冰晶碎片']); }
const GV_ASK = { n:['這件事我自己做不來，想請你們幫忙。', '大家都為這件事頭痛，拜託你們了。'], h:['大家都說那裡很危險，可是總要有人去。拜託你們了。'], boss:['牠一天不除，大家就一天睡不好。拜託你們了。'] };
const GV_THX = ['真的幫了大忙，謝謝你！', '多虧有你，大家都鬆了一口氣！', '辛苦了！我一直在等你回來。'];
const GV_SAD = { lose:['沒關係，人平安就好。我再想想辦法。', '連你都沒辦法啊……辛苦你了。'], quit:['咦，不幫我了嗎……我還以為可以靠你們。', '做到一半就回來了啊……好吧。'] };
// 公會長自己的口氣（§F3-發-長；gmaster.js）
const GV_GM = { ez:['這件我先去看過了。你去，沒問題。'], hi:['這件有點危險。你做得來，我才拿給你看。'], h:['這件我看過了，很危險。交給別人，我不放心。', '這件不急。準備好了，再出門。'], thx:['回來就好。……辛苦了。', '做得好。這張單子，我可以收起來了。', '我聽到門響就知道是你。辛苦了。'],
  lose:['人回來了，就不算輸。單子再貼一次就好。', '那裡果然危險。你先休息。'], quit:['回頭也要勇氣。……不過，我答應人家了。', '好。這件我先收回來。'] };
const gvIsGm = o => o.gv === 'gmaster';
// 對他現在來說已經簡單的，就不說危險（難度照他現在的戰力算，跟委託頁寫的一樣）
const gvGmAsk = o => o.hard ? pick2(GV_GM.h, o.id) : typeof danger === 'function' && danger(ratio(H(), misShow(o))).i === 0 ? GV_GM.ez[0] : GV_GM.hi[0];
// 商會金老闆自己的口氣（§F3-發-金；gold.js）：委託人本來就是商人的、收集素材又沒有別人在等的
const GV_GD = { ask:['這批料有人急著要。採回來，錢不會少你的。', '貨架空了三天。再空下去，我只好把自己擺上去。'], thx:['一件都沒少。跟你做生意，真省心。', '貨到了，人也到了。今天是好日子。', '好貨。……人沒事吧？那就更好了。'],
  lose:['貨沒了可以再找。人回來就好。', '這批先算了。你坐，箱子借你坐。'], quit:['說好的事改了啊……好吧，這次算我沒說清楚。', '不採了？……沒關係，我再找人。'] };
const GV_OWN = { gmaster:GV_GM, merboss:GV_GD }, gvGd = o => { const T = gvTxt(o); return T ? /^[布鹽]?商人?$/.test(T.c) : /^採集/.test(gvKey(o)) && !GV_JOB[gvKey(o)]; };
// 變朋友的好處：小卡上寫的那一句；較長的收進問號
const GV_PERK = {
  tavern:['可以陪他出任務', '變朋友以後，可以陪他一起出任務，他的血量會變多。再更熟，可能會告訴你地下的門路。'],
  smith:[`打造工錢便宜 ${Math.round(SM_FR * 100)}%，可以陪他出任務`, `變朋友以後，打造裝備的工錢便宜 ${Math.round(SM_FR * 100)}%，也可以陪他一起出任務，他的攻擊會變強。`],
  guild:['公會委託報酬 +10%', '變朋友以後，公會委託的報酬多 10%。'],
  gmaster:['每個月可以換一批委託', '變朋友以後，公會板的委託不喜歡，可以在委託頁請他換一批，一個月一次。'],
  post:['採集工薪水便宜 10%', '變朋友以後，他那一區的採集工，每個月薪水便宜 10%。'],
  nbearl:['找貴族的花費便宜 20%', '變朋友以後，去找貴族王室聊聊從 200 金變 160 金，請吃飯從 600 金變 480 金。車費和送禮不變。'],
  ugrat:['地下案子的惡名少漲 20%', '變朋友以後，你跑業務談來的地下案子做完，惡名少漲 20%。'],
  merboss:['馬車車費半價', '變朋友以後，你跑業務搭馬車的車費半價。去商會、貴族王室從 200 金變 100 金，去據點也是半價。'],
  priest:['救治費便宜 15%', '變朋友以後，救治費便宜 15%，他倒下時比較容易被救回來，也可以陪他一起出任務。'],
  mayor:['守村比較容易成功', '變朋友以後，魔物來攻村時大家會出來幫忙，比較容易守住。'],
  reporter:['醜聞的傷害少 30%', '變朋友以後，醜聞的傷害少 30%，偶爾會替他寫專題，名聲會變高。交情太差的話，醜聞會更傷。'],
  fan:['他心情不好時會來打氣', '熟了以後，他心情低落時會跑來打氣。長大以後可能想當勇者。'],
  merc:['傭金打七折', '付錢就能請他一起出任務。變朋友以後，傭金打七折。'],
  rival2:['可以陪他出任務', '他是別家事務所的勇者。變朋友以後，可以一起出任務。'],
  villager:['可以陪他出任務', '變朋友以後，可以陪他一起出任務。每種職業能幫的忙不一樣。'] };

// ---------- 誰來發 ----------
const gvKey = o => typeof misKey === 'function' ? misKey(o) : String((o && o.n) || '').replace(/^[^：]*：/, ''), gvTxt = o => (typeof MIS_TXT !== 'undefined' && MIS_TXT[gvKey(o)]) || null;
const GV_NO = ['biz', 'bizK', 'vg', 'post', 'story', 'favor', 'rescue', 'defW', 'defB', 'ug', 'ag', 'rookie', 'duel', 'exam', 'po', 'gvNo'];
const gvEl = o => !!o && !!o.n && (vsBiz(o) || o.z >= 0 && o.reward > 0 && (!o.kind || o.kind === 'offer') && o.scout == null && !GV_NO.some(k => o[k] && !(k === 'post' && opN(o.post) && !opN(o.post).nw)));   // 哪些委託有個人在發：公會板、公會聽來的、第一件森林委託、強敵、魔王；據點的，認識那一區的人才算（§F3-發-據 opost.js）
const gvBoss = o => !!(o.boss || o.boss2), gvHard = o => gvBoss(o) || !!o.hard;
const gvIll = n => (n.sick || 0) > dk() || !!n.ill || !!n.far;   // 生病；前代病重、搬去後山住的也不出面
const gvCan = n => !!n && n.alive && !n.gone && !n.dark && !n.ret && !['rival', 'rival2', 'pupil', 'merchant'].includes(n.role) && n.id !== H().partner && !gvIll(n) && !(S.byeV && S.byeV.id === n.id);
const gvLists = () => { const h = H(); return [...(S.offers || []), ...(S.agTasks || []), ...(S.queue || []), ...(S.wantQ || []).map(x => x && x.o), h && h.mission, h && h.offMis && h.offMis.o]; };
const gvSet = (o, n) => { o.gv = n.id; o.gvN = n.name; };
function gvPick(o){ if (vsBiz(o)) return vsN(o.bizK); if (o.post) return opN(o.post); if (gvBoss(o)) return [npc('mayor'), npc('guild')].find(gvCan) || null;
  if ((o.hard || o.tier === 'hi') && gvCan(npc('gmaster'))) return npc('gmaster');   // §F3-發-長：有點危險的、困難的由公會長發（見過面以後）
  const job = GV_JOB[gvKey(o)] || [], used = new Set((S.offers || []).filter(x => x !== o && x.gv).map(x => x.gv)), last = n => n.gvAt ?? -1;
  if (gvGd(o) && !used.has('merboss') && gvCan(npc('merboss'))) { if ((gvTxt(o) || {}).c === '商人') o.gvM = 1; return npc('merboss'); }   // §F3-發-金：一批最多一件
  const all = S.npcs.filter(n => n.id !== 'gmaster' && n.id !== 'merboss' && gvCan(n) && !(n.role === 'fan' && (o.z > 1 || gvHard(o)))), own = all.filter(n => (job.includes(n.id) || job.includes(n.title)) && !used.has(n.id));
  const fr = all.filter(n => !used.has(n.id)), L = own.length ? own : fr.length ? fr : all; if (!L.length) return null;
  const lo = Math.min(...L.map(last)), n = pick(L.filter(x => last(x) === lo)); if (job.includes(n.id) || job.includes(n.title)) o.gvM = 1; return n; }
// 發的人現在是誰：長大換了位子的認名字找回本人；有職位的人退休，算接他位子的人
const gvFind = (id, nm) => opAll().find(n => n.id === id && n.name === nm) || S.npcs.find(n => n.id === id && n.alive && !n.gone && n.name === nm) || S.npcs.find(n => n.alive && !n.gone && n.name === nm && String(n.id).startsWith(id + '_')) || null;
function gvMark(o){ if (!gvEl(o) || o.gvX || !S.npcs) return; o.gvA = gvHard(o) ? GV_A.h : GV_A.n;
  if (!o.gv) { const n = gvPick(o); if (!n) return; gvSet(o, n); n.gvAt = dk(); return; }
  const me = gvFind(o.gv, o.gvN); if (me) { if (me.id !== o.gv) o.gv = me.id; return; }
  const seat = npc(o.gv), old = S.npcs.find(n => n.name === o.gvN && (n.id === o.gv || String(n.id).startsWith(o.gv + '_')));
  if (old && old.diedAt != null && (!old.gone || old.gone === 'dead')) o.gvD = 1;   // 他過世了：道謝說得小聲一點，不跳數字
  if (seat && seat.alive && !seat.gone) { o.gvP = o.gvN; o.gvM = 0; gvSet(o, seat); return; }   // 退休：接位子的人
  const mate = old && old.mate && npc(old.mate), nx = [mate, npc('mayor'), npc('guild')].find(n => n && n.id !== o.gv && gvCan(n));   // 過世、搬走：另一半 → 村長 → 公會櫃台
  o.gvP = o.gvN; o.gvM = 0; if (nx) gvSet(o, nx); else { o.gv = null; o.gvX = 1; } }
function gvSweep(){ if (!S || !H() || !S.npcs) return; gvLists().forEach(o => { if (o) gvMark(o); });
  const g = H().gen || S.gen; S.npcs.forEach(n => { if (n.alive && n.aff >= 50) n.frG = g; });   // 已經是朋友的記起來，掉下去再回來不會再說一次
  if (!S.gvQ || !S.gvQ.length || GVP) return; const h = H(), hurt = h.act === 'bed' || h.bedDays > 0 || h.hw || carryOn(); if (hurt) { S.gvQ = S.gvQ.map(e => e.lose ? e.p : e).filter(Boolean); S.gvQ.forEach(e => { e.bed = 1; }); }   // 受傷了：不在村口等，改成探病時說
  S.gvQ = S.gvQ.map(e => e.lose && e.p && dk() - e.wk > 1 ? e.p : e);   // 沒做完的過期了，先收著的道謝還沒過期就留著
  const L = S.gvQ; S.gvQ = L.filter(e => e.g === g && (e.bed ? hurt : dk() - e.wk <= (e.lose ? 1 : GV_KEEP))); L.forEach(e => { if (!S.gvQ.includes(e) && e.g === g) gvFr(e); }); }
// 「變成朋友了」等道謝演完才說；沒演到的在這裡補一行紀錄
function gvFr(e){ if (!e.fr || e.hide || e.fd) return; e.fd = 1; gvQuiet(() => ev('good', '朋友', `${H().name}和${e.nm}變成朋友了`)); }

// ---------- 委託上寫的（委託頁、出發前怎麼排：pages7.js questListView、cards.js ckMis） ----------
const gvNew = () => (S.gen || 1) === 1 && S.day < 1 && typeof paceTut === 'function' && paceTut();   // 有教學的第一個月：只寫名字，不寫交情
const gvWho = o => { if (!gvEl(o)) return null; gvMark(o); return o.gv ? npc(o.gv) : null; };
function gvSay(o){ const W = vsOwn(o); if (W) return W.sp[o.ag] || pick2(W.ask, o.id); if (o.post && !o.gvP && OP_SAY[gvKey(o)]) return OP_SAY[gvKey(o)]; const T = gvTxt(o); if (T && gvIsGm(o) && !gvBoss(o) && !o.gvP) return `${gvGmAsk(o)}${gvC(o, T)}說：『${T.b}』`; if (o.gvP) return `${o.gvP}之前交代的事，再麻煩你們了。`; if (T) return o.gvM ? T.b : `${gvC(o, T)}託我來拜託你們：『${T.b}』`; if (gvIsGm(o) && !gvBoss(o)) return gvGmAsk(o); return pick2(o.gv === 'merboss' ? GV_GD.ask : gvBoss(o) ? GV_ASK.boss : o.hard ? GV_ASK.h : GV_ASK.n, o.id); }
const gvC = (o, T) => T.c === '村長' ? '海邊村子的村長' : `一位${T.c}`, pick2 = (L, k) => L[Math.abs(Math.round(+k || 0)) % L.length];   // 同一件每次打開都是同一句
function gvThx(o){ const W = vsOwn(o); if (W) return pick(W.thx); if (o.post && !o.gvP && opN(o.post)) return pick(OPP[o.post].thx); const T = gvTxt(o); if (o.gvD) return `${o.gvP}要是知道了，一定會很高興。謝謝你。`; if (gvIsGm(o) && !gvBoss(o)) return pick(GV_GM.thx); if (o.gvP || !T) return pick(o.gv === 'merboss' ? GV_GD.thx : GV_THX); return o.gvM ? pick(typeof inqThanks === 'function' ? inqThanks(o, T.t) : T.t) : `謝謝你！${gvC(o, T)}要我跟你說：『${pick(typeof inqThanks === 'function' ? inqThanks(o, T.t) : T.t)}』`; }

// 叫他回來之前先寫清楚會扣多少（sim.js 任務頁、life.js 點他叫撤退；他自己問要不要放棄的照打輸算：ui.js optBx、sim.js 回來報告）
const gvQuitTx = (o, k = 'quit') => { const n = o && !o.gvNl && gvWho(o); return n && n.alive && !gvNew() ? `，和${n.name}的交情 −${GV_L[k]}` : ''; };

// ---------- 做完了：交情當下就加，道謝等他走進村口 ----------
const gvQuiet = f => { const q = VC_Q; VC_Q = 1; try { f(); } finally { VC_Q = q; } };   // 訊息裡有村民的名字，但不要叫他跑到勇者旁邊
function gvPaid(o){ try { const n = gvWho(o), h = H(); if (!n || !n.alive || !h) return;
  const g = h.gen || S.gen, b = n.aff; o.gvF0 = b >= 50 ? 1 : 0; n.aff = clamp(b + (o.gvA || GV_A.n), 0, 100); n.gvD = S.day; n.gvG = g; const v = Math.round(n.aff - b), up = b < 50 && n.aff >= 50 && n.id !== h.partner, fr = up && n.frG !== g;
  if (b < 50 && n.aff >= 50) wishHook('friend'); if (fr) { n.frG = g; logLife(`和${n.name}成為朋友`); }
  const live = !offline, here = o.comp === n.id, ill = gvIll(n), thx = live ? gvThx(o) : '', hide = gvNew();
  const line = () => gvQuiet(() => { ev('good', '交情', hide ? `${h.name}幫了${n.name}的忙` : `${h.name}幫了${n.name}的忙，交情${v ? ` +${v}` : '已經滿了'}${fr && (!live || here || ill) ? '，兩個人變成朋友了' : ''}`); if (live && here) ev('good', '道謝', `回來的路上，${n.name}說：「${thx}」`); else if (live && ill) ev('good', '道謝', `${n.name}在家養病，託人帶話：「${thx}」`); });
  if (!live) { line(); return; } setTimeout(line, 0);   // 排在「委託完成」那行後面
  const it = gvIt(o);
  if (n.role === 'post' || vsRole(n)) { opPush(n, { v, fr:fr ? 1 : 0, t:thx, hide:hide ? 1 : 0, it }); return; }   // §F3-發-據：不去村口，等他路過據點
  if (here || ill) return; const Q = S.gvQ = S.gvQ || [], e = Q.find(x => x.id === n.id && x.g === g);
  if (e) { e.it = (e.lose ? [] : e.it || []).concat(it).slice(-4); e.v = (e.lose ? 0 : e.v) + v; e.fr = e.fr || (fr ? 1 : 0); e.fd = 0; e.t = thx; e.wk = dk(); e.lose = 0; e.p = null; e.hide = hide ? 1 : 0; } else Q.push({ id:n.id, nm:n.name, v, fr:fr ? 1 : 0, t:thx, wk:dk(), g, hide:hide ? 1 : 0, q:o.gvD ? 1 : 0, it });
  S.welcome = null; } catch (e) { console.error(e); } }   // 有人要道謝，小皮那天就不來迎接

// 沒做完：交情當下就扣；沒受傷的話，那個人一樣在村口等，說一句、跳出扣了多少（sim.js 打輸那段、tmQuitDone）
//   P：打輸結算前先記的（誰發的、那時多熟、誰陪著去）；mute：有人沒救回來、被別人救走，只寫紀錄，不出來說
const gvPre = o => { const n = o && o.gvNl ? null : gvWho(o); return n ? { id:n.id, aff:n.aff, comp:o.comp || null } : null; };
function gvFail(o, k, P = gvPre(o), mute, one){ try { const n = P && npc(P.id), h = H(); if (!n || !n.alive || n.gone || !h) return;   // 他自己跟著去、沒能回來：不扣也不說
  const g = h.gen || S.gen, b = n.aff; n.aff = clamp(Math.min(b, P.aff - GV_L[k]), 0, 100); const v = Math.round(n.aff - b), hide = gvNew();   // 陪去受傷已經扣過的不再扣一次
  const Q = S.gvQ = S.gvQ || [], e = Q.find(x => x.id === n.id && x.g === g); if (e && e.fr) { if (n.aff >= 50) gvFr(e); else n.frG = 0; e.fr = 0; } else if (e && e.p && n.aff < 50) n.frG = 0;
  const line = () => gvQuiet(() => ev('warn', '交情', `沒幫上${n.name}的忙${hide || !v ? '' : `，交情 −${-v}`}`)); if (one) evtAdd(hide || !v ? `沒幫上${n.name}的忙` : `跟${n.name}交情 −${-v}`); /* §D4-2f：接在受傷、失敗那一條後面 */ else if (offline) line(); else setTimeout(line, 0); if (offline) return;
  if (n.role === 'post' || vsRole(n)) { if (!mute) opPush(n, { v, lose:1, t:pick(GV_OWN[n.role][k]), hide:hide ? 1 : 0 }); return; }
  const cd = P.comp && npc(P.comp); if (mute || P.comp === n.id || cd && !cd.alive || gvIll(n) || heroMapRaw(h) === 'vil' /* 他已經在村子裡：不用等他走進來 */) return;
  const x = { id:n.id, nm:n.name, v:v + (e && e.lose ? e.v : 0), fr:0, t:pick((GV_OWN[n.role] || GV_SAD)[k]), wk:dk(), g, hide:hide ? 1 : 0, q:0, lose:1, p:e ? e.lose ? e.p : e : null };   // 前面那件的道謝先收著：說的話和數字只照最後一件
  S.gvQ = Q.filter(y => y !== e).concat(x); S.welcome = null; } catch (e) { console.error(e); } }

// ---------- 把東西交過去（方絢 1/2）：他先說完 → 東西從他手上到委託人手上 → 委託人舉起來道謝。據點、伯爵、灰鼠共用 ----------
//   it＝要交的東西 [['q', 圖名], ['m', 素材], ['s', 圖名]]；掃蕩、送水、修繩、點燈、找牛、撈網沒有東西可以交，跳過
function gvIt(o){ if (!o || !['col', 'back', 'find', 'gather'].includes(o.qt)) return []; const k = qPic(o); if (k) return [['q', k]]; const K = skOf(o); return K.m ? [['m', K.m]] : K.k ? [['s', K.k]] : []; }
const gvItIm = ([t, k]) => { try { return t === 'q' ? qSpr(k) : t === 'm' ? gathImg(k) : skSpr(k); } catch (e) { return null; } };
const gvT0 = e => e && !e.lose && e.it && e.it.length ? 700 + e.it.length * 350 : 0, GV_HD = 620;   // 交東西要多久；一樣飛多久
function gvHand(e, c, hx, hy, nx, ny, T1){ const T0 = gvT0(e); if (!T0 || c > T1) return; e.it.forEach((x, i) => { const im = gvItIm(x), k = clamp((c - 250 - i * 350) / GV_HD, 0, 1); if (!im) return; if (k > 0 && !(e.sx > i)) { e.sx = i + 1; SFX('pick_mat'); } const s = im.width > 16 ? 16 / im.width : 1, w = im.width * s, h = im.height * s, d = nx < hx ? -1 : 1, x0 = hx + d * 9, y0 = hy - 10, up = c > T0 ? clamp((c - T0) / 200, 0, 1) : 0, x1 = nx - d * 7, y1 = ny - 10 - 16 * up - i * (h - 1);
    ctx.drawImage(im, Math.round(x0 + (x1 - x0) * k - w / 2), Math.round(y0 + (y1 - y0) * k - Math.sin(k * Math.PI) * 10 - h), w, h); }); if (c > T0) qSpark(nx - (nx < hx ? -1 : 1) * 7, ny - 32, 11); }
const gvArm = (e, c, T1) => !e || e.lose || !gvT0(e) ? null : c > T1 ? null : c > gvT0(e) ? { armF:'up', expr:'happy' } : { armF:'out' };   // 委託人的手

// ---------- 村口道謝 ----------
let GVP = null;                   // 正在道謝：{ L:這次一起等的（最多兩位）, i:第幾位, c:他說了多久（毫秒）, at }
const GVX = new Map();            // 等的人站在哪
let GVO = [];                     // 晚上說完，走到馬車站門口才淡掉（別人都回家了，不能一下不見）
const gvOk = e => { const n = gvFind(e.id, e.nm), hr = hourOf(); return !!n && !e.bed && !gvIll(n) && !gmAway(e.id) && hr >= 7 && hr < (n.role === 'fan' ? 19 : 22) && !(S.byeV && S.byeV.id === n.id); };   // 大人等到晚上 10 點，小皮等到 7 點
const gvUp = () => { const h = H(); return !offline && !!h && !(h.act === 'bed' || h.bedDays > 0 || h.hw || carryOn() || ['dead', 'retired', 'left', 'dying'].includes(h.act)); };
let GV_IN = 0;                    // 正在問「誰在別的演出裡」：這時不把自己算進去，才不會繞圈
const gvElse = () => { GV_IN = 1; try { return guestIds(); } finally { GV_IN = 0; } };
function gvReady(){ if (GVP) return GVP.L; if (GV_IN || !gvUp() || !S.gvQ || !S.gvQ.length) return []; const L = S.gvQ.filter(gvOk); if (!L.length) return L; const g = gvElse(); return L.filter(e => !g.includes(gvFind(e.id, e.nm).id)).slice(0, 2); }
const gvWill = () => (S.gvQ || []).some(e => { const n = gvFind(e.id, e.nm); return !e.bed && n && !gvIll(n) && !gmAway(e.id); });   // 今天有人會在村口等他（小皮就不用來迎接）
const gvNear = () => heroMapRaw(H()) === 'vil' && !V.inside && !V.exiting && (V.t || 0) === 0 && V.x != null && Math.abs(V.x - VD.gate) < 60;
function gvWait(){ if (!S || !H()) return []; const L = gvReady(); if (!L.length || GVP) return L; return heroMap(H()) !== 'vil' || gvNear() && TURN && TURN.gate && TURN.ph !== 'bag' && TURN.ph !== 'wait' ? L : []; }   // 他還在外面，或剛走進村口
const gvIds = () => GV_IN ? [] : gvWait().map(e => (gvFind(e.id, e.nm) || {}).id).concat(GVO.map(x => x.id)).filter(Boolean);
const gvHold = () => !GV_IN && !offline && !!S && !!S.gvQ && (!!GVP || !!TURN && S.gvQ.length > 0 && gvWait().length > 0 && gvNear());   // 道謝說完以前，別的村民先不過來、不說話（turn.js turnNpc）
   // 這幾位另外畫，平常站的那個收起來（map.js guestIds）
function gvBack(id){ const x = GVX.get(id); GVX.delete(id); if (x && hourOf() >= (GMP[id] ? id === 'gmaster' ? 21.5 : GM_END : 18.8) /* 公會長、金老闆比較晚回去：先走回自己門口，不能淡掉又站在門口 */) { GVO.push({ id, x:x.x, y:V_WALK, c:0, at:performance.now() }); return; } if (x) vilPos.set(id, { v:177, x:x.x, tx:x.x, y:V_WALK, ty:V_WALK, t:0, w:.6 }); }   // 說完從站的地方自己走回去
function gvDone(L){ S.gvQ = (S.gvQ || []).filter(e => !L.includes(e)); L.forEach(gvFr); save(); }   // 說完了才從名單拿掉：說到一半關掉重開，下次回來再說
function gvEnd(){ if (GVP) gvDone(GVP.L); GVP = null; [...GVX.keys()].forEach(gvBack); }
const GV_POP = 1500;   // 跳「♥ +8」多久（據點、伯爵、灰鼠共用）
const gvLen = e => { const n = [...e.t].length; return tonePlan(e.t, null, { cap:1600 }).ms + Math.max(BUB_HOME.min, BUB_HOME.base + n * BUB_HOME.ch); };   // 字跑完再停一下，跟勇者回村說話同一套（方絢 12/26「等待時間太久」）
const gvBusy = () => !!GVP;
function gvOff(now){ GVO = GVO.filter(p => { const n = npc(p.id); if (!n || heroMap(H()) !== 'vil') return false; const dt = Math.min(.1, (now - p.at) / 1000); p.at = now; p.c += dt; p.x -= 34 * dt; p.y = Math.max(V_DOOR, p.y - 20 * dt); const lf = p.x - (VD.gate - 98); ctx.globalAlpha = clamp(lf / 14, 0, 1); drawSprite(ctx, n, p.x, p.y, false, now, { moving:true, left:true }); ctx.globalAlpha = 1; f9UmbIf(n, p.x, p.y, now, true, false); return lf > 0; }); }   // 走裡面那條線，進馬車站的門
function gvAway(){ if (!GVP && !GVO.length && !GVX.size || heroMap(H()) === 'vil') return; if (GVP) gvEnd(); GVO = []; GVX.clear(); }   // §K-順：他走到野外、村子不畫的時候，把村口沒收完的收掉，下次回來才不會接著上次的
function gvDraw(now){ gvOff(now); if (GVP && (!gvUp() || !gvNear())) gvEnd(); const L = gvWait(); if (!L.length) { if (GVX.size) gvEnd(); return; }
  const near = gvNear(); let set = true;
  L.forEach((e, i) => { const n = gvFind(e.id, e.nm); if (!n) return; const tx = VD.gate - 24 - i * 22;   // 站在路上、村子那一側：他從右邊走進來，馬跟在他右邊，不會疊在一起
    let p = GVX.get(n.id);
    if (!p) { const q = vilPos.get(n.id), by = near && q && !q.in && !q.cl && (q.t || 0) === 0 && Math.abs(q.x - tx) < 120, st = !near || V.homeAt > 0 && now - V.homeAt < 500;   /* 他剛踏進村口：人早就站好在等，不能這時候才冒出來 */ p = { x:st ? tx : by ? q.x : tx - 60, a:st || by ? 1 : 0, at:now }; GVX.set(n.id, p); }
    const dt = Math.min(.1, (now - p.at) / 1000); p.at = now; p.a = Math.min(1, p.a + dt * 3); const d = tx - p.x, go = Math.abs(d) > 1; if (go) { p.x += clamp(d, -50 * dt, 50 * dt); set = false; }
    ctx.globalAlpha = p.a; drawSprite(ctx, n, p.x, V_WALK, false, now, Object.assign({ moving:go, left:go ? d < 0 : false }, GVP && GVP.L[GVP.i] === e && !go ? gvArm(e, GVP.c, gvT0(e) + gvLen(e)) : null)); ctx.globalAlpha = 1; f9UmbIf(n, p.x, V_WALK, now, go, true); });
  if (!near || !TURN) return; if (TURN.ph === 'npc') TURN.q = 0;   /* 勇者還在說的那一步不能歸零：會一直等到 24 秒才輪到村民 */ const hold = !!S.q || !!document.querySelector('#mission.on') || document.hidden;
  if (!GVP) { if (hold || !set || TURN.ph !== 'npc' || BUB.cur) return; GVP = { L:L.slice(), i:0, c:0, at:now }; TURN.gv = 1; }   // 他說完了才輪到
  const P = GVP, dt = Math.min(100, now - P.at); P.at = now; if (hold) return; P.c += dt; const e = P.L[P.i], n = gvFind(e.id, e.nm), nx = () => { gvDone([e]); P.i++; P.c = 0; if (P.i >= P.L.length) gvEnd(); };
  if (!n) { nx(); return; } const p = GVX.get(n.id), x = p ? p.x : VD.gate - 24, T0 = gvT0(e), T1 = T0 + gvLen(e), pop = !e.hide && !e.q && !!e.v, T2 = T1 + (pop ? GV_POP : 0), T3 = T2 + (e.fr && !e.hide && !e.q ? 2400 : 0);
  gvHand(e, P.c, V.x, V_WALK, x, V_WALK, T1); if (P.c < T0) { /* 交東西 */ } else if (P.c < T1) pxSay(x, V_WALK - (T0 ? 48 : 34), e.t);
  else if (P.c < T2) { if (!e.s) { e.s = 1; SFX(e.v > 0 ? 'ui_pick' : 'ui_no', { v:.5 }); } f3Top(() => llPlate(n.name, e.v, x, V_WALK - 34, P.c - T1, GV_POP)); }
  else if (P.c < T3) { pxSay(x, V_WALK - 34, '我們是朋友了！以後有事找我。'); if (!e.s2) { e.s2 = 1; toast(`和${n.name}變成朋友了${gvPk(n)}`); gvFr(e); } }
  else nx(); }
// 受傷躺著：來探病的人順便道謝，其他人只留紀錄（sim.js friendVisit）
function gvVisit(ids){ if (!(S.gvQ || []).length) return; const L = S.gvQ; S.gvQ = []; if (offline) return; L.forEach(e => { if (ids.includes(e.id)) gvQuiet(() => ev('good', '道謝', `${e.nm}來探病，說：「${e.t}」`)); gvFr(e); }); }

// ---------- 人物小卡 ----------
const gvPerk = n => n.role === 'elder' ? ['可以陪他出任務', '他當過勇者。交情到 30 就願意一起出任務，會自己出手打。'] : n.role === 'villager' && n.pw >= .1 ? [GV_PERK.villager[0], `變朋友以後，可以陪他一起出任務，${compFights(n) ? '會自己出手打' : compBuffTxt(n)}。`] : GV_PERK[n.role] || ['', ''];
const gvPk = n => n.role === 'elder' || !gvPerk(n)[0] ? '' : `：${gvPerk(n)[0].split('，')[0]}`;   // 前代 30 就能一起去，到 50 不用再說一次
const gvLeft = (n, m) => Math.max(1, Math.ceil(m - n.aff));
function gvCard(n){ const h = H(); if (n.dark || n.role === 'rival' || n.id === h.partner || n.role === 'pupil') return ''; const [s, d] = gvPerk(n), o = [...(S.offers || []), ...(S.agTasks || [])].find(x => x.gv === n.id && gvEl(x)), el = n.role === 'elder', m = el && n.aff < 30 ? 30 : 50, fr = n.aff >= 50, w = clamp(n.aff / m * 100, 0, 100);
  return `<div class="gvc"><div class="gvcn"><b>${fr ? '已經是朋友' : `再 ${gvLeft(n, m)} 點${m === 30 ? '願意一起出任務' : '變成朋友'}`}</b>${d ? `<button class="gvq"${TIPA('問號', '變朋友的好處', d)} aria-label="變朋友的好處">${IC('問號', 2)}</button>` : ''}</div>${fr ? '' : `<div class="gvm"><i style="width:${w}%"></i></div>`}${s && !(el && m === 30) ? `<small>${fr || el ? '好處' : '變朋友後'}：${esc(s)}</small>` : ''}${o ? `<button class="pb gvgo" data-gvgo="${n.id}">${IC('任務', 2)}<b>有事想拜託</b></button>` : ''}</div>`; }
function gvBind(root, close){ root.querySelectorAll('[data-gvgo]').forEach(b => b.onclick = e => { e.stopPropagation(); const o = [...(S.offers || []), ...(S.agTasks || [])].find(x => x.gv === b.dataset.gvgo && gvEl(x)); close(); if (!o) return; openSheet('quest', 'offer'); openMission(o); }); }

// ---------- 每隔一下看一次：新貼的委託補上是誰發的、換人接手、第一次的說明 ----------
function gvTeach(){ if (S.gvTut || offline || !paceTut() || dk() < 4 || !featOn('ppl')) return; if ((S.gen || 1) > 1) { S.gvTut = 1; return; }
  if (S.q || S.tut.fk || S.tut.line || S.bq || tutCur || popBusy() || turnBusy() || GVP || typeof LFE !== 'undefined' && LFE || typeof DR !== 'undefined' && DR || typeof GWIN !== 'undefined' && GWIN || document.querySelector('#mission.on, #end.on, #dying.on, #evp.on, #thea')) return;
  const at = sheetT === 'quest' && (S.offers || []).some(o => gvWho(o)), late = dk() >= 7 && !sheetT && heroMap(H()) === 'vil' && hourOf() >= 8 && hourOf() < 20; if (!at && !late) return;
  S.gvTut = 1; save(); flipCard(IC('心情', 5), '是誰拜託的', ['每件委託都寫著是誰拜託的。幫他完成，勇者就會跟他越來越熟。']); }
setInterval(() => { try { if (!S || !H() || offline) return; gvSweep(); gvTeach(); } catch (e) { console.error(e); } }, 700);
// 村口那個人在說話、跳交情牌子時，他頭上的「？」先收起來，不蓋住那句（bubq.js bqHide；sc＝tfBusy 在問，不能算停住）
{ const b0 = bqHide; bqHide = function(sc){ return !sc && !!GVP || b0(sc); }; }
