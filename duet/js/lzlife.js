// §I2-3f §I2-3 §A3-9 §I7-12　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · lzlife.js：晚上休閒時有人來聊天、有小事發生（方絢 12/23「現在有事會乾等，或是在等待期間可以多看到村民與勇者的對話」「釣魚的時候可能出現釣到魚或釣到其他東西」→ 看過事件順序表第 2 版選「照第 2 版做，先做晚上休閒」）
//   台詞在 lztalk.js。每晚先排好要演哪幾件（S.lz.ll，有存檔、跟著那晚的休閒一起不見），一次只演一件，隔至少 8 秒。
//   演的時候村子的時鐘照走；有問題、選單、教學、他正在說話時，演到哪一下就停在哪一下，關掉後接著演
'use strict';
const LL_H1 = DAY_SEC * 1000 * 3 / 24, LL_GAP = 8000, LL_FIRST = { fish:8000, tav:4000 }, LL_SEEN = 4;   // 兩件之間隔多久、剛到先等多久（其他 6 秒）、同一件小事隔幾週才再出現
const LL_SOLO = ['walk', 'fish', 'shop', 'pray', 'horse', 'stars'], LL_PAL = ['chat', 'date'], LL_TAV = ['drink', 'tchat'];
const LL_EVK = { walk:['ball', 'cat', 'hat'], stars:['fly'], shop:['bighat'], pray:['candle'], horse:['hair'], chat:['bread', 'teach'], date:['bread', 'teach'], tav:['bard', 'tcat', 'spill'] };
let LL = null, LL_W = { z:null, wait:0, lt:0, lh:0, rate:0 }, LL_OUT = null, LL_FD = [];   // 都不存檔：正在演的那件、等下一件的時間、走開中的村民
function llOn(){ return !!LL; }
const llMem = () => (S.ll = S.ll || { seen:{} }), llOld = k => dk() - (llMem().seen[k] ?? -99), llVi = h => own6(h) ? own6(h) === 'timid' ? 4 : 5 : Math.max(0, ['just', 'vain', 'big', 'lazy'].indexOf(voiceOf(h)));   // 4 膽小、5 開朗
const llV = (L, vi) => L[vi] || L[vi === 4 ? 0 : 2], llR = (r, vi) => (vi > 3 && r[3 + vi]) || r[2 + (vi === 4 ? 0 : vi === 5 ? 2 : vi)];   // 一排裡第 7、8 格是膽小、開朗回的話，沒寫就借正經、豪邁的
const llWinter = () => [11, 0, 1].includes(S.day % 12), llWet = () => !!S.weather && S.weather !== 'clear', llFill = (t, n) => String(t || '').replace(/\{h\}/g, H().name).replace(/\{n\}/g, n ? n.name : '');
const llOne = a => { const t = pick(Array.isArray(a) ? a : [a]); return pick(String(t || '').split('|')); };
const llMs = t => clamp(900 + String(t).length * 150, 2000, 4200);   // 一句話停多久：看得完

// ---------- 他在做哪一件休閒 ----------
function llWhere(h){ const z = h && lzOn(h); if (!z || offline || z.dm || z.done || !h || heroMap(h) !== 'vil' || lzByed(z) || hourOf() < 18 /* 話都是晚上的，傍晚那段也快要回家吃飯了 */) return null;
  if (LL_TAV.includes(z.k)) return V.inside === 'tavern' && PIP.shown && PIPF.c && PIPF.c.k === 'tavern' && PIPF.out == null ? { z, k:'tav' } : null;
  if (LL_PAL.includes(z.k)) { const n = npc(z.id); return lzAt(h, z.k) && n && n.alive ? { z, k:z.k, n } : null; }
  if (!LL_SOLO.includes(z.k)) return null;
  if (z.k === 'walk' || (z.k === 'stars' && !starUp())) return LZ_W && !V.mv && !V.inside ? { z, k:z.k } : null;
  return z.k !== 'stars' && lzAt(h, z.k) ? { z, k:z.k } : null; }   // 躺下看星星以後不再打擾
// 今晚排哪幾件
function llPlan(h, W){ const z = W.z, sad = famGrief(h), one = !!z.with || (S.day < 1 && (S.gen || 1) === 1); let p;
  if (W.k === 'fish') p = sad ? ['fish'] : one ? ['fish'] : [['fish', 'chat', 'fish'], ['fish', 'fishv'], ['fishv', 'fish'], ['fish', 'fish', 'chat']][ri(0, 3)];
  else if (sad) p = [];
  else if (W.k === 'tav') p = [chance(.55) ? 'chat' : 'ev'];
  else if (W.n) p = one ? [chance(.5) ? 'ev' : 'talk'] : ['talk', 'ev', 'talk'];
  else p = one ? [chance(.6) ? 'ev' : 'chat'] : chance(.5) ? ['ev', 'chat'] : ['chat', 'ev'];
  return { plan:p, i:0, big:W.k === 'fish' && !sad && chance(.2) ? ri(10, 40) : 0, got:0, sad:sad ? 1 : 0, bag:[] }; }   // big：今晚會釣到大魚、賣多少（機會和金額跟原本 22:00 結算那次一樣）

// 還沒排過、同一晚改了行程、中途收到壞消息、你後來才說要陪：重新排（釣到過大魚的不再給一次）
function llReplan(h, at){ const z = at.z, o = z.ll, sad = famGrief(h) ? 1 : 0, w = z.with ? 1 : 0; if (o && o.k === at.k && o.sad === sad && o.w === w) return;
  const n = z.ll = Object.assign(llPlan(h, at), { k:at.k, w }); if (!o) return; n.bag = o.bag; n.got = o.got; if (o.got) n.big = o.big; else if (o.k === at.k && !sad && !o.sad) n.big = o.big; if (w && o.k === at.k && o.i > 0 && !n.big) n.plan = []; }

// ---------- 停不停 ----------
const llHold = pop => { try { return tfBusy() || !!S.bq && !((pop || llStay()) && !S.bq.open) /* 路上聊到一半才冒的「？」先收著，聊完才出現（檔案最後的 bqHide） */ || (typeof tutCur !== 'undefined' && !!tutCur) || !!(S.tut && S.tut.line) || $('mission').classList.contains('on') || heroTalking() || !(G_MUL > 0); } catch (e) { return true; } };
const llOther = () => (typeof TS !== 'undefined' && !!TS) || tfOther(1) || (typeof CH !== 'undefined' && !!CH) || (typeof WR !== 'undefined' && !!WR) || (typeof OW !== 'undefined' && !!OW) || !!V.exiting || !!V.look || !!V.st || sleeping();
// 換到別的演出、他要走了：村民自己走開，不留在原地
function llCut(){ const L = LL; if (!L) return; LL = null; LL_W.wait = LL_GAP; if (L.pal && L.pop && !L.popd) { const w = llWk(), i = w.ids.indexOf(L.pal); if (i >= 0) w.ids.splice(i, 1); }   /* 沒聊完：這週的次數還回去 */ if (L.gone || L.inn) return;
  if (L.k === 'chat' && L.p > L.t1 && !L.popd && !llHold() && !offline) say(llV(LT_GO, llVi(H())));   // 聊到一半有急事：說一聲，這次不加不減
  if (L.day) { llPut0(L); return; }
  if (L.n && L.vx != null && L.vis) LL_OUT = { n:L.n, x:L.vx, y:L.vy, dir:L.s }; else if (L.ev === 'ball' && L.kx != null) LL_OUT = { kid:L.pi, x:L.kx, y:L.y, dir:L.s }; else if (L.ev === 'cat') LL_OUT = { cat:1, x:L.cat.x, y:L.y, dir:L.cat.x < L.hx ? -1 : 1 };
  if (L.fd) LL_FD.push(Object.assign({ p:0 }, L.fd)); }   // 小孩、貓自己走掉；飛在半空的帽子、球淡掉
function llEnd(){ const L = LL; if (!L) return; LL = null; LL_W.wait = LL_GAP; if (L.day) { llPut0(L); return; } if (L.z.ll) L.z.ll.i++; }

