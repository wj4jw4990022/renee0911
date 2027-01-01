// §A3-10　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · vcard.js：v21.55（開發者 12/13 選乙、「依建議」，草圖 docs/草圖/草圖_旅館廣場民宅小卡.jpg「可以」）
// 點旅館、廣場、民宅：小卡上面一小格畫面、下面列出現在有誰、在做什麼；點人聊一句，有事的人才多一顆黃色按鈕。
// 三個地方加起來一週最多一件有事：不跳出來、不理也不扣分，那棟房子上面一個小黃點，過了自己消失。
// S.vg＝{ wk 這是哪一週, inn 旅館的客人, pz 廣場的路人, ev 這週的那件事 }
'use strict';
const VC_CL = ['#8a3a3a', '#8a5a3a', '#4a8a8a', '#c85a8c', '#6eaa5a', '#59a8ff', '#7a6ac0', '#d8a02e'];
const VC_M = ['阿克', '阿丹', '阿勞', '阿漢', '阿傑', '阿托', '阿賽', '阿提'], VC_F = ['小蘇', '小安', '小瑪', '小露', '小艾', '小珊', '小娜', '小蔻'];   // v22.02 命名：阿／小＋洋名一個字
// 旅館客人：f 外地的勇者、m 旅行商人、t 旅客。d 白天在做什麼、e 晚上在做什麼、s 點他說的話
const VC_G = {
  f:{ t:'外地的勇者', d:['在擦自己的劍', '在吃第三份早餐', '在練握拳'], e:['在喝一杯', '在跟老闆聊路上的怪'],
    s:['你們村子的床比野外的石頭軟多了。', '我從很遠的地方走來的。鞋底都磨平了。', '聽說這裡有個很會帶勇者的經紀人。……就是你喔？'] },
  m:{ t:'旅行商人', d:['在清點貨物', '在算帳，算了三遍'], e:['在喝熱湯', '在看明天要走的路'],
    s:['王都的麵包又漲價了。這裡的還沒，真好。', '做生意就是走路。走路就是做生意。', '我上次來，你也長這樣。長生族真省衣服。'] },
  t:{ t:'旅客', d:['在看地圖，拿反了', '在晒襪子'], e:['在寫信回家', '在揉眼睛'],
    s:['本來只想住一晚，結果湯太好喝了。', '隔壁床的人會說夢話。昨天他在夢裡賣魚。', '這裡晚上好安靜。我家旁邊是鐵匠鋪。'] } };
