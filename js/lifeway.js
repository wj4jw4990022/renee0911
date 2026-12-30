// §B8　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · lifeway.js：八條人生故事怎麼分配、什麼時候演、共用的說話和演出（方絢 12/24「做滿8條」、大綱和草圖看過「可以」）
//   每一條的整頁內容在 lw_soup.js、lw_kid.js…；場景在 lwroom1～8.js；台詞在 lifeway_lines.js
//   h.lw＝{ r:哪一條, s:演完第幾段（0～6）, at:下一段最早哪一週, lm:上一段是第幾個月, lk:上一段是第幾週, ch:{ 段:選了第幾個 }, d:{ 那一條自己要記的 }, rd:退休晚幾個月才提, end:1 }
//   S.lwU＝這間事務所走過的路線（選人時先給沒走過的）；S.lwKeep＝換人以後還留在事務所、村子裡的東西 [{ r, s, ch }]，S.lwHold＝現在這位的（換人時搬過去）
//   順序：徽章、吵架、受傷、那袋錢、頂罪、黑暗故事都先演，這週沒有別的才輪到人生故事；離線不演也不會錯過
'use strict';
const LW = {};
(() => {
// 數字：方絢 12/30 定案（第 1 位勇者第一段第 5 個月、信任每條前五段 +2 最後 +4，其他照 12/25 的）
const N = LW.N = { gap:4 /* 跟別的故事至少隔幾週 */, late:8 /* 比預定的月份晚了：兩段之間至少隔幾週 */, first:2 /* 遊戲前幾個月不演 */, grief:4 /* 他家裡有事、村裡辦喪事：再等幾週 */, retire:17 /* 第 6 段最晚在退休前幾個月：年終剩 15 個月以內他就會第一次提退休，要排在那之前 */, wait:3 /* 還沒演完，退休最多晚幾個月提 */, fx:{ trust:2, mood:6 } };
const MON = [3, 20, 36, 52, 67, 79];   // 來了第幾個月演哪一段
const KEYS = ['湯', '人', '師', '單', '襪', '號', '爸', '龍'];
const R = LW.R = {};   // 每一條：{ n:名字, mon:幾月演, seg:[{ op:「！」之前, pg:h => 整頁, ok:h => 能不能演 }] }
const gone = h => !h || ['dead', 'retired', 'left', 'dying'].includes(h.act);
const of = LW.of = h => (h && h.lw && R[h.lw.r]) ? h.lw : null;
LW.is = (r, h) => { const w = of(h || H()); return !!w && w.r === r; };
LW.ch = (seg, h) => { const w = of(h || H()); return w ? w.ch[seg] : null; };
const months = h => S.day - (h.joined ?? h.born ?? 0);

// ================= 分配：第 1 位隨機抽湯、人、單；之後照來歷，沒走過的先走 =================
const used = r => (S.lwU || []).includes(r), kin = h => String(h.rel || '');
const kidOf = h => !!(h.child || h.kidWait || (h.kids && h.kids.length));
const outside = h => /從別村來|慕名而來|遠方國度|停權過/.test(kin(h));
const want = LW.want = h => { const t = kin(h) || String(h.tag || '');
  if (/小時候聽過/.test(kin(h) + ' ' + (typeof h.tag === 'string' ? h.tag : ''))) return [];   /* §村-2 在村子裡長大的：八條的身世都對不上（外地來的、帶著孩子、老家很遠），先不分配 */ if (/徒弟/.test(t)) return ['師']; if (/孩子/.test(t)) return ['爸']; if (h.exRival === 0) return ['號']; if (/遠方國度/.test(t)) return ['龍', '人', '單']; if (h.excon || /停權過/.test(t)) return ['單'];
  if (/從別村來/.test(t)) return ['襪', '單', '湯', '人']; if (/慕名而來/.test(t)) return ['襪', '湯', '人']; if (h.exRival != null) return ['單', '湯']; return ['湯', '人', '單']; };
const fits = (r, h) => R[r] && (r !== '人' || !kidOf(h)) && (!['湯', '襪'].includes(r) || homeFar(h)) && (!R[r].can || R[r].can(h));
const homeFar = h => { try { const F = famOf(h); return F.home !== 'village' && !(famGone(F.mom) && famGone(F.dad)); } catch (e) { return true; } };
LW.homeFar = homeFar;
const last = () => { const U = S.lwU || []; return U[U.length - 1]; };   // 剛走完的那條不馬上再來一次：徒弟接徒弟、孩子接孩子時換一條
function draw(h){ const W = want(h), L = (W.length === 1 && W[0] === last() ? ['人', '單', '湯'] : W).filter(r => fits(r, h)); if (!L.length) return null; const n = L.filter(r => !used(r)), one = /從別村來|慕名而來|遠方國度/.test(kin(h)) && n.length ? n[0] : null;   // 外地來的：最合來歷、還沒走過的先走
  return one || pick(n.length ? n : L); }
function assign(h){ if (!h || h.lw || gone(h) || S.needPick) return; const r = draw(h); if (!r) { h.lw = { r:'', s:0, ch:{}, d:{} }; return; }
  h.lw = { r, s:0, ch:{}, d:{} }; (S.lwU = S.lwU || []).includes(r) || S.lwU.push(r); if (S.lwU.length >= KEYS.length) S.lwU = [r]; if (R[r].start) R[r].start(h); save(); }
LW.own = h => LW.is('師', h) && (S.npcs || []).some(n => n.role === 'elder' && n.alive && n.name === h.lw.d.m);   // 走「差三下」而且師父還在
LW.fresh = o => want(o).some(r => !used(r)) ? 1 : 0;   // sim.js makeCands：外面來的，先給還沒走過的來歷

// ================= 輪到第幾段 =================
const tgt = (h, i) => { const w = of(h), r = R[w.r], M = r.mon || MON; let m = i === 0 && r.first && S.gen === 1 ? r.first : M[i]; if (i > 0) try { const e = tenureMo(h) - N.retire, z = M[5]; if (e < z) m = Math.round(m * Math.max(.4, e / z)); } catch (e) {} return m; };   // 做不久的勇者：整條照比例提早
const mourn = () => !!(elderIll() || S.day - (S.fnAt ?? -99) <= 1 ||S.graveGo || (S.byeL || []).length || S.byeV || (S.lfeQ || []).some(x => x.k === 'grave'));
const wet = () => S.weather === 'rain' || S.weather === 'snow' || S.weather === 'storm';
const pid = (r, i) => 'w' + KEYS.indexOf(r) + i;
LW.pid = pid;
function due(h){ const w = of(h); if (!w || w.end || gone(h) || h.jl || offline) return null; const r = R[w.r], i = w.s, G = r.seg[i]; if (!G) return null;
  if (S.day < N.first || w.lm === S.day || dk() < (w.at || 0) || (S.debtDays || 0) >= 2 || typeof DKR !== 'undefined' && DKR.lock()) return null;
  if (S.ckEw != null && dk() - S.ckEw < N.gap || w.lk != null && dk() - w.lk < (w.soon || N.late)) return null;
  const ask = w.go || w.w0;   // 他已經開口、你說晚一點的：到了就來，不看月份
  if (!ask && months(h) < tgt(h, i)) return null; if (G.ok && !G.ok(h, w)) return null;
  if (mourn() || typeof famGrief === 'function' && famGrief(h)) { w.at = dk() + N.grief; return null; }
  if (G.out && wet() || G.snow && S.weather !== 'snow') return null;
  if (typeof g5ArmWk === 'function' && (g5ArmWk() || (S.g5 || {}).arm === dk())) return null;   // §中-1 第 1 位勇者第 5 個月起：留給比腕力的那一週、問過比腕力的那一週不演（grass5.js 那邊也讓：這週演過故事就改天）
  if (w.r === '單' && S.day === (S.lwNo || -1)) return null;   // 鐵匠的名單、半夜魔物闖村：不在同一個月
  return pid(w.r, i); }
LW.due = due;
{ const m0 = CKB.more; CKB.more = h => m0(h) || due(h); }
{ const o0 = CKB.other; CKB.other = h => { const w = of(h); return o0(h) || !!w && !w.end && (['單', '龍'].includes(w.r) || w.lm === S.day); }; }   // 走「還不完的名單」「他沒打過龍」的不遇到徽章故事；那個月演過人生故事的，徽章、吵架、受傷硬撐先不開始

// 演的那天他晚一點出門：早上到下午的段落，等到那段開始以後再一個多小時（map.js huntWake 會問）；不然天天打怪的勇者白天都不在，永遠輪不到
{ const k0 = CKB.wake; let C = { t:'', v:0 }; CKB.wake = h => { const v = k0(h); if (v >= 10 || offline || !h || h !== H() || !of(h) || typeof defWeek === 'function' && defWeek() || S.agOut /* 你出門跑業務：「！」不會開，不用留他 */ || typeof stkOn === 'function' && stkOn(h) || typeof twLock === 'function' && twLock()) return v; const t = dk() + '|' + (S.ckEw === dk()) + (S.ckNo === dk()) + S.weather + (S.agOut ? 1 : 0); if (C.t !== t) { const d = CKB.due(), O = d && d === due(h) ? CKB.OPN[d] : null; C = { t, v:O && O.h[0] < 17 ? Math.max(9.5, Math.min(O.h[0] + 1.6, O.h[1])) : 0 }; } return Math.max(v, C.v); }; }
// 今天輪到一段人生故事、時段還沒過：「你這次可以待多久？」先不問（stay.js cpyTav；CKB.am／CKB.eve 只管早上 11 點前、晚上 6 點後結束的，人生故事很多段落在中間）
CKB.mid = () => { try { const h = H(); if (offline || S.agOut || !h || heroMap(h) !== 'vil') return false; const d = CKB.due(), O = d && d === due(h) ? CKB.OPN[d] : null; return !!O && O.h[1] <= 18 /* 晚上的交給 CKB.eve（中午才開始擋） */ && hourOf() < O.h[1]; } catch (e) { return false; } };
// 上一位是怎麼走的：離開事務所、被挖角的，徒弟和孩子不演「師父／爸爸過世了」那兩條
LW.leftBy = n => { const w = (S.wall || []).filter(x => x.name === n).pop(), e = (S.npcs || []).find(x => x.role === 'elder' && x.name === n); return !!w && !e && (w.act ? w.act === 'left' : w.end === '離開'); };

// ================= 說話 =================
const voc = h => ({ timid:'timid', cheery:'sunny' })[h.trait] || voiceOf(h), LAST = {};
LW.voc = voc;
const fill = t => { const h = H(), w = of(h), d = (w && w.d) || {}; let x = t.replace(/\{n\}/g, h.name).replace(/\{m\}/g, d.m || '師父').replace(/\{s\}/g, d.s || '小可').replace(/\{k\}/g, d.k || '小米'); return R[w.r].fill ? R[w.r].fill(x, h) : x; };
const L = LW.L = (slot, v) => { const w = of(H()), g = LWL[w.r][slot] || {}, a = g[v || voc(H())] || g.none || ['……'], k = w.r + slot, b = a.filter(x => x !== LAST[k]); return fill(LAST[k] = pick(b.length ? b : a)); };
const nar = (s, c, t, o) => Object.assign({ s:'L' + s, c, t:fill(t) }, o), me = (s, c, g, o) => Object.assign({ s:'L' + s, c, who:H().name, t:L(g) }, o), np = (s, c, who, g, o) => Object.assign({ s:'L' + s, c, who:fill(who), t:L(g) }, o);
const said = (s, c, who, t, o) => Object.assign({ s:'L' + s, c, who:who ? fill(who) : H().name, t:fill(t) }, o);   // 前後呼應、一字不改的句子
const opt = (ic, t, sm) => [ic, t, sm];
LW.T = { nar, me, np, said, opt, fill };
// 一段演完：n＝第幾段（1 起）、c＝選了第幾個、line＝他的一生寫什麼
LW.done = (h, n, c, line, fx) => { const w = h.lw; w.s = n; w.ch[n] = c; w.lm = S.day; w.lk = dk(); delete w.go; delete w.w0; delete w.at; delete w.soon; Object.entries(Object.assign({}, N.fx, fx)).forEach(([k, v]) => adj(k, v)); if (line) logLife(fill(line)); if (n >= R[w.r].seg.length) w.end = 1; };
LW.free = h => !offline && !S.agOut && !busyAway(h) && !heroHidden(h) && heroMap(h) === 'vil' && !(typeof ckPageOn === 'function' && ckPageOn()) && !(S.debtDays >= 2) && !(h.bedDays > 0) && !famGrief(h);   // 他人在村子、手上沒事：自己冒出來的小訊息才寫
LW.later = (h, wk) => { const w = h.lw; w.w0 = 1; w.soon = wk; w.at = dk() + wk; w.lm = S.day; };   // 你說晚一點：過幾週他再來問一次
LW.add = (key, D) => { R[key] = D; D.seg.forEach((G, i) => { const id = pid(key, i); CKB.PG[id] = h => { const P = G.pg(h, h.lw); if (P.ask && P.ask.sc) P.ask = Object.assign({}, P.ask, { sc:'L' + P.ask.sc }); P.lw = 1; if (D.ats) { P.ats = P.ats || {}; for (const k in D.ats) P.ats['L' + k] = D.ats[k]; } /* 左上角的地點跟著場景換（crookplay.js atNow） */ if (G.stay) { const e0 = P.end; P.end = () => { if (e0) e0(); try { if (CKB.stayIn) CKB.stayIn(h, G.stay[0], G.stay[1]); } catch (e) {} }; } /* 旁白寫他回家、睡了的：演完地圖上他留在屋裡 */ return P; }; const O = G.op, E = { h:O.h, e:O.e, m:O.m, w:O.w, no:O.no }; Object.defineProperty(E, 'l', { get:() => typeof O.l === 'function' ? fill(O.l(H())) : O.t ? fill(O.t) : L(O.l) }); CKB.OPN[id] = E; }); };
// 選完再問一題（ckPlay 的 pick 回傳的陣列上掛 ask、pick）
LW.next = (beats, ask, pickF) => { beats.ask = Object.assign({}, ask, { sc:'L' + ask.sc }); beats.pick = pickF; return beats; };

// ================= 退休：第 6 段還沒演完，最多晚三個月提 =================
{ const r0 = retireTick; retireTick = function(h){ const w = of(h); if (w && !w.end && w.s >= 4 && !offline && tenureMo(h) - (servedMo(h) + 1) <= 0 && !(h.retAsked || h.retStay)) { if ((w.rd || 0) < N.wait) { w.rd = (w.rd || 0) + 1; return false; } } return r0.apply(this, arguments); }; }

// ================= 場景放進同一張表、村子裡看得到的東西 =================
const SC = {};
LW.scenes = S0 => { for (const k in S0) if (S0[k] && S0[k].d) { const E = S0[k]; if (SC[k] && SC[k] !== E) console.error('人生故事的場景名字重複：' + k); SC[k] = E; CKSC['L' + k] = (g, q, bx, w, h, F, t, c) => E.d(g, q, bx, w, h, F, t, c); } };
const err = e => { if (!LW.err) { LW.err = 1; console.error(e); } }, run = (f, ...a) => { try { const w = of(H()); if (w && R[w.r][f]) R[w.r][f](...a, H(), w); } catch (e) { err(e); } };
{ const o0 = PIP_DRAW.office; PIP_DRAW.office = function(h, now, c){ o0.apply(this, arguments); run('wall', ctx, now, c); if (S.lwKeep) S.lwKeep.forEach(k => { const f = R[k.r] && R[k.r].keep, w = of(H()); if (f && !(w && w.r === k.r && w.s >= 1)) try { f(ctx, now, k); } catch (e) { err(e); } }); }; }   // 事務所牆上
{ const c0 = DKB.chair; DKB.chair = now => { c0(now); run('vil', now); if (S.lwKeep) S.lwKeep.forEach(k => { const f = R[k.r] && R[k.r].keepV, w = of(H()); if (f && !(w && w.r === k.r && w.s >= 1)) try { f(now, k); } catch (e) { err(e); } }); }; }   // 村子裡的地上
LW.seen = x => Math.abs(x - cam.x) < 180 / cam.z + 40;
LW.sit = (c, x, y, a) => { ctx.save(); if (a != null) ctx.globalAlpha = a; ctx.drawImage(c, Math.round(x - c.width / 2), Math.round(y - c.height)); ctx.restore(); };

function hold(h){ const f = S.lwLk; if (!f || f.g !== S.gen) { if (f) S.lwLp = f; const l = sprLooks(h); S.lwLk = { g:S.gen, n:h.name, sex:h.sex, c:h.cls, sd:sprSeed(h), look:{ hair:l.hair, skin:l.skin, style:l.style } }; }   // 記住上一位的樣子：他過世或離開以後，「你比較認識他」的回憶和照片還畫得出來
  const o = S.lwHold, w = h.lw; if (o && o.g !== S.gen) { if (o.s >= 1 && R[o.r] && (R[o.r].keep || R[o.r].keepV)) { S.lwKeep = (S.lwKeep || []).filter(k => k.r !== o.r).concat({ r:o.r, s:o.s, ch:o.ch, d:o.d, g:o.g, n:o.n }); } S.lwHold = null; }
  if (w && w.r) S.lwHold = { g:S.gen, n:h.name, r:w.r, s:w.s, ch:w.ch, d:w.d }; }
function tick(){ if (!S || !S.hero || offline) return; const h = H(); if (!h || gone(h)) return; hold(h); if (!h.lw) assign(h); run('tick'); (S.lwKeep || []).forEach(k => { const f = R[k.r] && R[k.r].keepT; if (f) try { f(h, k); } catch (e) { err(e); } }); }
setInterval(() => { try { tick(); } catch (e) { err(e); } }, 1000);
LW.assign = assign;
})();