// ---------- 每格往前走 ----------
function llFrame(now){ const W = LL_W, dt = Math.min(100, Math.max(0, now - (W.lt || now))); W.lt = now; const h = S && H(); if (!h || offline) { LL = null; LL_OUT = null; LL_FD = []; return; }
  LL_FD = LL_FD.filter(f => (f.p += dt) < 600);
  if (LL_OUT) { const o = LL_OUT; if (heroMap(h) !== 'vil') LL_OUT = null; else if (!llHold()) { o.x += o.dir * TF_V * dt; if (Math.abs(o.x - cam.x) > 180 / cam.z + 30) { if (o.n) llBack(o.n, o.x); LL_OUT = null; } } }
  const hr = hourOf(); if (dt > 0 && G_MUL > 0 && !S.paused) { const r = (hr - W.lh) / dt; if (r >= 0 && r < .01) W.rate = W.rate ? W.rate * .95 + r * .05 : r; } W.lh = hr;   // 時鐘現在走多快（看你開幾倍速）
  { const g = dk() + '|' + (S.gen || 1); if (LL && W.g !== g) { if (LL.day) llPut0(LL); LL = null; } if (W.g !== g) { LL_PP = null; LL_SET = null; } W.g = g; }   // 離開好幾週回來、換了勇者：舊的那段不接著演
  llPopTick(h, dt);
  const at = LL && LL.day ? llDayOk(h) ? { z:LL.z, k:'day' } : null : llWhere(h); if (!at || llOther()) { if (LL) llCut(); if (!at) W.z = null; return; }
  if (W.z !== at.z || W.k !== at.k || W.id !== at.z.id) { if (LL) llCut(); W.z = at.z; W.k = at.k; W.id = at.z.id; W.wait = LL_FIRST[at.k] || 6000; }
  if (llHold()) { if (LL && LL.day && G_MUL > 0 && (LL.hd = (LL.hd || 0) + dt) > 20000) llCut(); return; }   // 時鐘在走卻停住（教學黃框一直沒按）：路上那段最多等 20 秒，不讓他一直站在路上
  if (at.z.with && !(at.k === 'tav' ? wmOn() : lzMeHere(h))) return;   // 等你也走到旁邊
  if (LL) { const L = LL, p0 = L.p; L.p += dt; if (L.cat) llCatMove(L, dt); L.cues.forEach(([t, f]) => { if (p0 < t && L.p >= t) try { f(L); } catch (e) { if (!scnErr++) console.error(e); } }); if (L.p >= L.dur) llEnd(); return; }
  const left = ((at.k === 'stars' ? STAR_H : at.z && at.z.dm ? lzEndH(at.z) : 21.9) - hr) / Math.max(1e-7, W.rate || 1 / LL_H1);   // 照現在的倍速，離他要走還有幾毫秒
  if (at.z.ll ? !at.z.ll.i : true) W.wait = Math.min(W.wait, Math.max(1000, left * .15));   // 時間短（等星星、開快轉）：第一件早點開始
  if (typeof LGH !== 'undefined' && LGH) return;   // §I2-3i-釣 他正在採止血草：釣魚的小事等他採完
  if ((W.wait -= dt) > 0) return;
  const z = at.z; if (z.with && !z.talk && typeof LZ_TALK !== 'undefined' && LZ_TALK[z.k]) return;   // 你陪他去：他那一題問完才開始
  llReplan(h, at); let w = z.ll.plan[z.ll.i] || lsMore(at); /* §I2-3h 還有時間就接著聊 */ if (!w) return; if (w === 'chat+') { at.more = 1; w = 'chat'; }   // chat+：多聊的那段，不加交情
  let L = null; const need = L => (L.t2 && L.n ? Math.min(L.dur, L.t2 + 600) : L.dur) + 600;   // 要演完最少多久（村民走開那段可以邊走邊演）
  for (let i = 0; i < 8 && !(L && need(L) <= left); i++) { const M = llMake(h, at, i > 3 && w === 'chat' && at.k !== 'tav' && !at.n && at.k !== 'fish' ? 'ev' : i > 3 && w === 'ev' && !at.n && at.k !== 'tav' ? 'chat' : w); if (M && (!L || need(M) < need(L))) L = M; }   // 時間不夠就挑短一點的
  if (!L) { z.ll.i++; W.wait = 1500; return; }
  if (need(L) > left) { W.wait = 3000; z.ll.i = left < 6000 ? 99 : z.ll.i + 1; return; }   // 演不完就不開始
  LL = L; if (L.seen) llMem().seen[L.seen] = dk(); if (L.pal && L.pop) llCount(L.pal);
  if (L.ev && llOld('mood') >= 1) { llMem().seen.mood = dk(); adj('mood', 2); }
  { const s = llMem().seen; Object.keys(s).forEach(k => { if (dk() - s[k] > 40) delete s[k]; }); } }
// 走出畫面以後，回到他平常的地方（在同一層才需要改位置，不然鏡頭往那邊移會看到他還在原地）
function llBack(n, x){ const p = vilPos.get(n.id); if (p && (p.t || 0) === (V.t || 0) && !p.cl) { p.x = x; p.tx = x; p.w = 1; } }

// ---------- 找人 ----------
const llSide = z => z.with ? (z.k === 'stars' ? 1 : -lzSide(z.k)) : ['horse', 'fish'].includes(z.k) || z.k === 'pray' ? -1 : 0;   // 從哪一邊來：不站到你、馬、池塘那邊；0＝都可以
function llFolk(h, s, ok){ const hr = hourOf(), g = guestIds(), hw = 180 / cam.z, [hx0, hy0] = villagePos(h), BW = byeWait(), tav = hr >= 17.5;
  return S.npcs.filter(n => { if (!n.alive || n.gone || n.dark || n.ret || n.kidh || ['rival', 'rival2'].includes(n.role) || (n.sick || 0) > dk() || g.includes(n.id) || n === BW || (h.partner && n.id === h.partner && famGrief(h)) || (n.role === 'tavern' && tav) || (ok && !ok(n))) return false;
    if (n.role === 'fan' && hr >= 20.5) return false;
    const p = vilPos.get(n.id); if (!p || p.in || (p.t || 0) !== (V.t || 0)) return !(p && p.cl); if (p.cl) return false;
    const d = p.x - hx0; if (Math.abs(p.x - cam.x) > hw + 14) return true; return Math.abs(d) > 26 && (!s || Math.sign(d) === s); }); }   // 看得到的人：要在那一邊、有一小段路可以走過來
function llCome(L, h, n, s, stop, t0 = 0){ const [hx0] = villagePos(h), p = vilPos.get(n.id), hw = 180 / cam.z, seen = p && !p.in && (p.t || 0) === (V.t || 0) && Math.abs(p.x - cam.x) <= hw + 14;
  if (!s) s = seen ? Math.sign(p.x - hx0) || 1 : chance(.5) ? 1 : -1; const to = hx0 + s * stop, from = seen ? p.x : cam.x + s * (hw + 16); L.sn = seen;
  Object.assign(L, { n, s, x0:from, y0:seen ? p.y + VOFF[p.t || 0] : V_WALK + VOFF[V.t || 0], x1:to, t0, t1:t0 + Math.abs(from - to) / TF_V, vy:V_WALK + VOFF[V.t || 0], vx:from }); return L; }
// 台詞排時間：[誰, 說什麼]…，一句說完隔一下才下一句；回傳講完的時間
function llSay(L, t, rows){ rows.forEach(([w, s]) => { if (!s) return; const d = llMs(s); L.says.push({ w, a:t, b:t + d, t:s }); t += d + 350; }); return t; }
const llLeave = (L, t) => { L.t2 = t; L.dur = t + (180 / cam.z * 2 + 40) / TF_V * .55 + 400; };

// ---------- 做一件 ----------
function llMake(h, at, w){ const L = { z:at.z, k:w, where:at.k, p:0, dur:0, says:[], cues:[], s:0, hx:villagePos(h)[0], y:villagePos(h)[1], n:null }, vi = llVi(h);
  if (at.k === 'tav') return llTavMake(h, at, w, L, vi);
  if (at.n) return llPalMake(h, at, w, L, vi);
  if (w === 'fish' || w === 'fishv') return llFishMake(h, at, w, L, vi);
  if (w === 'chat') return llChatMake(h, at, L, vi);
  return llEvMake(h, at, L, vi); }
const llPickOld = (rows, key) => { const a = rows.map(r => [llOld(key(r)), Math.random(), r]).sort((x, y) => y[0] - x[0] || x[1] - y[1]); return a.length ? a[ri(0, Math.min(2, a.length - 1))][2] : null; };   // 挑最久沒說過的（前三組裡隨機）
const llNear = (hx, s) => S.npcs.some(n => { const p = vilPos.get(n.id); return p && !p.in && (p.t || 0) === (V.t || 0) && p.x - hx > (s > 0 ? 6 : -46) && p.x - hx < (s > 0 ? 46 : -6); });   // 那一邊已經站著別的村民：換另一邊演，不疊在一起
const llStop = (z, s) => z.k === 'pray' && s < 0 && !z.with ? 27 /* 蠟燭在左邊 12 格 */ : z.with && s === lzSide(z.k) ? 38 : z.k === 'horse' && s > 0 ? 40 /* 馬在右邊 18 格 */ : z.k === 'fish' ? 23 : 20;
function llChatMake(h, at, L, vi){ if (llWet()) return null; const z = at.z, s = llSide(z), A = llFolk(h, s, llFresh); if (!A.length) return null;
  const pool = LT_CHAT[at.k], T = ntTopics().filter(t => LT_TOP[t.k] && llOld('top_' + t.k) >= LL_SEEN); let n, row;
  if (T.length && chance(.6)) { const t = T[0]; n = pick(A); row = ['', llOne(t.to), ...LT_TOP[t.k]]; L.top = 1; L.seen = 'top_' + t.k; }   // 先說最近真的發生的事
  else { const can = r => A.filter(n => { const q = r[0].replace('+', ''); return (!q || (q === 'v' ? !NT_ROLE[n.role] : n.role === q)) && (!r[0].startsWith('+') || (n.aff || 0) >= 50); }), R = pool.filter(r => can(r).length); row = llPickOld(R, r => 'c_' + r[1].slice(0, 8)); if (!row) return null; n = pick(can(row)); L.seen = 'c_' + row[1].slice(0, 8); }
  llCome(L, h, n, s, llStop(z, s || 0)); llLeave(L, llTalk(L, h, n, vi, row, L.t1 + 250, 'v')); return L; }
function llPalMake(h, at, w, L, vi){ L.n = at.n; L.s = 1; L.vx = V.x + 16; L.vy = V_WALK + VOFF[V.t || 0]; L.gone = 1;   // gone：朋友由 map.js lzGuest 畫，這裡不搬動他
  if (w === 'talk') { const r = llPickOld(LT_CHAT.pal, r => 'c_' + r[1].slice(0, 8)); L.seen = 'c_' + r[1].slice(0, 8); L.dur = llSay(L, 300, [['v', llFill(r[1], L.n)], ['h', llFill(llR(r, vi), L.n)], ['v', llFill(r[6], L.n)], ['h', pick(llV(LT_END, vi))]]) + 700; return L; }
  const K = LL_EVK.chat.filter(k => llOld('e_' + k) >= LL_SEEN); if (!K.length) return llPalMake(h, at, 'talk', L, vi); const k = L.ev = pick(K), E = LT_EV[k]; L.seen = 'e_' + k;
  if (k === 'bread') { let t = llSay(L, 700, [['v', llOne(E.o)]]); L.tb = t; t = llSay(L, t + 900, [['h', llOne(llV(E.h, vi))]]); L.te = t; L.dur = t + 2600; L.cues.push([L.tb, () => SFX('pick_mat', { v:.4 })]); }
  else { let t = llSay(L, 700, [['v', llOne(E.o)]]); L.tb = t + 100; t = llSay(L, t + 1500, [['h', llOne(llV(E.h, vi))], ['v', llOne(E.r)]]); L.te = t; L.dur = t + 900; L.cues.push([L.tb + 1100, () => SFX('miss', { v:.5 })]); }
  return L; }