// 廣場路人：fan 粉絲、kid 帶小孩的村民、old 老人家
const VC_P = {
  fan:{ t:'粉絲', w:['在等你們家的勇者經過', '在練習怎麼跟勇者打招呼'], s:['{h}今天會來嗎？我等一下再走好了。', '我有{h}的剪報，從第一張開始留的！'] },
  kid:{ t:'帶小孩的旅人', w:['帶小孩來看噴水池', '在看小孩追鴿子'], s:['他說長大要當勇者。昨天說要當鴿子。', '小孩跑得好快，我用走的追。'] },
  old:{ t:'散步的老人家', w:['在噴水池邊晒太陽', '在餵鴿子'], s:['年輕人走路都好快。……你也算年輕人嗎？', '這個水聲我聽了好多年，聽不膩。'] } };
{ const O = VC_P.old, L = O.s, W = L.map(x => x.includes('水聲') ? '噴水池一結冰，村子就安靜了。等它化開，春天就到了。' : x); Object.defineProperty(O, 's', { get(){ return ftIce() ? W : L; } }); }   // 冬天結冰沒有水聲
const VC_RET = ['你還是老樣子，真好。我看到你，就覺得日子沒有過那麼快。', '以前天天喊累，現在不用早起，反而天沒亮就醒了。', '新來的那個做得還可以。……還可以而已喔。'];
const VC_SIT = ['（你陪他坐了一會。他把以前的事又說了一遍，這次多了一隻鵝。）', '（你們沒說幾句話，茶喝了兩杯。走的時候他說：「明天也可以來。」）', '（他翻出一張舊報紙，上面有你們事務所剛開張的樣子。他說：「你看，你都沒變。」）'];
const vcFill = t => String(t).replace(/\{h\}/g, H().name);
const vcSleepT = () => { const x = hourOf(); return x >= 22.5 || x < 6.5; };
const vcDay = () => { const x = hourOf(); return x >= 9 && x < 18; };
const vcWet = () => ['rain', 'storm', 'snow'].includes(S.weather);
// §A3-10-約 今晚已經約了過招、去朋友家吃飯（早上約的先記在 lzWant，傍晚才變成 S.lz，兩個都要看）：別的事都讓路（I2-10h）
const tvBook = h => { const ok = x => !!x && x.day === dk() && !x.done && (!!x.vs || x.k === 'eat'); return !!h && (ok(h.lzWant) || ok(S.lz)); };
// 今晚已經有別的安排（比腕力、酒館幫忙、請客、洗碗、套圈圈、他有話要說、故事館）：不能再約
const vcFull = h => tvNight(h) || G5GO === dk() || !!(S.lz && S.lz.day === dk() && !S.lz.done && S.lz.g5) || CKB.eve() || vbEveIn();
// 今晚收工後能不能約他：他會真的走過去（借 map.js LZ 休閒），22 點結束才有結果
function vcTonight(){ const h = H(), z = S.lz && S.lz.day === dk() ? S.lz : null; try { return !!h && !S.agOut && hourOf() < 20.5 && ['idle', 'home', 'rest', 'hunt'].includes(h.act) && !h.campOut && !(h.bedDays > 0) && !(h.date && h.date.day === dk()) && !(h.lzWant && h.lzWant.day === dk()) && !bigAny() && !(S.bq) && !vcFull(h) && !(h.act === 'hunt' && h.ot && h.ot.d === dk()) /* 已經留在外面加班：今晚不回來了 */ && tourRound() < 0 && !(z && (z.done || z.with || z.dm || z.k === 'boss' || z.k === 'date')); } catch (e) { return false; } }
function vcGo(o){ const h = H(), w = { day:dk(), asked:1, ...o }; if (S.lz && S.lz.day === dk() && !S.lz.done) { S.lz = { ...w }; } else h.lzWant = w; }
const vcSlot = i => VSLOTS.find(b => b.k === 'house' && b.i === i) || VSLOTS.find(b => b.k === 'house');
function vcEatDoor(){ const b = vcSlot(S.lz ? S.lz.hs : 0); VD.house = b.door; VT.house = b.t; return ['house', 1]; }
let VC_Q = 0;   // 1＝這句訊息裡有村民的名字，但他不用跑來勇者旁邊
function vcEv(k, tag, t){ VC_Q = 1; try { ev(k, tag, t); } finally { VC_Q = 0; } }
// 約好的那晚結束（map.js lzSettle，22 點）
function vcSettle(h, z){ if (S.vg) S.vg.go = null;
  if (z.k === 'eat') { adj('sta', 3); affAdd(z.id, 5); adj('mood', 5); adj('stress', -5); vcEv('good', '人情', `${h.name}在${z.nm}家吃了一頓飯，兩個人聊到很晚`); return; }
  const w = rand(.9, 1.1) >= z.vs.p; adj('sta', -6); gainExp(expNeed(h.lv) * (w ? .03 : .05) / BAL_EXP); if (w) { adj('mood', 4); addFame(3); } vcEv('good', '過招', w ? `${h.name}跟外地來的${z.vs.n}過了兩招，贏了` : `${h.name}跟外地來的${z.vs.n}過了兩招，輸了半招，學到一點東西`); }

// ---------- 民宅住誰：固定住同一間；夫妻、孩子住一起；開店的住自己店裡 ----------
const VC_NH = ['rival', 'rival2'], VC_OWN = { pupil:'office', priest:'temple', mayor:'mayor', tavern:'tavern', merc:'guild', gmaster:'guild', merboss:'station' /* 晚上坐車回王都 */ };   // 有自己地方住的，晚上回自己那裡，不住民宅
const vcLives = n => n.alive && !n.dark && !VC_NH.includes(n.role) && !VC_OWN[n.role] && !(H() && n.id === H().partner && H().married);
// 晚上走回哪一棟、在第幾層（map.js vSch）；vcHost＝今晚請勇者吃飯的那位，早一點回家煮飯
function vcDoor(n, HS, i){ const o = H() && n.id === H().partner && H().married ? 'home' : VC_OWN[n.role], b = !o && HS[(n.hs ?? i) % HS.length]; return o ? { door:VD[o] + ((i % 3) - 1) * 4, t:VT[o] || 0 } : { door:b.door + ((i % 3) - 1) * 4, t:b.t }; }
const vcHost = n => { const G = S.vg, e = G && G.wk === dk() && G.ev; return (!!e && e.k === 'eat' && !e.done && e.who === n.id) || (S.lz && S.lz.day === dk() && S.lz.k === 'eat' && S.lz.id === n.id); };
const vcShops = () => S.npcs.filter(n => n.alive && n.shop).slice(0, 4);
const vcPar = n => { const m = /^(.+)家的孩子$/.exec(n.title || ''); return m ? S.npcs.find(x => x.alive && x.name === m[1]) : null; };
function vcHomes(){
  const N = VSLOTS.filter(b => b.k === 'house').length, sh = vcShops(), free = [...Array(N).keys()].filter(i => !sh[i]), L = S.npcs.filter(vcLives);
  L.forEach(n => { const k = sh.indexOf(n); if (k >= 0 && k < N) n.hs = k; else if (n.hs == null || n.hs >= N || (free.length && !free.includes(n.hs) && !(n.wed && n.mate && sh.some(x => x.id === n.mate)))) n.hs = null; });
  const put = n => { if (n.hs != null) return; const m = n.wed && n.mate && L.find(x => x.id === n.mate && x.hs != null), p = vcPar(n);
    if (m) { n.hs = m.hs; return; } if (p && p.hs != null) { n.hs = p.hs; return; }
    const F = free.length ? free : [...Array(N).keys()]; n.hs = F.slice().sort((a, b) => L.filter(x => x.hs === a).length - L.filter(x => x.hs === b).length)[0] ?? 0; };
  L.forEach(put);
  L.forEach(n => { const m = n.wed && n.mate && L.find(x => x.id === n.mate); if (m && m.hs !== n.hs && n.id < m.id) { if (sh.includes(m)) n.hs = m.hs; else m.hs = n.hs; } }); }