// 釣魚：一次拉起來一樣東西
function llFishMake(h, at, w, L, vi){ const z = at.z, q = z.ll, bigNow = q.big && !q.got;   // 大魚排在第一竿：快轉時後面那幾竿可能輪不到
  let k = q.sad ? 'small' : bigNow ? 'big' : wPick([['small', 45], ['boot', 14], ['bucket', 12], ['weed', 12], ['frog', 9], ['snap', 8]].filter(([x]) => llOld('e_' + x) >= (x === 'small' ? 0 : 1) && !q.bag.includes(x)));
  if (llWinter() && k === 'frog') k = 'small'; const cat = k === 'small' && !q.sad && !llWet() && !z.with && llOld('e_catfish') >= LL_SEEN && chance(.3);
  L.ev = q.sad ? null : k; L.it = k; L.catf = cat; L.seen = 'e_' + (cat ? 'catfish' : k); const E = LT_EV[cat ? 'catfish' : k];
  let off = 0; if (w === 'fishv' && !llWet() && !cat) { const A = llFolk(h, -1, llFresh); if (A.length) { const f = A.filter(n => n.role === 'fan'), n = f.length && chance(.5) ? f[0] : pick(A); llCome(L, h, n, -1, llStop(z, -1)); off = Math.round(L.t1 + 300); } }
  L.o = off; const b = off + 3000;   // 浮標沉下去、站起來拉、東西掛在線上
  let t = q.sad ? b + 1800 : cat ? b + 1200 : llSay(L, b, [L.n ? ['v', llOne(E.o)] : ['', ''], ['h', llOne(llV(E.h, vi))]]); L.td = t;   // td：東西的去處
  if (cat) { L.tc = b + 3900; t = llSay(L, L.tc + 500, [['h', llOne(llV(E.h, vi))]]); }
  else t += k === 'snap' ? 300 : 1500; L.dur = t + 900; L.tr = t;   // tr：重新甩竿
  if (L.n) { L.t2 = llPopAt(L, h, L.n, 1, L.tr) + 200; L.dur = Math.max(L.dur, L.t2 + (Math.abs(L.x0 - L.x1) + 40) / TF_V + 200); }
  const sp = (at, v = .7) => L.cues.push([at, () => SFX('splash', { v })]); sp(off + 300, .35); sp(off + 1500); if (k === 'small' && !cat || k === 'frog') sp(L.td + 1000, .5); sp(L.tr + 700, .35);
  if (k === 'big') L.cues.push([off + 2600, () => { q.got = 1; h.wallet = (h.wallet || 0) + q.big; sysSee(`${h.name}釣到大魚！賣了 ${q.big} 金`); SFX('coin', { v:.6 }); }]);
  if (['boot', 'bucket', 'weed', 'big'].includes(k)) L.cues.push([L.td + 900, () => { if (!q.bag.includes(k)) q.bag.push(k); }]);
  return L; }
function llEvMake(h, at, L, vi){ const z = at.z, wet = llWet(), kid = hourOf() < 20.4, K = (at.k === 'stars' && (llWinter() || wet) ? ['sneeze'] : LL_EVK[at.k] || []).filter(k => llOld('e_' + k) >= LL_SEEN && !(wet && ['ball', 'cat', 'hat'].includes(k)) && !(k === 'ball' && !kid) && !(z.with && k === 'cat')); if (!K.length) return null;
  const k = pick(K), E = LT_EV[k], hl = llOne(llV(E.h, vi)); L.ev = k; L.seen = 'e_' + k; let s = z.with ? -lzSide(z.k) : LZ_W && LZ_W.dx > 0 ? -1 : 1; if (!z.with && llNear(L.hx, s) && !llNear(L.hx, -s)) s = -s; L.s = s; let t;
  if (k === 'ball') { L.pi = ri(0, 1); t = llSay(L, 2300, [['k', llOne(E.o)]]); L.tk = t + 300; t = llSay(L, L.tk + 700, [['h', hl], ['k', llFill(llOne(E.r))]]); L.t2 = t; L.dur = t + 3200; L.cues.push([L.tk, () => SFX('hit_slash', { v:.35, r:.7 })]); }
  else if (k === 'cat') { L.s = -s; L.cat = { x:cam.x - s * (180 / cam.z + 16), d:s, mv:0 }; L.tf = 7000; t = llSay(L, 8300, [['h', hl]]); L.t2 = t + 500; L.dur = t + 4200; }
  else if (k === 'hat') { const A = llFolk(h, s, n => !['fan'].includes(n.role)); if (!A.length) return null; llCome(L, h, pick(A), s, 21, 700); L.t1 += 900; t = llSay(L, 900, [['v', llOne(E.o)]]); L.tc = 2600; t = Math.max(t, L.t1, 3800); t = llSay(L, t + 100, [['h', hl]]); L.tg = t; t = llSay(L, t + 900, [['v', llFill(llOne(E.r), L.n)]]); llLeave(L, llFresh(L.n) ? llPopAt(L, h, L.n, 1, t) : t); L.cues.push([L.tc, () => SFX('ui_pick', { v:.6 })]); }
  else if (k === 'fly') { t = llSay(L, 7600, [['h', hl]]); L.dur = t + 500; }
  else if (k === 'sneeze') { L.says.push({ w:'h', a:1300, b:2700, t:'哈啾！' }); t = llSay(L, 3300, [['h', hl]]); L.dur = t + 300; L.cues.push([1300, () => SFX('poof', { v:.4 })]); }
  else if (k === 'bighat') { t = llSay(L, 1700, [['h', hl]]); L.te = t; L.dur = t + 1500; }
  else if (k === 'candle') { t = llSay(L, 4600, [['h', hl]]); L.dur = t + 500; L.cues.push([3900, () => SFX('torch', { v:.4 })]); }
  else if (k === 'hair') { t = llSay(L, 2600, [['h', hl]]); L.te = t; L.dur = t + 1400; }
  return L; }
function llTavMake(h, at, w, L, vi){ const pal = at.z.k === 'tchat' && at.z.id !== 'tao' ? npc(at.z.id) : null, tao = npc('tao'), T = tao && tao.alive && !((tao.sick || 0) > dk()); L.inn = 1;
  if (w === 'chat') { const me = at.more ? (T && at.z.id === 'tao' ? 't' : 'g') : pal && chance(.6) ? 'g' : T && (at.z.id === 'tao' /* 今晚就是找小莎聊：離開時一起跳，這裡不另外算 */ || llFresh(tao) && chance(.65)) ? 't' : 'g', r = llPickOld(LT_CHAT[me === 't' ? 'tavT' : pal ? 'pal' : 'tavG'], r => 'c_' + r[1].slice(0, 8)), n = me === 't' ? tao : pal; L.seen = 'c_' + r[1].slice(0, 8); if (me === 't' && at.z.id !== 'tao') { const e = llTalk(L, h, tao, vi, r, 200, 't'); L.dur = e + 300; L.te = L.dur - 900; return L; }
    L.dur = llSay(L, 200, [[me, llFill(r[1], n)], ['h', llFill(llR(r, vi), n)], [me, llFill(r[6], n)]]) + 600; L.te = L.dur - 900; return L; }
  const me = wmOn(), K = LL_EVK.tav.filter(k => llOld('e_' + k) >= LL_SEEN && !(k !== 'bard' && (me || !T))); if (!K.length) return llTavMake(h, at, 'chat', L, vi); const k = L.ev = pick(K), E = LT_EV[k]; L.seen = 'e_' + k; let t;
  if (k === 'bard') { t = llSay(L, 900, [['g', llOne(E.o)]]); L.tb = t; t = llSay(L, t + 2600, [['h', llOne(llV(E.h, vi))]]); L.te = t + 800; L.dur = t + 1300; }
  else if (k === 'tcat') { t = llSay(L, 1300, [['t', llOne(E.o)]]); L.tb = t; t = llSay(L, t + 1300, [['h', llOne(llV(E.h, vi))]]); L.te = t; L.dur = t + 2200; L.cues.push([1000, () => SFX('poof', { v:.3 })]); }
  else { t = llSay(L, 1300, [['t', llOne(E.o)]]); L.tb = t; t = llSay(L, t + 1900, [['h', llOne(llV(E.h, vi))]]); L.te = t; L.dur = t + 1200; L.cues.push([700, () => SFX('miss', { v:.5 })]); }
  return L; }
function wPick(a){ let r = Math.random() * a.reduce((s, x) => s + x[1], 0); for (const [k, w] of a) if ((r -= w) < 0) return k; return a.length ? a[0][0] : 'small'; }