// 退休的熟面孔（交情 25 以上、最近的兩位）：id 尾巴是退休的月份，年紀照著加上去
function vcRet(){ const N = VSLOTS.filter(b => b.k === 'house').length, sh = vcShops(), free = [...Array(N).keys()].filter(i => !sh[i]); if (!free.length) return [];
  return S.npcs.filter(n => n.gone === 'retired' && !n.alive && !n.dark && !['rival', 'rival2'].includes(n.role) && n.aff >= 25).map(n => { const d = +String(n.id).split('_').pop() || S.day; return { n, d, age:n.age + (S.day - d) * LIFE_K / 12 }; })
    .filter(x => x.age < 85).sort((a, b) => b.d - a.d).slice(0, 2).map(x => ({ ...x.n, age:x.age, hs:free.includes(x.n.hs) ? x.n.hs : free[x.d % free.length], ret:1, role:'ret', seed:x.n.seed ?? x.n.id, title:/^退休/.test(x.n.title || '') ? x.n.title : `退休的${x.n.title}` })); }
function vcKids(i){ return S.npcs.filter(a => a.alive && a.hs === i && a.kids && a.kidsAt != null && !a.kidGrown && (!a.mate || a.id < a.mate)).map(a => { const age = (S.day - a.kidsAt) * LIFE_K / 12, kb = a.kidBack;
  return { seed:'kid' + a.id, id:'kid' + a.id, name:kb ? kb.name : '小孩', sex:kb ? kb.sex : 'm', age, _cloth:'#f7c94a', title:`${a.name}的小孩`, kid:1 }; }); }

// ---------- 每週換一次：客人來來去去、最多一件事 ----------
function vcNames(){ const u = S.npcs.map(n => n.name).concat(H().name, ((S.vg || {}).inn || []).map(g => g.n), ((S.vg || {}).pz || []).map(g => g.n)); return sx => { const L = (sx === 'f' ? VC_F : VC_M).filter(x => !u.includes(x)), n = pick(L.length ? L : sx === 'f' ? VC_F : VC_M); u.push(n); return n; }; }
let vcAt = 0;
function vcWeek(){
  if (offline || !S || !H() || !S.npcs) return; const now = performance.now(); if (S.vg && S.vg.wk === dk() && now - vcAt < 2000) return; vcAt = now;
  vcHomes(); if (S.vg && S.vg.wk === dk()) return;
  const G = S.vg = S.vg || { inn:[], pz:[] }, nm = vcNames(), mk = k => { const sex = chance(.5) ? 'f' : 'm', n = nm(sex); return { k, n, sex, age:k === 'old' ? ri(66, 76) : k === 'm' ? ri(34, 52) : ri(20, 38), cl:pick(VC_CL), a:ri(0, 5) }; };
  if (G.go) { sysSee(`（${H().name}那晚沒能去${G.go.t}，改天再說）`); G.go = null; }
  G.wk = dk(); G.ev = null; S.offers = (S.offers || []).filter(o => !o.vg || o.until > S.day);
  const tour = tourYear(curY()) && S.day % 12 >= 8 && S.day % 12 <= 9;   // 大會前後，外地的高手住進來
  G.inn = G.inn.filter(g => g.until > dk()); const want = tour ? 4 : ri(2, 4);
  while (G.inn.length < want) G.inn.push({ ...mk(tour && chance(.7) ? 'f' : pick(['f', 'm', 'm', 't', 't'])), until:dk() + ri(1, 3) });
  G.pz = [mk(S.fame > 60 && chance(.5) ? 'fan' : pick(['kid', 'old']))]; if (chance(.5)) G.pz.push(mk(G.pz[0].k === 'kid' ? 'old' : 'kid'));
  const sit = (S.byeT || []).some(T => T.id === 'sit'); if (S.day >= 3 && chance(sit ? .7 : .4)) vcEvent(G); }
function vcEvent(G){ const h = H(), C = [], g = k => G.inn.findIndex(x => x.k === k);
  if (g('f') >= 0) C.push({ at:'inn', k:'spar', who:g('f'), p:rand(.8, 1.2) });
  if (g('m') >= 0) { const mz = Math.min(6, Math.max(0, topZ()) + 1), it = pick(featOn('up') ? ['mat', 'mat3', 'key'] : ['mat', 'key']);   /* 強敵的素材只拿來強化，強化還沒開就不賣（跟商隊一樣） */ C.push({ at:'inn', k:'sell', who:g('m'), it, mz, p:it === 'mat' ? Math.round(matPrice(matKey(mz, 1)) * 7.5) : it === 'mat3' ? cvP3(mz) : 400 }); }
  if (g('t') >= 0) C.push({ at:'inn', k:'job', who:g('t') });
  const rp = npc('reporter'); if (rp && rp.alive && !((rp.sick || 0) > dk()) && S.fame > 30) C.push({ at:'stage', k:'news', who:'reporter' });
  const f = G.pz.findIndex(x => x.k === 'fan'); if (f >= 0) C.push({ at:'stage', k:'sign', who:f });
  const R = vcRet(); if (R.length) { const w = R.find(x => (S.byeT || []).some(T => T.id === 'sit' && T.rid === x.id)), r = w || pick(R), e = { at:'house', i:r.hs, k:'sit', who:r.id }; if (w && chance(.7)) { G.ev = e; return; } C.push(e); }
  const sh = vcShops(), F = S.npcs.filter(n => vcLives(n) && n.aff >= 40 && n.role !== 'fan' && n.role !== 'elder' && !VC_TAV.includes(n.id) && !sh.includes(n) && !sh[n.hs] && !((n.sick || 0) > dk())); if (F.length) { const n = pick(F); C.push({ at:'house', i:n.hs, k:'eat', who:n.id }); }
  if (C.length) G.ev = pick(C); }
// 現在找得到他、做得了才亮：人真的在那裡的時段；要勇者一起的，勇者要在村子裡
function vcOn(){ const G = S && S.vg, e = G && G.ev, hr = hourOf(); if (offline || !e || e.done || G.wk !== dk() || S.agOut) return null;
  if (e.at === 'inn') return hr >= 8 && hr < 22 && G.inn[e.who] && (e.k !== 'spar' || (vcTonight() && H().sta >= 20)) ? e : null;
  if (e.k === 'news') return vcNear().some(n => n.id === 'reporter') ? e : null;
  if (e.k === 'sign') return vcPz().length ? e : null;
  if (e.k === 'sit') { const r = vcRet().find(n => n.id === e.who); if (!r) return null; e.i = r.hs; return hr >= 8 && hr < 21 && !VC_OUT.has(r.id) ? e : null; }
  const n = npc(e.who); if (!n || !n.alive || vcShops()[n.hs]) return null; e.i = n.hs; return hr >= 17.5 && !VC_OUT.has(n.id) && !((n.sick || 0) > dk()) && vcTonight() ? e : null; }

// ---------- 廣場：地圖上真的站在那裡的人 ----------
let VC_TAV = [], VC_GID = [], VC_A = 0, VC_AT = 0, VC_OUT = new Set();   // 這一刻在村子路上的村民（map.js drawVillage 每格更新）；不在裡面＝在屋裡
const vcNear = () => S.npcs.filter(n => { const p = vilPos.get(n.id); return n.alive && VC_OUT.has(n.id) && !VC_GID.includes(n.id) && !(EPC && EPC.npc === n.id) && p && (p.t || 0) === VT.stage && Math.abs(p.x - VD.stage) < 42; }).slice(0, 3);
function vcPz(){ const h = H(); if (!vcDay() || vcWet() || !S.vg || S.vg.wk !== dk() || !h) return []; try { if (plazaMode(h)) return []; } catch (e) {} return S.vg.pz; }
// 勇者自己在廣場（散步、代言、見粉絲、擺攤……）
const vcHeroAt = () => { const h = H(); return !!h && heroMap(h) === 'vil' && !heroHidden(h) && !V.inside && V.x != null && !V.st && (V.t || 0) === VT.stage && Math.abs(V.x - VD.stage) < 34; };
const vcP = g => ({ seed:'vg' + g.n + g.cl, name:g.n, sex:g.sex, age:g.age, _cloth:g.cl });
const vcKidP = g => ({ seed:'vgk' + g.n, name:'', sex:g.sex === 'f' ? 'm' : 'f', age:8, _cloth:'#f7c94a' });
// 地圖：廣場的路人、屋頂上的小黃點（點得到）
function vcMap(now){ try { vcWeek(); const hw = 180 / cam.z + 30;
    // 路人從旁邊走進來、走出去（不會整點突然冒出來）
    const on = vcPz(), dt = Math.min(.1, (now - VC_AT) / 1000); VC_AT = now; VC_A = clamp(VC_A + (on.length ? dt : -dt) / 1.8, 0, 1);
    if (VC_A > 0 && S.vg) S.vg.pz.forEach((g, i) => { const mv = VC_A < 1, go = on.length ? !!i : !i, x = VD.stage + (i ? 1 : -1) * ((i ? 46 : 50) /* 右邊的往廣場靠：池塘旁草地留給釣魚的他 */ + (1 - VC_A) * 26); if (Math.abs(x - cam.x) > hw) return; ctx.save(); ctx.globalAlpha = Math.min(1, VC_A * 1.6); drawSprite(ctx, vcP(g), x, 126, false, now, { moving:mv, left:mv ? go : !!i, noEmo:true }); if (g.k === 'kid') drawSprite(ctx, vcKidP(g), x + 11, 127, false, now + 400, { moving:mv, left:mv ? go : true, noEmo:true }); ctx.restore();
      vilHits.push({ r:[x - 7, 102, 14, 24], k:'stage' }); });
    const e = vcOn(); if (!e) return; const b = VSLOTS.find(b => b.k === e.at && (e.at !== 'house' || b.i === e.i)); if (!b || !b.r) return;
    const x = Math.round(b.r[0] + b.r[2] / 2) - 4, y = Math.round(b.r[1]) - 11; if (Math.abs(x - cam.x) > hw) return;
    ctx.fillStyle = '#3f2631'; ctx.fillRect(x + 1, y, 6, 8); ctx.fillRect(x, y + 1, 8, 6); ctx.fillStyle = '#ffd23f'; ctx.fillRect(x + 2, y + 2, 4, 4);   // 外框兩格粗
    vilHits.push({ r:[x - 6, y - 6, 20, 20], k:e.at, i:e.i });
  } catch (err) { if (!scnErr++) console.error(err); } }