// ---------- 圖（粗外框兩格，haSpr 會自己描） ----------
const LL_P = { r:'#a86a3a', R:'#7a4a28', l:'#d29a5e', s:'#a0a8bc', S:'#6a7288', w:'#eef4fa', g:'#5aa04a', G:'#3a7a3a', y:'#f7d36a', o:'#e8923c', O:'#b8642a', k:'#3f2631', b:'#8fc8f0', B:'#4a86c0', e:'#e84537', c:'#f4e0b0', C:'#d8b070', p:'#f29a9a' };
const llImg = k => haSpr('ll_' + k, LL_ART[k], LL_P), LL_ART = {
  boot:['.rrrr..', '.rRrr..', '.rRrr..', '.rRrrr.', 'rrrrrrl', 'RRRRRRR'], bucket:['s.....s', 'sssssss', 'sSsskks', '.SssksS', '.Ssssss', '..SSSS.'], weed:['.g..g.', 'gG.gG.', '.gGg..', '.gG.g.', 'g.gGg.', '.gG...', '.g.G..', '..g...'],
  small:['.bbb..b', 'bkbbbbB', 'wwbBB.B', '.ww....'], big:['....ooo.....', '..oooooo..oo', '.okooooooooO', 'ooooyooooOO.', 'cccooooooOoo', '.cccccOO..oO', '....OO......'], frog:['.gg..gg.', 'gkg..gkg', 'gggggggg', 'gGGGGGGg', '.gcccc.g', 'gg....gg'],
  creel:['.CCCCCC.', 'ClClClCl', 'lRlRlRlR', 'ClClClCl', 'lRlRlRlR', '.CCCCCC.'], ball:['.eee.', 'eewee', 'ewwwe', 'eewee', '.eee.'], hat:['...cccc...', '..ccccCc..', '..eeeeee..', 'cccccccccc', '.CCCCCCCC.'], bighat:['....rrrrrr....', '...rrrrrrRr...', '..rrlrrrrrRr..', '..rrlrrrrrRr..', '..yyyyyyyyyy..', 'rrrrrrrrrrrrrr', '.RRRRRRRRRRRR.'],
  bread:['.lllll.', 'lclclcl', 'lllllll', '.rrrrr.'], half:['.lll', 'lclc', 'llll', '.rrr'], lute:['....RR.', '....rR.', '...r...', '.rrr...', 'rrkrr..', 'rkkkr..', 'rrkrr..', '.rrr...'], cloth:['wwwwb', 'bwwwb', 'wwwww'], candle:['cc', 'cc', 'cC', 'cC'] };
const llPut = (k, x, yb, o = {}, g = ctx) => { const c = typeof k === 'string' ? llImg(k) : k; g.save(); g.globalAlpha *= o.a ?? 1; g.translate(Math.round(x), Math.round(yb - c.height / 2)); if (o.r) g.rotate(o.r); if (o.f) g.scale(-1, 1); g.drawImage(c, -Math.round(c.width / 2), -Math.round(c.height / 2)); g.restore(); };
const llArc = (k, x0, y0, x1, y1, up) => [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k - Math.sin(Math.PI * k) * up];

// ---------- 他的動作（map.js lzHeroPose：大畫面、左上小格子共用） ----------
function llFz(){ const L = LL; if (!L || L.inn || L.gone) return false; if (L.day) return true; if (L.k === 'chat') return L.p > L.t1 - 700 && L.p < L.t2 + 500; if (L.ev === 'cat') return L.p > L.tf; if (L.ev === 'ball') return L.p > 1000 && L.p < L.t2 + 700; if (L.ev === 'hat') return L.p > 1300 && L.p < L.t2 + 500; return true; }   // 散步停下來
function llPose(h){ const L = LL; if (!L || L.inn) return null; const p = L.p, cur = L.says.find(s => s.w === 'h' && p >= s.a && p < s.b), o = {}, s = L.s || 1;
  if (cur) o.expr = 'happy';
  if (L.k === 'fish' || L.k === 'fishv') { const q = p - L.o; if (q < 0 && L.n) return Object.assign(o, { crouch:true, left:p > L.t1 }); const up = q > 900 && p < L.tr + 300; o.crouch = !up; o.left = L.n && cur && L.it !== 'big' ? true : false;
    if (q > 900 && q < 2100) { o.ox = q % 240 < 120 ? -1 : 0; o.expr = 'serious'; } else if (up) o.expr = L.it === 'big' || L.it === 'small' && !L.catf ? 'happy' : ['snap', 'boot', 'bucket'].includes(L.it) && !cur ? 'nervous' : L.catf && p > L.tc ? 'nervous' : o.expr;
    if (L.it === 'snap' && q > 2100 && q < 2700) o.ox = -4 * Math.sin((q - 2100) / 600 * Math.PI); if (L.it === 'big' && p > L.o + 2700 && p < L.td) { const j = flHop((p - L.o - 2700) % 1300, 4); o.up = j[0]; } return o; }
  if (!llFz()) return p > 0 && L.gone ? llPalPose(L, p, o) : null;
  o.moving = false; o.crouch = false; o.left = s < 0;
  if (L.k === 'chat') { if (L.where === 'fish') { o.crouch = true; o.left = !!cur; return o; }   /* 蹲著回話，浮標照動 */ if (L.where === 'horse' && p < L.t1) o.left = false; if (L.where === 'pray' && p < L.t1 - 300) return Object.assign(o, { crouch:true, left:false }); if (p > L.t2) o.left = s < 0; return o; }
  if (L.ev === 'ball') { const q = p - L.tk; if (q > -250 && q < 0) o.ox = -2 * s; else if (q >= 0 && q < 260) o.ox = 3 * s; }
  if (L.ev === 'cat') { o.crouch = p > L.tf + 500 && p < L.t2; o.left = L.cat.x < L.hx2; if (o.crouch) o.expr = 'happy'; }
  if (L.ev === 'hat') { const q = p - L.tc; if (q > -200 && q < 420) o.up = Math.round(Math.sin((q + 200) / 620 * Math.PI) * 9); }
  if (L.ev === 'fly') { o.left = false; if (p > 2400 && p < 6600) { o.expr = 'nervous'; o.shut = p > 4600 && p < 5400; } else if (p < 2400) o.left = p < 1200 && s < 0; else o.expr = 'happy'; }
  if (L.ev === 'sneeze') { o.expr = 'nervous'; o.shut = p > 700 && p < 1700; if (p > 1200 && p < 1500) o.up = 2; if (p > 1500 && p < 1800) o.sq = 2; }
  if (L.ev === 'candle') { o.crouch = p < 2400 || p > L.dur - 700; o.left = p > 1500 && p < 4400; o.expr = p > 1500 && p < 3900 ? 'nervous' : 'happy'; if (p > 3200 && p < 4100) o.ox = -2; }
  if (L.ev === 'hair') { o.left = false; if (p > 700 && p < L.te) { o.expr = 'ouch'; o.ox = p < 2500 ? 1 : p % 300 < 150 ? -1 : 0; } else if (p >= L.te && p < L.te + 400) o.ox = -3; }
  if (L.ev === 'bighat') { o.left = false; o.expr = p > L.te ? 'happy' : 'nervous'; if (p > 900 && p < L.te && !cur) o.ox = Math.round(Math.sin(p / 260) * 1.4); }
  return o; }
function llPalPose(L, p, o){ if (L.ev === 'teach' && p > L.tb && p < L.tb + 1500) { const q = p - L.tb; o.left = q > 500 && Math.floor(q / 200) % 2 === 1; if (q < 700) o.up = Math.round(Math.abs(Math.sin(q / 230)) * 4); else if (q > 1000) { o.sq = 2; o.expr = 'ouch'; } } return Object.keys(o).length ? o : null; }

// ---------- 畫（他後面那層） ----------
function llDraw(now){ const h = S && H(); if (!h || heroMap(h) !== 'vil') return; if (LL_OUT && !V.inside) { const o = LL_OUT, mv = !llHold(); if (o.n) llMan(o.n, o.x, o.y, now, { moving:mv, left:o.dir < 0 }); else if (o.cat) { flSh(o.x, o.y + 1, 5, .18); flPut2(f6Cat(2), o.x, o.y + 2 - (mv ? Math.floor(now / 130) % 2 : 0), o.dir < 0); } else f9Kid(o.kid, o.x, o.y, now, { moving:mv, left:o.dir < 0, hop:[0, 0] }); }
  if (V.inside || V.x == null) return; const q = S.lz && S.lz.ll, [x, y] = villagePos(h); if (LL && !LL.inn && !LL.gone) LL.hx2 = x;
  if (lzAt(h, 'fish')) llCreel(x - 10, y + 2, q);   // 魚簍從頭就在他旁邊
  { const L = LL && LL.ev === 'candle' ? LL.p : -1, g = LZ.pray.g[0], hr = hourOf(), out = L > 1300 && L < 3900; llCandle(VD[g] - 12, V_BASE + VOFF[VT[g] || 0] + 2, now, L >= 0 && L < 1300 ? L / 1300 : 0, out ? (L - 1300) / 2600 : hr >= 17.5 || hr < 5 ? -1 : -2); }   // 神殿門口一直擺著一根蠟燭，天黑才點
  const L = LL; if (!L || L.inn || L.gone) return; const p = L.p;
  if (L.n) { const go = p > L.t2, k = clamp((p - L.t0) / (L.t1 - L.t0), 0, 1); L.vis = L.sn || p >= L.t0; L.vx = go ? L.x1 + (L.x1 - L.hx > 0 ? 1 : -1) * (p - L.t2) * TF_V : L.x0 + (L.x1 - L.x0) * k; const vy = L.y0 + (L.vy - L.y0) * Math.min(1, k * 3), mv = (k < 1 && p >= L.t0 || go) && !llHold();
    if (L.vis) { const cur = L.says.find(s => s.w === 'v' && p >= s.a && p < s.b), hat = L.ev === 'hat' && p > L.tg + 500; llMan(L.n, L.vx, vy, now, { moving:mv, left:go ? L.vx < L.hx : L.vx > L.hx, expr:cur || go ? 'happy' : L.ev === 'hat' && p < L.tc ? 'nervous' : undefined }, k >= 1 || go); if (hat) llPut('hat', L.vx, vy - 15); }
    if (go && Math.abs(L.vx - cam.x) > 180 / cam.z + 24) { if (!L.bk) { L.bk = 1; llBack(L.n, L.vx); } if (L.k === 'chat' || L.ev === 'hat') L.dur = Math.min(L.dur, p + 1); } }
  if (L.ev === 'ball') { const s = L.s, far = 180 / cam.z + 14, kx0 = x + s * 44, kin = lfeW(p, 900, 2300, cam.x + s * far, kx0), go = p > L.t2, kx = go ? kx0 + s * (p - L.t2) * TF_V : kin.x, hv = p >= L.tk + 750;
    L.kx = p > 900 ? kx : null; if (p > 900) { const cat = p > L.tk && p < L.tk + 900; f9Kid(L.pi, kx, y, now, { moving:(kin.mv || go) && !llHold(), left:go ? s < 0 : s > 0, hop:cat ? flHop(p - L.tk - 150, 5) : [0, 0] }); }
    const b0 = p < 1800 ? flK(p, 0, 1800) : 1, e = 1 - (1 - b0) * (1 - b0); let bx = cam.x + s * far + (x + s * 11 - cam.x - s * far) * e, by = y, r = -s * (1 - e) * 14; if (p > L.tk) { [bx, by] = llArc(flK(p, L.tk, L.tk + 750), x + s * 11, y, kx0 - s * 6, y - 4, 16); r = p / 90; } if (hv) { bx = kx - s * 6; by = y - 3; r = 0; } L.fd = { k:'ball', x:bx, y:by + 1 }; flSh(bx, y, 3, .2); llPut('ball', bx, by + 1, { r }); }
  if (L.ev === 'cat') { const c = L.cat, sit = !c.mv; flSh(c.x, y + 1, 5, .18); flPut2(f6Cat(sit ? Math.floor(now / 500) % 2 : 2), c.x, y + 2 - (sit ? 0 : Math.floor(now / 130) % 2), sit ? c.x > x : c.d < 0); if (p > L.tf + 900 && p < L.t2) f3Top(() => emoAt('戀愛', c.x, y - 12, now)); } }
function llMan(n, x, y, now, o, tag){ flSh(x, y, 7, .2); drawSprite(ctx, n, Math.round(x), Math.round(y), false, now, Object.assign({ noEmo:true }, o)); const um = !(LL && LL.inn) ? f9UmbIf(n, x, y, now, !!o.moving, !!o.left) : 0; if (tag) nameTag(ctx, n.name.slice(0, 4), Math.round(x), Math.round(y) - KEN_TAG - um, n.aff >= 50 ? 'friend' : 'npc'); }
function llCatMove(L, dt){ const c = L.cat, h = H(), x = villagePos(h)[0]; if (L.p > L.t2) { c.x += (c.out = c.out || (c.x < x ? -1 : 1)) * TF_V * dt; c.d = c.out; c.mv = 1; return; }
  const side = c.x < x ? -1 : 1, to = x + side * (L.p > L.tf ? 11 : 17), d = to - c.x; c.mv = Math.abs(d) > 1.2; if (c.mv) { c.d = Math.sign(d); c.x += c.d * Math.min(Math.abs(d), .042 * dt); } }
function llCreel(x, y, q, g = ctx){ const b = (q && q.bag) || []; b.forEach((k, i) => llPut(k, x - 2 + i * 3, y - 4, k === 'big' ? { r:-1.2 } : {}, g)); llPut('creel', x, y, {}, g); }
function llCandle(x, y, now, wind, out, g = ctx){ llPut('candle', x, y, {}, g); if (out === -2) return; if (out < 0) { const f = Math.floor(now / 170) % 2, d = wind ? 1 + Math.round(wind * 2) : 0; f3Top(() => { flGlow(x, y - 8, 13 + f, .22); flPx(x - 1 + d, y - 11 - f + (wind ? 1 : 0), 2, 3 + f, '#ffb43c'); flPx(x - 1 + d, y - 9, 1, 2, '#fff0a0'); }, 1); } else for (let i = 0; i < 3; i++) { const k = (out * 4 + i * .33) % 1; flA(.6 * (1 - k), () => flPx(x + Math.sin(k * 6 + i) * 2, y - 9 - k * 10, 2, 2, '#c8ccd8')); } }

// ---------- 畫（他前面那層）；map.js drawVilFront 叫 ----------
function llRod(now, g){ const L = LL; if (!L || !L.it || L.p < L.o) return false; const h = H(), [x, y] = villagePos(h), p = L.p - L.o, cx = VD.pond + 14, wy = V_BASE + VOFF[VT.pond || 0] - 5, bx = cx + 2, P = (X, Y, w, q, c) => { g.fillStyle = c; g.fillRect(Math.round(X), Math.round(Y), w, q); }, line = (a, c) => { g.strokeStyle = c; g.lineWidth = 1; g.beginPath(); a.forEach(([X, Y], i) => i ? g.lineTo(X, Y) : g.moveTo(X, Y)); g.stroke(); };
  const pr = L.p - L.tr, ret = pr > 0; let hx = x + 6, hy = y - (p > 900 && !ret ? 10 : 8), tx = hx + 13, ty = hy - 12, float = true, end = [bx, wy];
  if (p < 900) end = [bx, wy + (p < 700 ? (p % 240 < 120 ? 1 : 3) : 3)];
  else if (ret) { const k = flK(pr, 200, 700); end = k < 1 ? llArc(k, tx, ty + 6, bx, wy, 12) : [bx, wy]; if (k < .25) { tx = hx + 4; ty = hy - 16; } }
  else { float = false; const bend = p < 2100 && p > 900; tx = hx + (bend ? 15 : 8); ty = hy + (bend ? -7 + (p % 160 < 80 ? 1 : 0) : -17); const k = flK(p, 1500, 2300); end = [bx + (tx + 1 - bx) * k, wy + (ty + 9 - wy) * k]; if (p < 1500) end = [bx, wy + 2]; }
  const snap = L.it === 'snap' && p > 2100 && !ret, off = L.p > L.td && !ret, sway = !float && p > 2300 ? Math.sin(p / 300) * 2 : 0; end[0] += sway;
  line([[hx, hy], [(hx + tx) / 2 + (float ? 0 : 1), (hy + ty) / 2 - (float ? 0 : 2)], [tx, ty]], '#8a5a3a'); line(snap ? [[tx, ty], [tx + 2 + Math.sin(p / 90) * 2, ty + 5]] : [[tx, ty], off ? [tx + 1, ty + 8] : end], 'rgba(240,240,240,.85)');
  if (float) { P(end[0] - 1, end[1] - 1, 3, 2, '#e84537'); P(end[0] - 1, end[1] + 1, 3, 1, '#f4eee0'); }
  if (g === ctx) { flBurst(bx, wy, p, 1500, 12, ['#ffffff', '#bee6fa', '#8fc8f0'], 5, 34, 620); if (p > 900 && p < 1500 && p % 300 < 150) flPx(bx - 5, wy + 1, 10, 1, '#dff2ff'); if (p > 200 && p < 1400) f3Top(() => emoAt('驚訝', x, y - 20, p)); if (ret) flBurst(bx, wy, pr, 700, 6, ['#ffffff', '#bee6fa'], 3, 16, 400); }
  if (snap || L.it === 'snap' || p < 1500 || ret) { return true; }
  // 東西：掛在線上 → 去處
  const im = L.it === 'big' ? 'big' : L.it, d = L.p - L.td, wig = ['small', 'big', 'frog'].includes(L.it) ? Math.sin(p / 70) * .25 : Math.sin(p / 260) * .12; let ix = end[0], iy = end[1] + (L.it === 'weed' ? 11 : 8), r = wig, show = true;
  if (L.it === 'big' && p > 2600) { const k = flK(p, 2600, 2900), up = (llPose(h) || {}).up || 0; ix += (x - ix) * k; iy += (y - 17 - up - iy) * k; r = 0; if (d > 0) { const q = flK(d, 0, 900); [ix, iy] = llArc(q, x, y - 17, x - 10, y - 2, 6); r = -1.2 * q; if (q >= 1) show = false; } if (g === ctx && p > 2900 && d < 0) f3Top(() => { [0, 1, 2].forEach(i => flTwk(x - 10 + i * 10, y - 34 + i % 2 * 6, ((p + i * 420) % 1260) / 700)); }); }
  else if (L.it === 'frog') { const k = flK(p, 2400, 2900); if (k > 0) { [ix, iy] = llArc(k, end[0], end[1] + 8, x, y - 14, 8); r = 0; } if (d > 0) { const q = flK(d, 0, 1000); [ix, iy] = llArc(q, x, y - 14, bx, wy + 2, 14); if (q >= 1) show = false; } else if (k >= 1) iy -= p % 900 < 200 ? 1 : 0; }
  else if (L.catf) { const T = L.tc - L.td, k = flK(d, 0, 700); if (d > 0) { [ix, iy] = llArc(k, end[0], end[1] + 8, x - 22, y + 13, 6); r = 0; } if (g === ctx && d > 300) { const go = d > T, X0 = cam.x - 180 / cam.z - 14, cx0 = x - 31, cX = go ? cx0 - (d - T) * .075 : X0 + (cx0 - X0) * flK(d, 300, T - 250); flSh(cX, y + 14, 5, .18); flPut2(f6Cat(2), cX, y + 15 - (d < T - 250 || go ? Math.floor(now / 110) % 2 : 0), go); if (go) { ix = cX - 9; iy = y + 11; r = 0; } if (d > T && d < T + 480) f3Top(() => emoAt('驚訝', x, y - 22, d - T)); } }
  else if (d > 0) { const q = flK(d, 0, L.it === 'small' ? 1000 : 900); if (L.it === 'small') { [ix, iy] = llArc(q, end[0], end[1] + 8, bx + 4, wy + 3, 9); r = q * 1.5; } else [ix, iy] = llArc(q, end[0], end[1] + 8, x - 10, y - 2, 8); if (q >= 1) show = false; }
  if (show) llPut(im, ix, iy, { r }, g); if (g === ctx && ['small', 'frog'].includes(L.it) && !L.catf) flBurst(bx + 4, wy, d, 1000, 9, ['#ffffff', '#bee6fa'], 7, 24, 500);
  if (g === ctx && ['boot', 'bucket', 'weed'].includes(L.it) && p > 2000 && d < 0 && p % 420 < 210) flPx(ix - 1, iy + 2, 1, 3, '#8fc8f0');   // 滴水
  return true; }