// ---------- 上面那一小格畫面（借地圖的畫布畫，畫完還原） ----------
function vcSnap(fn){ const K = Math.max(2, Math.min(6, Math.floor(Math.min(cv.width / 100, cv.height / 54)))), W = 100 * K, Hh = 54 * K, out = document.createElement('canvas'), bak = document.createElement('canvas');
  out.width = bak.width = W; out.height = bak.height = Hh; bak.getContext('2d').drawImage(cv, 0, 0, W, Hh, 0, 0, W, Hh);
  ctx.save(); ctx.setTransform(K, 0, 0, K, 0, 0); ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = false; ctx.beginPath(); ctx.rect(0, 0, 100, 54); ctx.clip(); ctx.clearRect(0, 0, 100, 54);
  try { fn(performance.now()); } catch (e) { console.error(e); }
  out.getContext('2d').drawImage(cv, 0, 0, W, Hh, 0, 0, W, Hh); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, Hh); ctx.drawImage(bak, 0, 0); ctx.restore(); return out.toDataURL(); }
const vcSpr = (p, x, y, left, now) => drawSprite(ctx, p, x, y, false, now, { moving:false, noEmo:true, left:!!left });
function vcInnPic(up, zz){ return vcSnap(now => { rmBack('dorm');
  hO(4, 12, 2, 34, '#7a4a32'); hO(38, 12, 2, 34, '#7a4a32'); [[24, 21, '#6a8a9a', '#c89070'], [42, 39, '#7a7a9a', '#a07050']].forEach(([a, b, c, s], i) => { hO(6, a, 32, 2, '#7a4a32'); pR(6, b, 32, 3, '#a8a8b8'); if (zz > i) { hO(10, b - 4, 6, 4, s); pR(16, b - 3, 20, 4, c); } });
  RM('table', 66, 48); RM('mug', 70, 38); if (up[0]) vcSpr(up[0], 56, 48, 0, now); if (up[1]) vcSpr(up[1], 92, 48, 1, now); rmDimK('dorm', now); }); }
function vcPlazaPic(L, kid){ return vcSnap(now => { const nt = hourOf() >= 19 || hourOf() < 6; pR(0, 0, 100, 54, nt ? '#2c3560' : vcWet() ? '#9aa8b4' : '#8cc8ec'); pR(0, 20, 100, 34, nt ? '#4a6a40' : '#86b050'); pR(0, 40, 100, 14, nt ? '#6a6670' : '#a8a098'); pR(0, 40, 100, 1, '#6a6258'); for (let x = 3; x < 100; x += 14) pR(x, 47, 7, 1, '#8d857c');
  const im = BFIMG.fountain; if (im && im.complete && im.naturalWidth) { const s = Math.min(1, 38 / im.height), w = im.width * s, hh = im.height * s; ctx.drawImage(im, 50 - w / 2, 42 - hh, w, hh); }
  hO(6, 18, 24, 14, '#f4eee0'); pR(8, 20, 20, 3, '#e5484d'); pR(8, 25, 20, 1, '#8b9bb4'); pR(8, 28, 14, 1, '#8b9bb4'); hO(9, 34, 2, 9, '#7a4a32'); hO(25, 34, 2, 9, '#7a4a32');
  const X = [36, 74, 20, 60, 50]; L.slice(0, 5).forEach((p, i) => vcSpr(p, X[i], 50 + (i > 1 ? 2 : 0), i % 2, now)); if (kid) vcSpr(kid, 89, 52, 1, now); }); }