function llFront(now){ const h = S && H(); if (!h || heroMap(h) !== 'vil' || V.inside || V.x == null) return; llPopDraw(h); const [x, y] = villagePos(h), q = S.lz && S.lz.day === dk() && S.lz.k === 'fish' && S.lz.ll;
  LL_FD.forEach(f => flA(1 - f.p / 600, () => llPut(f.k, f.x, f.y)));
  if (V.mv && !V.pk && !lzAt(h, 'fish') && S.lz && S.lz.day === dk() && S.lz.k === 'fish' && (q && q.k === 'fish' || (lzNow(h) || [])[0] === 'bank')) llCreel(x + (V.left ? 8 : -8), y - 2, q);   // 提著魚簍去、提著回家，靴子水桶也一起帶走
  const L = LL; if (!L || L.inn) return; const p = L.p, s = L.s || 1;
  if (L.gone) llPalDraw(L, p, now, V.x, V_WALK + VOFF[V.t || 0]);
  if (L.ev === 'hat') { const up = (llPose(h) || {}).up || 0; if (p < L.tc) { const k = flK(p, 0, L.tc), fx = cam.x + s * (180 / cam.z + 14); llPut('hat', fx + (x - fx) * k, y - 34 + Math.sin(k * 11) * 7 + 9 * k, { r:Math.sin(k * 9) * .5 }); L.fd = { k:'hat', x:fx + (x - fx) * k, y:y - 34 + 9 * k }; for (let i = 0; i < 4; i++) flA(.5 * (1 - k), () => flPx(x + s * (40 - ((p / 6 + i * 23) % 90)), y - 12 - i * 9, 10, 1, '#ffffff')); }
    else if (p < L.tg + 500) { const k = flK(p, L.tg, L.tg + 500), a = [x, y - 18 - up], b = [L.vx, L.vy - 15]; const [ix, iy] = llArc(k, a[0], a[1], b[0], b[1], 4); llPut('hat', ix, iy + 2); L.fd = { k:'hat', x:ix, y:iy + 2 }; } else L.fd = null; }
  if (L.ev === 'fly') { const k = flK(p, 0, 2400), o = flK(p, 6500, 8200), nx = x + 3, ny = y - 11, fx = p < 6500 ? nx + (1 - k) * 40 * Math.cos(k * 7) : nx + o * 46, fy = p < 6500 ? ny - (1 - k) * 26 * Math.abs(Math.sin(k * 6 + .6)) : ny - o * 40 + Math.sin(o * 9) * 5, gl = .6 + .4 * Math.sin(p / 210); f3Top(() => { flA(1 - flK(p, 7700, 8200), () => { flGlow(fx, fy, 11, .32 * gl); flPx(fx - 1, fy - 1, 3, 3, '#f6ff9a'); flPx(fx, fy, 1, 1, '#ffffff'); }); if (p > 2500 && p < 3700) emoAt('緊張', x, y - 22, p - 2500); }, 1); }
  if (L.ev === 'sneeze') { flBurst(x + 7, y - 9, p, 1300, 9, ['#ffffff', '#dff2ff'], 3, 26, 500); if (p > 300 && p < 1200) f3Top(() => emoAt('疑惑', x, y - 22, p - 300)); }
  if (L.ev === 'bighat') { const k = flK(p, 0, 850), b = flK(p, L.te, L.te + 900), sx = x + 12, sy = y - 24, ox = (llPose(h) || {}).ox || 0; let q = p < 850 ? llArc(k, sx, sy, x, y - 8, 12) : b > 0 ? llArc(b, x, y - 8, sx, sy, 12) : [x + ox, y - 8]; flA(p < 850 ? k * 3 : 1 - flK(b, .8, 1), () => llPut('bighat', q[0], q[1])); }
  if (L.ev === 'candle' && p > 300 && p < 1500) for (let i = 0; i < 4; i++) flA(.6, () => flPx(x + 26 - ((p / 5 + i * 19) % 70), y - 5 - i * 6, 9, 1, '#ffffff')); if (L.ev === 'candle' && p > 3300 && p < 4000) { flArm(h, -1, 'up'); if (p > 3700) flTwk(x - 11, y - 12, (p - 3700) / 300, '#ffd27a'); }
  if (L.ev === 'hair' && p > 700 && p < L.te) { const c = (typeof sprLooks === 'function' && sprLooks(h).hair) || '#8a4a3a', ox = (llPose(h) || {}).ox || 0; for (let i = 0; i < 3; i++) { flPx(x + 5 + ox, y - 18 + i * 2, 7 - ox, 1, i === 1 ? c : '#3f2631'); } f3Top(() => { if (p < 2500) emoAt('驚訝', x, y - 22, p - 700); }); } if (L.ev === 'hair') f6Dust(x + 8, y - 12, p, L.te, 4);
  if (L.pop && L.n && p >= L.pop[0] && p < L.pop[1] && !llHold()) f3Top(() => llPlate(L.n.name, L.pv, L.vx, L.vy - 34, p - L.pop[0]));
  llBub(L, p, w => w === 'h' ? [x + ((llPose(h) || {}).ox || 0), y] : w === 'k' ? [x + s * 44, y + 9] : [L.vx, L.vy]); }
// 話：一次只有一個泡泡，畫在夜色上面；停住的時候先收起來，不跟問題框疊在一起
function llBub(L, p, at, top = 31){ const c = L.says.find(s => s.w && p >= s.a && p < s.b); if (!c || llHold()) return; const [x, y] = at(c.w); f3Top(() => tfSay(x, y - top, c.t)); }
function llPalDraw(L, p, now, x, y){ const f = x + 16, E = L.ev;
  if (E === 'bread') { if (p > 200 && p < L.tb) llPut('bread', x + 8, y - 1 + (p < 500 ? 4 * (1 - p / 500) : 0)); else if (p >= L.tb && p < L.dur - 500) { const k = flK(p, L.tb, L.tb + 450), eat = p > L.te, ch = eat && Math.floor(p / 260) % 2 ? 2 : 0, left = eat ? 1 - flK(p, L.te, L.dur - 600) : 1; if (left > .15) { llPut('half', x + 9 - 4 * k, y - 1 - ch, { a:Math.min(1, left * 3) }); llPut('half', x + 9 + 4 * k, y - 1 - ch, { f:1, a:Math.min(1, left * 3) }); } if (eat && ch) [[x + 5, 0], [x + 13, 1]].forEach(([X, i]) => flPx(X + (p % 5) - 2, y - 2 + i, 1, 1, '#d29a5e')); } if (p > L.dur - 1500) f3Top(() => { emoAt('開心', x, y - 22, now); emoAt('開心', f, y - 22, now); }); }
  if (E === 'teach') { if (p > 400 && p < L.tb) flArm(L.n, Math.floor(p / 420) % 2 ? 1 : -1, 6); if (p > L.tb && p < L.tb + 1000) { flArm(H(), 1, 6); flArm(H(), -1, 6); } f6Dust(x, y, p, L.tb + 1050, 6); if (p > L.te) f3Top(() => { emoAt('開心', x, y - 22, now); emoAt('開心', f, y - 22, now); }); } }

// ---------- 酒館（map.js PIP_DRAW.tavern 叫） ----------
const llTao = () => { const n = typeof npc === 'function' && npc('tao'); return n && n.alive && !((n.sick || 0) > dk()) ? n : null; };
function llBar(now){ const n = llTao(); if (!n) { RM('barkeep', 28, 34); return; } const L = LL && LL.inn ? LL : null, w = L && L.ev === 'spill' && L.p > 1500 && L.p < L.tb ? 44 + Math.round(Math.sin(L.p / 160) * 3) : null; drawSprite(ctx, n, w != null ? 42 : 32, 26, false, now, { moving:false, left:false, noEmo:true, expr:'happy' }); }   // 小莎站在吧台後面
const llMug = () => LL && LL.inn && LL.ev === 'spill' && LL.p > 500 && LL.p < LL.te ? LL : null;   // 打翻的那一杯不照原本畫
function llTavHero(){ const L = LL && LL.inn ? LL : null; if (!L) return null; const p = L.p; if (L.ev === 'tcat') { const k = flK(p, L.tb, L.tb + 700) - flK(p, L.te + 700, L.te + 1500); return { x:74 - 17 * k, y:43 + 7 * Math.min(1, k * 4), mv:k > 0 && k < 1, left:p < L.te + 700 && k > 0, nocup:k > 0 }; } if (L.ev === 'spill') { const k = flK(p, L.tb, L.tb + 700) - flK(p, L.te + 200, L.te + 900); return { x:74 - 16 * k, y:43 + 7 * Math.min(1, k * 4), mv:k > 0 && k < 1, left:p < L.te + 200 && k > 0, nocup:k > 0 }; } if (L.ev === 'bard' && p > L.tb && p < L.te) return { x:74, y:43 - (Math.floor(p / 420) % 2), mv:false, left:false }; return { x:74, y:43, mv:false, left:L.says.some(s => s.w === 't' && p >= s.a - 200 && p < s.b + 200) }; }
function llTavDraw(now, lit){ const L = LL && LL.inn ? LL : null; if (!L) return; const p = L.p, R = (x, y, w, h, c) => pR(Math.round(x), Math.round(y), w, h, c);
  if (!lit) { if (L.ev === 'spill' && p > 500 && p < L.te) { const f = flK(p, 500, 750), u = flK(p, L.tb + 900, L.tb + 1200), wipe = flK(p, 1700, L.tb); if (wipe < 1 && f >= 1) R(33 + wipe * 9, 33, Math.max(1, 12 - wipe * 11), 2, '#f08a24'); ctx.save(); ctx.translate(48, 32); ctx.rotate(-1.5 * f * (1 - u)); RM('juice', 0, 0); ctx.restore(); if (p > 1500 && p < L.tb) { llPut('cloth', 36 + Math.sin(p / 160) * 4, 36); } }
    if (L.ev === 'bard' && p > 300) { const k = flK(p, 300, 700); llPut('lute', 87, 43 + (1 - k) * 8 + (p > L.tb && p < L.te ? Math.floor(p / 180) % 2 : 0), { a:p > L.te ? 1 - flK(p, L.te, L.te + 400) : 1 }); }
    if (L.ev === 'tcat') { const j = flK(p, 600, 1050), c = f6Cat(p > 1050 && p < L.tb + 800 ? Math.floor(p / 500) % 2 : 2); let x = -8 + 26 * flK(p, 0, 600), y = 53, f = false; if (p > 600) [x, y] = llArc(j, 18, 53, 34, 35, 9); if (p > L.tb + 700) [x, y] = llArc(flK(p, L.tb + 700, L.tb + 1000), 34, 35, 51, 46, 5); if (p > L.te) { const k = flK(p, L.te, L.te + 350); [x, y] = [51 - 3 * k, 46 + 7 * k]; if (p > L.te + 350) { x = 48 - (p - L.te - 350) * .034; f = true; } } if (x > -12) flPut2(c, x, y, f); } return; }
  if (L.ev === 'bard' && p > L.tb - 1500 && p < L.te) { ctx.font = '9px Cubic11, sans-serif'; ['♪', '♫', '♪'].forEach((t, i) => { const k = ((p + i * 620) % 1860) / 1860; flA(1 - k, () => { ctx.fillStyle = ['#f3c86a', '#fff0b0', '#f29a9a'][i]; ctx.fillText(t, 82 + Math.sin(k * 6 + i * 2) * 5 - i * 7, 24 - k * 18); }); }); }
  const c = L.says.find(s => p >= s.a && p < s.b), H1 = llTavHero(); if (L.pop && p >= L.pop[0] && p < L.pop[1]) g5PSay(32, 8, (X, Y) => { llPlate(L.pn.name, L.pv, X, Y, p - L.pop[0]); }); if (c && !llHold()) g5PSay(c.w === 't' ? 32 : c.w === 'g' ? 85 : H1 ? H1.x : 74, c.w === 't' ? 8 : 21, c.t); }   // 屋裡的話要蓋在屋內畫面上面（grass5.js g5PSay）
function llTavGuest(now){ const z = S.lz, n = z && z.day === dk() && z.k === 'tchat' && npc(z.id); if (n && n.alive && n.id !== 'tao' /* 小莎在吧台後面 */) drawSprite(ctx, n, 88, 44, false, now, { moving:false, left:true, noEmo:true }); else RM('patron', 84, 44); }   // 在酒館聊天：旁邊坐的就是那位朋友

// ================= 村民對他說話，他回；聊完跳交情 =================　§I7-12（方絢 12/23 選「照順序表做」；順序表 休閒聊天_1223/事件順序表_村民對他說話.md）
// 同一位一週最多聊一次、全部一週最多三次（S.ll.wk，換週歸零，算開始的那週）；滿了村民就只自言自語
const LL_WK = 3, LL_POPT = 2100; let LL_PP = null, LL_TV = null, LL_NR = { id:null, at:0, rep:null };   // LL_PP：聊天以外單獨跳的（道別、離開酒館）；LL_TV：在酒館聊天的那晚；都不存檔
const llWk = () => { const m = llMem(); return m.wk && m.wk.d === dk() ? m.wk : (m.wk = { d:dk(), ids:[] }); }, llCount = id => { llWk().ids.push(id); };
const llFresh = n => { const w = llWk(); return w.ids.length < LL_WK && !w.ids.includes(n.id) && !['rival', 'rival2'].includes(n.role) && !n.dark && !n.kidh; };
// 聊不來的機會：合得來一成、普通兩成、不合三成半，心情很差或壓力很大多一成半；另一半、徒弟、小孩、第一個月不會；朋友不會因為閒聊掉回去
const llLow = h => (h.mood ?? 50) < 30 || (h.stress || 0) >= 70;
function llBadP(h, n){ if ((S.day < 1 && (S.gen || 1) === 1) || n.id === h.partner || n.role === 'pupil' || n.kid || n.kidh || n.aff < 1 || (n.aff >= 40 && n.aff < 41) || (n.aff >= 50 && n.aff < 51)) return 0; const c = compat(h, n); return (c > .95 ? .1 : c < .62 ? .35 : .2) + (llLow(h) ? .15 : 0); }
// 跳多少就真的加減多少；回傳真的變了多少
function llGive(id, v){ const n = npc(id); if (!n || !n.alive) return 0; const b = n.aff, m = Math.max(.05, (.7 + .6 * hx(H(), 'X')) * compat(H(), n)); affAdd(id, v > 0 ? v / m : v); return Math.round(n.aff - b); }
// 三句＋跳交情；回傳結束的時間
function llTalk(L, h, n, vi, row, t, w){ const bad = L.bad = !L.top && chance(llBadP(h, n)), cross = bad && llLow(h) && chance(.7), end = bad ? pick(LT_BAD[n.role] && chance(.6) ? LT_BAD[n.role] : LT_BAD['']) : row[6];
  return llPopAt(L, h, n, bad ? -1 : 1, llSay(L, t, [[w, llFill(row[1], n)], ['h', cross ? pick(llV(LT_CROSS, vi)) : llFill(llR(row, vi), n)], [w, llFill(end, n)]])) + 200; }
function llPopAt(L, h, n, v, t){ L.pal = n.id; L.pn = n; L.pv = v; L.pop = [t, t + LL_POPT]; L.cues.push([t, () => { L.popd = 1; L.pv = llGive(n.id, v); SFX(v > 0 ? 'ui_pick' : 'ui_no', { v:.5 }); }]); return t + LL_POPT; }
// 牌子：名字＋愛心＋1／裂開的灰心 −1（草圖_聊完跳出交情.png）；彈出來、停住、淡掉。加不上去了（已經滿了）只有愛心
const llBrk = () => haSpr('aff_brk', ['.bb.bb.', 'bBb.bbB', 'bbb.bbB', '.bb.bB.', '..b.B..', '...B...'], { b:'#a9b7cc', B:'#7482a0' });
function llPlate(name, v, x, y, el, len = LL_POPT /* 總共多久，最後 0.3 秒淡掉 */){ const t = v ? (v > 0 ? '+' : '−') + Math.abs(v) : '', neg = v < 0, k = flBack(flK(el, 0, 220)); if (k <= 0) return;
  const m = ctx.getTransform(), d = cv.width / 360, X = (m.a * x + m.e) / d, Y = (m.d * (y - 4 * flK(el, 0, 400)) + m.f) / d, F = 11, hs = Math.round(1.5 * d) / d;   // 照畫面大小畫，字比說話的泡泡（13）小一點，不跟著鏡頭放大（方絢 12/24「字太大了」）
  flA(1 - flK(el, len - 300, len), () => { ctx.save(); ctx.setTransform(d, 0, 0, d, 0, 0); ctx.imageSmoothingEnabled = false;
    ctx.font = F + 'px GenSen, Cubic11, sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; const nw = ctx.measureText(name).width, tw = t ? ctx.measureText(t).width + 4 : 0, hw = 7 * hs, w = Math.ceil(nw + hw + tw) + 16, h = 18;
    ctx.translate(Math.round(clamp(X, w / 2 + 5, 355 - w / 2)), Math.round(Y)); ctx.scale(k, k); const x0 = -Math.round(w / 2);
    ctx.fillStyle = '#3f2631'; ctx.fillRect(x0 - 2, -h - 2, w + 4, h + 4); ctx.fillStyle = neg ? '#eef2f8' : '#fff6f0'; ctx.fillRect(x0, -h, w, h); ctx.fillStyle = '#3f2631'; ctx.fillText(name, x0 + 6, -h / 2 + .5);
    ctx.drawImage(neg ? llBrk() : flHeartC(), x0 + 10 + nw, -h / 2 - 3 * hs, hw, 6 * hs); if (t) { ctx.fillStyle = neg ? '#4d5f85' : '#d8304f'; ctx.fillText(t, x0 + 14 + nw + hw, -h / 2 + .5); } ctx.restore(); }); }
// ---------- 道別、離開酒館時跳（原本 22:00 悄悄加；看不到的照舊 22:00 加） ----------
function llShow(name, v, x, y, id){ LL_PP = { name, v, x, y, id, p:0 }; SFX('ui_pick', { v:.5 }); }
const llKey = z => z.k + '|' + (z.id || ''), llAffd = z => z.affd === llKey(z);   // 這一段（跟這個人）已經跳過、加過；改去找別人就重新算
// 22:00（晚上要上工那天是 13:00、18:30）結算時人還在那裡：當下加，記著加了多少，他道別、走出酒館時才跳牌子。只在這次開著的頁面裡
let LL_SET = null;
function llSettleAff(z, v){ if (llAffd(z)) return; z.affd = llKey(z); const at = z.k === 'tchat' ? V.inside === 'tavern' : lzAt(H(), z.k), r = llGive(z.id, v); if (at) /* 人真的在那裡才跳牌子；沒去成的只加不跳 */ LL_SET = { hn:H().name, k:z.k, id:z.id, v:r, at:performance.now() }; }
const llSetOk = () => !!LL_SET && LL_SET.hn === H().name && performance.now() - LL_SET.at < 60000;
function llByeAff(n, x, y){ const z = S.lz; if (!offline && llSetOk() && LL_SET.id === n.id && LL_SET.k !== 'tchat') { const v = LL_SET.v; LL_SET = null; llShow(n.name, v, x, y - 34, n.id); return; } if (offline || !z || z.day !== dk() || z.done || llAffd(z) || z.id !== n.id || !['chat', 'date'].includes(z.k)) return; z.affd = llKey(z); llShow(n.name, llGive(n.id, z.k === 'date' ? 4 : 3), x, y - 34, n.id); }
const llPopHold = () => WR ? tfBusy() || !!(S.bq && S.bq.open) || $('mission').classList.contains('on') : llHold(1);   // 道別時時鐘本來就停著：牌子照跳，不等道別演完
function llPopTick(h, dt){ if (S.bq && !S.bqTip) bqTipSay();   // 第一次冒「？」時剛好在聊天：聊完、「？」出來才說明
  if (LL_PP && !llPopHold() && (LL_PP.p += dt) > LL_POPT) LL_PP = null; const z = S.lz;
  if (LL_SET && LL_SET.k === 'tchat') { if (!llSetOk()) LL_SET = null; else if (heroMap(h) === 'vil' && !V.inside && !V.pk) { const q = LL_SET; LL_SET = null; LL_TV = null; if (npc(q.id)) llShow(npc(q.id).name, q.v, null, 0); } return; }
  if (LL_SET && LL_SET.k !== 'tchat' && !WR && performance.now() - LL_SET.at > 1500) { const q = LL_SET; LL_SET = null; if (q.hn === h.name && npc(q.id) && heroMap(h) === 'vil' && !V.inside && !V.pk && Math.abs(V.x - VD.stage) < 40 && performance.now() - q.at < 60000) llShow(npc(q.id).name, q.v, null, 0); }   // 接著還留在廣場、沒有道別：在他頭上跳
  if (V.inside === 'tavern' && z && z.day === dk() && z.k === 'tchat' && !z.done && !llAffd(z) && PIP.shown) { LL_TV = z; return; }
  if (LL_TV && LL_TV !== z) LL_TV = null; if (LL_TV && heroMap(h) === 'vil' && !V.inside && !V.pk) { LL_TV = null; if (z.k === 'tchat' && !z.done && !llAffd(z) && z.id && npc(z.id)) { z.affd = llKey(z); llShow(npc(z.id).name, llGive(z.id, 2), null, 0); } } }