function vcHouseBg(){ rmBack('fri'); RM('pic', 34, 22); RM('rug', 44, 51); RM('table', 40, 48); RM('dish', 44, 38); }
function vcHousePic(L, dark){ return vcSnap(now => { vcHouseBg(); if (!dark) L.slice(0, 4).forEach((p, i) => vcSpr(p, [30, 74, 90, 14][i], i === 2 ? 49 : 48, i === 1 || i === 2, now)); rmDimK(dark ? 'friZ' : 'fri', now); }); }

// ---------- 小卡 ----------
const VC_EV = {   // b 黃色按鈕、q 他說的話、o 你的選項（第一個＝答應）
  spar:{ b:'有事', q:() => '聽說你家有個很能打的勇者。收工後讓我跟他過兩招，點到為止！', o:() => [`好啊，我叫${H().name}收工後去`, '下次吧'] },
  sell:{ b:'有事', q:e => `這個在你們村子買不到喔：${vcGoods(e)}。只有一份。`, o:e => ['買下來', '先不用'] },
  job:{ b:'有事', q:() => '我想找人幫忙，公會那邊我不熟……可以拜託你們嗎？', o:() => ['好，我放進委託', '最近比較忙'] },
  news:{ b:'有事', q:() => vcFill('可以借我兩分鐘嗎？我想寫一小段{h}平常的樣子。'), o:() => ['說他最近很努力', '說他昨天吃了幾碗飯', '今天不方便'] },
  sign:{ b:'有事', q:() => vcFill('那個……你有{h}的簽名嗎？我、我可以等！'), o:() => ['給他一張簽名', '今天剛好沒帶'] },
  sit:{ b:'坐一下', q:() => '有空嗎？坐一下再走，茶剛泡好。', o:() => ['坐一下', '改天再來'] },
  eat:{ b:'有事', q:() => vcFill('今天煮太多了。{h}收工後過來吃飯好不好？'), o:() => [`好，我叫${H().name}過去`, '今天先不用'] } };
const vcGoods = e => e.it === 'mat' ? `${matName(matKey(e.mz, 1))} 3 個` : e.it === 'mat3' ? `${matName(matKey(e.mz, 3))} 2 個` : '寶箱鑰匙 2 把';
function vcDo(e, i, p){ const h = H(), last = VC_EV[e.k].o(e).length - 1; if (i === last) { e.done = 1; return pickS(e.k === 'sit' ? ['好，路上小心。'] : ['這樣啊，沒關係。', '好，不勉強。']); }
  if (e.k === 'sell' && S.gold < e.p) return '……錢好像不夠耶。我還在，你慢慢想。';
  e.done = 1;
  if (e.k === 'spar') { vcGo({ k:'train', vs:{ n:p.name, sex:p.sex, age:p.age, cl:p._cloth, p:e.p } }); S.vg.go = { t:'跟旅館的客人過招' }; return '說定了！收工後，鬥技場見！'; }
  if (e.k === 'sell') { S.gold -= e.p; finAdd('other', -e.p); cvGet(h, { mz:e.mz, sold:{} }, e.it); vcEv('good', '商人', `你跟旅館的${p.name}買了${vcGoods(e)}，放進倉庫（${fmt(e.p)} 金）`); return '謝謝捧場！下次來，我再帶別的。'; }
  if (e.k === 'job') { const z = Math.max(0, Math.min(topZ(), bestSafeZone())), o = layerOffer(z, 0, dk() * 100 + 77, 'safe', 1.2 + rkx() * .25); o.vg = 1; o.until = S.day + 4; S.offers.push(o); $('dQuest').classList.add('on'); vcEv('good', '委託', `旅館的${p.name}拜託了一件委託：「${o.n}」，放在任務的委託裡`); return `太好了！「${o.n}」就拜託你們了。`; }
  if (e.k === 'news') { addFame(i ? 5 : 4); affAdd('reporter', 3); if (i) adj('mood', 2); vcEv('good', '採訪', `${p.name}在《勇者週報》寫了一小段${h.name}平常的樣子`); return i ? '哈哈哈！這個好，我要放標題！' : '嗯嗯，很努力……寫下來了。'; }
  if (e.k === 'sign') { addFame(3); adj('mood', 2); vcEv('good', '粉絲', `你給了粉絲${p.name}一張${h.name}的簽名`); return '真的嗎！我要貼在床頭！……不對，貼天花板！'; }
  if (e.k === 'sit') { repAdd(1, `陪退休的${p.name}坐了一會`); byeSat(e.who); return pickS(VC_SIT); }
  vcGo({ k:'eat', id:e.who, nm:p.name, hs:e.i }); S.vg.go = { t:`${p.name}家吃飯` }; return vcFill('太好了！我多擺一副碗筷，等{h}來。'); }
// 列出現在的人：[{ p 長相, t 身分, w 在做什麼, say() }]
function vcList(at, i){ const hr = hourOf(), G = S.vg || { inn:[], pz:[] }, zz = vcSleepT();
  const h = H(), hn = { me:1, p:h, t:'你家的勇者' };
  if (at === 'inn') { const ph = hr < 6.5 || hr >= 21 ? 'n' : hr < 9 ? 'm' : hr < 17 ? 'd' : 'e', vs = S.lz && S.lz.vs && lzOn(h) ? S.lz.vs.n : '', me = HOME_B === 'inn' && V.inside === 'home' && heroMap(h) === 'vil' && !heroHidden(h) && h.act !== 'bed', mz = me && isAsleep(), N = G.inn.length;
    const A = G.inn.map((g, ix) => ({ ix, g, p:vcP(g), t:VC_G[g.k].t, w:ph === 'm' ? pickS(['在吃早餐', '剛睡醒，頭髮翹翹的']) : ph === 'd' ? VC_G[g.k].d[g.a % VC_G[g.k].d.length] : g.until <= dk() + 1 && g.a % 2 ? '明天一早要出發' : VC_G[g.k].e[g.a % 2], say:() => pickS(VC_G[g.k].s) })).filter(x => x.g.n !== vs), e = G.ev && G.ev.at === 'inn' ? G.ev.who : -1;
    A.sort((a, b) => (b.ix === e) - (a.ix === e)); const up = zz ? [] : A.slice(0, me && !mz ? 1 : 2), r = A.length - up.length, L = (me && !mz ? [{ ...hn, w:routineTxt(h).replace('在家', '在') || lzTxt(h).replace('在家', '在') || '在房間休息' }] : []).concat(up);
    return { t:'旅館', s:ph === 'n' || ph === 'e' ? `今晚住 ${N + (me ? 1 : 0)} 位` : `住了 ${N + (me ? 1 : 0)} 位`, L, more:zz ? (mz || !me ? '大家都睡了' : '其他人都睡了') : [r ? { n:`另外 ${r} 位已經睡了`, m:`另外 ${r} 位還在賴床`, d:`另外 ${r} 位出門逛了`, e:`另外 ${r} 位還沒回來` }[ph] : '', mz ? `${h.name}在房間睡著了` : ''].filter(Boolean).join('，'), pic:() => vcInnPic(L.map(x => x.p), zz ? 2 : ph === 'n' || ph === 'm' ? r : 0) }; }
  if (at === 'stage') { const A = vcNear().map(n => ({ id:n.id, p:n, t:n.title || '村民', w:n.role === 'reporter' ? '在找今天的新聞' : pickS(['路過，停下來看噴水池', '在跟路人聊天']), say:() => ntTap(n) })), Z = vcPz(), B = Z.map((g, ix) => ({ ix, g, p:vcP(g), t:VC_P[g.k].t, w:VC_P[g.k].w[g.a % 2], say:() => vcFill(pickS(VC_P[g.k].s)) })), kid = Z.find(g => g.k === 'kid'), ma = h.act === 'mission' && plazaMode(h), me = vcHeroAt() ? [{ ...hn, w:ma || ['side', 'strike'].includes(h.act) ? ({ endorse:'在代言', variety:'在上節目', meet:'在跟粉絲見面', charity:'在義賣', side:'在擺攤', strike:'在抗議' })[ma || h.act] || '在忙' : lzTxt(h) || '路過廣場' }] : [];
    return { t:'廣場', s:vcBoard(), L:me.concat(A, B), more:ma ? '旁邊圍了好多人' : me.length + A.length + B.length ? '' : hr >= 19 || hr < 7 ? ftIce() ? '晚上沒什麼人，噴水池結冰了，好安靜' : '晚上沒什麼人，只有噴水池的聲音' : vcWet() ? '天氣不好，大家都躲起來了' : '現在沒有人', pic:() => vcPlazaPic(me.concat(A, B).map(x => x.p), kid && vcKidP(kid)) }; }
  const all = S.npcs.filter(n => vcLives(n) && n.hs === i), sick = n => (n.sick || 0) > dk(), home = all.filter(n => sick(n) || (!VC_OUT.has(n.id) && (hr < 7 || hr >= 17.4 && vcHost(n) || hr >= 19))), ret = vcRet().filter(n => n.hs === i && !VC_OUT.has(n.id)), rOut = vcRet().filter(n => n.hs === i && VC_OUT.has(n.id)).length, kA = vcKids(i), kids = home.length || ret.length ? kA : [], eat = S.lz && S.lz.k === 'eat' && S.lz.hs === i && V.inside === 'house' && lzOn(h);
  const ev0 = hr >= 17.4 && hr < 20, A = (eat ? [{ ...hn, w:'在吃飯，碗已經空了' }] : []).concat(ret.map(n => ({ id:n.id, p:n, t:/^退休/.test(n.title) ? n.title : `退休的${n.title}`, w:ev0 ? '在等開飯' : hr < 12 ? '在喝茶看窗外' : '在嫌新來的手腳慢', say:() => pickS(VC_RET) })))
    .concat(home.map((n, k) => ({ id:n.id, p:n, t:n.title || '村民', w:sick(n) ? '生病了，在床上休息' : ev0 ? ['在煮晚餐', '在擺碗筷', '在偷吃一口'][k % 3] : hr < 9 ? '在準備出門' : ['在看報紙', '在補襪子', '在泡腳'][k % 3], say:() => sick(n) ? '咳……我沒事，躺一下就好。' : ntTap(n) })))
    .concat(kids.map(k => ({ id:k.id, p:k, t:k.title, w:k.age < 3 ? '在睡覺，睡得很香' : ev0 ? '在等吃飯' : '在地上畫畫', say:() => k.age < 3 ? '（睡著了，別吵醒他）' : pickS(['你家勇者是不是真的會噴火？', '我在畫你。你的頭畫太大了。']) })));
  const P = [...ret, ...all].concat(rOut ? vcRet().filter(n => n.hs === i && VC_OUT.has(n.id)) : []), own = P.length && all.every(n => n === all[0] || (n.wed && all.some(m => m.id === n.mate)) || (vcPar(n) && all.includes(vcPar(n)))) && !(ret.length && all.length), out = rOut + all.length - home.length + kA.length - kids.length;
  return { t:own ? `${P[0].name}的家` : P.length ? '合住的房子' : '民宅', s:!P.length ? '還沒有人住' : zz ? out ? '燈關了' : '大家都睡了' : `現在 ${A.length} 個人在`, L:zz ? [] : A, more:zz ? (P.length ? out ? `裡面的人睡了，還有 ${out} 位沒回來` : '燈關了，小聲一點' : '') : out > 0 ? `另外 ${out} 位出門了` : P.length ? '' : '門口貼著「出租」', pic:() => vcHousePic(A.filter(x => !sick(x.p) && !(x.p.kid && x.p.age < 3)).map(x => x.p), zz || !P.length) }; }