function llPopDraw(h){ const P = LL_PP; if (!P || llPopHold()) return; let x = P.x, y = P.y; if (x == null) { const q = villagePos(h); x = q[0]; y = q[1] - 34; } else if (typeof WR_N !== 'undefined' && WR_N && WR_N.n.id === P.id) x = WR_N.x; f3Top(() => llPlate(P.name, P.v, x, y, P.p)); }
// ---------- 在路上、廣場遇到 ----------
const llStay = () => !!(LL && LL.day), llSlow = () => LL && LL.day ? .1 : Infinity /* 平常不能回 1：main.js 取最小的，會把養傷、特訓的快轉壓掉 */;   // 停下來聊的時候時鐘幾乎停住，不會聊到天黑
const llDayOk = h => !offline && !!h && heroMap(h) === 'vil' && !V.inside && !V.exiting && !V.st && !V.pk && V.x != null && !wpUrgent(h) && !(h.bedDays > 0);
const llSoon = h => V.gk && VD[V.gk] != null && (VT[V.gk] || 0) === (V.t || 0) && Math.abs(VD[V.gk] - V.x) < V_SPD * vLame(h) * Math.max(1, G_MUL) * 4.5;   // 4.5 秒內就要進屋、出村：來不及回話，先不要喊他
// 他有沒有空：1＝可以停下來聊、2＝在趕路（邊走邊回一句）、0＝不要叫他
function llFree(h){ if (!turnNpc() || WR || OW || V.inside || V.pk || V.st || V.x == null || heroMap(h) !== 'vil' || Math.abs(V.y - V_WALK) > 1 || llOther0() || llHold() || vCarry() || famGrief(h) || llWhere(h)) return 0; if (hwOn(h)) return V.mv ? 2 : 0;   /* 受傷走回來 */ if (h.bedDays > 0) return 0;
  const z = lzOn(h), walk = V.mv || !!LZ_W; if (z && !V.mv && !LZ_W && !(z.k === 'shop' && lzAt(h, 'shop'))) return 0;   // 正在祈禱、練習、跟朋友在一起：不去打斷
  if (V.exiting || meWith() || wpUrgent(h) || bigWait(h) || routineNow(h) || ['clinic', 'office'].includes(V.gk) || V.gk === 'home' && V.mv || !llIdle(h) || llWet()) return V.mv ? 2 : 0;
  return walk || z || !V.gk || V.gk === 'home' ? 1 : 0; }   // 沒事站在家門口、在街上閒晃也算有空
const llIdle = h => ['home', 'idle', 'rest'].includes(h.act) || h.act === 'mission' && ['free', 'home'].includes(mPhase(h));   // 沒在工作：在家、委託還沒開始或今天收工了
const llOther0 = () => gmStay() || (typeof TS !== 'undefined' && !!TS) || tfOther(1) || (typeof CH !== 'undefined' && !!CH) || !!V.look || sleeping();
function llMeet(now, list, near){ const R = LL_NR, h = H(); if (offline || !h) return; if (R.rep && (R.rep.h !== h.name || now > R.rep.at + 1000)) R.rep = null;   /* 隔太久（進屋了、換人了）就不講 */ const hr = hourOf();
  if (R.rep) { if (now < R.rep.at && !V.pk) return;   /* 臨時改去別的地方、正要進門：馬上回 */ const t = R.rep.t; R.rep = null; if (!V.inside && heroMap(h) === 'vil' && !llHold()) say(t); return; }
  if (!near) { R.id = null; return; } if (hr < 7 || hr > 21 || now - R.at < 15000 || NTS.id && now < NTS.until || BUB.cur) return;   /* 有人正在說話：等說完再看，這次不算看過（試跑：原本旁邊有人自言自語就整段錯過，走一上午都遇不到） */ if (R.id === near && now < R.next) return; const first = R.id !== near; R.id = near; R.next = now + 12000;   // 剛走到誰旁邊看一次，一直站在旁邊就 12 秒再看一次
  if (first && !chance(.6)) return; const e = list.find(([n]) => n.id === near), k = e && llFree(h); if (!k) return; const [n, p] = e;
  if (n.kidh || n.ret || (p.t || 0) !== (V.t || 0) || p.cl || p.in || (n.sick || 0) > dk() || ['rival', 'rival2'].includes(n.role) || byeWait() === n) return;
  if (!llFresh(n)) return;   /* 這週聊滿了：村民不再對他開口 */
  if (k === 2 && llSoon(h)) return;
  if (k === 2) { const C = LT_HI.filter(r => hwOn(h) && (h.hw.k !== 'sick' || bedIll(h)) ? r[2] === (h.hw.k === 'sick' ? 3 : 2) /* §D4-2e */ : !r[2] || r[2] === 1 && hr < 10.5), r = pick(C); R.at = now; Object.assign(NTS, { id:n.id, t:llFill(r[0], n), until:now + 1900 }); NTS.next = now + 9000; R.rep = { t:llV(r[1], llVi(h)), at:now + 2000, h:h.name }; return; }
  if (guestIds().includes(n.id)) return; const L = llDayMake(h, n); if (!L) return; R.at = now; LL = L; LL_W.z = L.z; LL_W.k = 'day'; LL_W.id = undefined; llCount(n.id); llMem().seen[L.seen] = dk(); V.mv = false; V.left = L.s < 0; }
function llDayMake(h, n){ const vi = llVi(h), [hx, hy] = villagePos(h), L = { z:{}, k:'chat', where:'day', day:1, p:0, dur:0, says:[], cues:[], s:0, hx, y:hy, n:null }, p = vilPos.get(n.id), T = ntTopics().filter(t => LT_TOP[t.k] && llOld('top_' + t.k) >= LL_SEEN); let row;
  if (T.length && chance(.6)) { const t = T[0]; row = ['', llOne(t.to), ...LT_TOP[t.k]]; L.top = 1; L.seen = 'top_' + t.k; }
  else { row = llPickOld(LT_DAY.filter(r => { const q = r[0].replace('+', ''); if (q === 'd') return hourOf() < 17; return (!q || (q === 'v' ? !NT_ROLE[n.role] : n.role === q)) && (!r[0].startsWith('+') || (n.aff || 0) >= 50); }), r => 'c_' + r[1].slice(0, 8)); if (!row) return null; L.seen = 'c_' + row[1].slice(0, 8); }
  llCome(L, h, n, Math.sign(p.x - hx) || 1, 20); L.t2 = L.dur = llTalk(L, h, n, vi, row, L.t1 + 250, 'v') + 100; return L; }
// 聊完、中途被叫走：村民從站的地方接著走他自己的路，不跳回原位
function llPut0(L){ const p = L.n && vilPos.get(L.n.id); if (p) { p.x = L.vx; p.y = L.vy - VOFF[p.t || 0]; p.w = 1; } }

// ---------- 接到原本的地方 ----------
const llMute = f => { const e0 = emoAt; emoAt = () => {}; try { return f(); } finally { emoAt = e0; } };   // 演的時候，平常輪流冒的表情圖先收起來
{ const s0 = lzShow; lzShow = function(now){ return LL ? llMute(() => s0(now)) : s0(now); }; }
{ const g0 = lzGuest; lzGuest = function(now){ return LL ? llMute(() => g0(now)) : g0(now); }; }
const llGuest = () => { const a = []; if (LL && LL.n && !LL.gone && !LL.inn && !LL.bk) a.push(LL.n.id); if (LL_OUT && LL_OUT.n) a.push(LL_OUT.n.id); return a; };   // 走過來的那位從路上收走，不會同時出現兩個
{ const m0 = drawMap; drawMap = function(now){ try { llFrame(performance.now()); } catch (e) { LL = null; if (!scnErr++) console.error(e); } return m0.apply(this, arguments); }; }
{ const v0 = drawVilGuests; drawVilGuests = function(now){ v0(now); try { llDraw(now); } catch (e) { if (!scnErr++) console.error(e); } }; }
{ const n0 = ntTick; ntTick = function(now, list, hv, near){ if (!LL && arTwo(H(), 1)) { NTS.id = null; NTS.q = []; return null; } /* §A3-10-約 對打時旁邊的人不插話 */ if (!LL && list.length && hv != null) try { llMeet(now, list, near); } catch (e) { if (!scnErr++) console.error(e); } if (LL) { NTS.id = null; NTS.q = []; return null; } return n0.apply(this, arguments); }; }   // 演的時候，旁邊的人不插話
{ const b0 = bqHide; bqHide = function(sc){ return !sc && (llStay() || !!LL_PP) || b0(sc); }; }   // 路上聊天時「？」先不冒、不倒數，聊完才出現；交情牌子跳完才冒（sc＝tfBusy 在問，不能算停住，不然會互等）