// 公告板：下一場在廣場辦的活動
function vcBoard(){ const h = H(), T = { endorse:'代言', variety:'上節目', meet:'粉絲見面會', charity:'慈善義賣' }; const nm = o => o.intro ? introNm(o) : T[o.ag]; if (h.mission && T[h.mission.ag]) return `今天：${nm(h.mission)}`; const q = S.queue.find(o => T[o.ag]); if (q) return `接下來：${nm(q)}`;
  const m = monthsToTour(9); return m === 0 ? '這個月：武鬥大會' : m <= 3 ? `${m} 個月後：武鬥大會` : '最近沒有活動'; }
function vcOpen(at, i){ vcWeek(); vcDraw(vcList(at, i), at, i, {}); }
function vcDraw(D, at, i, st){ const e0 = vcOn(), e = e0 && e0.at === at && (at !== 'house' || e0.i === i) ? e0 : null, isE = x => !!e && (at === 'inn' || e.k === 'sign' ? x.ix === e.who : x.id === e.who); D.url = D.url || D.pic();
  const row = (x, k) => { const on = isE(x), op = on && st.ask ? VC_EV[e.k] : null;
    return `<div class="vcr" data-vc="${k}"><span class="vcf">${pimg(x.p)}</span><div class="vcm"><b>${esc(x.p.name)}</b><small>${esc(x.t)}</small><div>${st.say && st.k === k ? `「${esc(st.say)}」`.replace(/^「（(.*)）」$/, '（$1）') : op ? `「${esc(op.q(e))}」` : esc(x.w)}</div></div>${on && !st.ask ? `<button class="vcb" data-vcb="${k}">${VC_EV[e.k].b}</button>` : ''}</div>${op ? `<div class="vco">${op.o(e).map((t, j) => `<button class="pb" data-vco="${j}" data-k="${k}"${e.k === 'sell' && !j && S.gold < e.p ? ' disabled' : ''}>${esc(t)}${e.k === 'sell' && !j ? ' ' + gIC(e.p) : ''}</button>`).join('')}</div>` : ''}`; };
  openPop(`<img class="vcp" src="${D.url}" alt="">${D.L.map(row).join('')}${D.more ? `<div class="vcr vcx">${esc(D.more)}</div>` : ''}`, `${D.t}・${D.s}`, '村子', 1, 1);
  const B = $('mBox');
  B.querySelectorAll('[data-vc]').forEach(r => r.onclick = () => { const k = +r.dataset.vc; if (D.L[k].me) { closeMission(); openCmd(); return; } if (st.ask && isE(D.L[k])) return; vcDraw(D, at, i, { k, say:D.L[k].say() }); });
  B.querySelectorAll('[data-vcb]').forEach(b => b.onclick = v => { v.stopPropagation(); vcDraw(D, at, i, { ask:1 }); });
  B.querySelectorAll('[data-vco]').forEach(b => b.onclick = v => { v.stopPropagation(); const k = +b.dataset.k; if (!e || e.done || vcOn() !== e) return vcDraw(D, at, i, {}); const t = vcDo(e, +b.dataset.vco, D.L[k].p); save(); renderAll(); vcDraw(D, at, i, { k, say:t }); }); }
