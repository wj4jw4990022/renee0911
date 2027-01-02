// §I2-9 §J1　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · pasthero.js：以前的勇者要記的東西（方絢 2027/1/1 定案：20 件大事、6 張照片；畫面在 menu10.js 紀錄・前幾位勇者）
//   離開那一刻：還沒收進相簿的大事照先收給他 → 從整個年表挑 20 件 → 家人、遺憾、稱號、最後說的話一起存（S.wall 那一筆）
//   簽下一位以後：鎖住他的 6 張照片（lk，跟合照的 kp 分開，不然回來坐坐會找不到老照片）；離開以後的事記在 aft，最多 8 行
'use strict';
const PH_N = 20, PH_PIC = 6, PH_AFT = 8;
const phMom = h => ['mom', 'dad'].map(k => h && h.fam && h.fam[k] && h.fam[k].n).filter(Boolean);
// 每一種大事：[第幾級, 認哪一句, 同一種的併成這句（沒寫＝不併）]；上面的先留
const PH_R = [
  [1, t => /^(瞞著經紀人獨自挑戰)/.test(t) ? 0 : [BOSS.n, BOSS2.n].some(n => new RegExp('^打倒(第 \\d+ 次復活的)?' + n).test(t)), t => t.includes(BOSS2.n) ? `打倒${BOSS2.n}` : `打倒${BOSS.n}`],
  [1, t => /^打倒.+的守門/.test(t), t => t], [1, t => /武鬥大會冠軍$/.test(t), () => '武鬥大會冠軍'], [1, t => /「年度最佳勇者」$/.test(t), () => '獲選「年度最佳勇者」'],
  [1, t => /^和.+結婚$/.test(t)], [1, t => /^孩子.+出生$/.test(t)], [1, t => /救回一命$/.test(t), t => t],
  [1, (t, h) => /^媽媽過世|^沒能見到媽媽最後一面$/.test(t) || phMom(h).some(n => t.startsWith(n) && !/^\S*(成為朋友|分開)$/.test(t))], [1, t => /停權$/.test(t)],
  [2, t => /^轉職成為/.test(t)], [2, t => /^買下自己的房子$/.test(t)], [2, t => /^用自己的積蓄/.test(t)], [2, t => /^走完故事「/.test(t)], [2, t => /「年度最佳搭檔」$/.test(t), t => t.replace(/第 \d+ 年/, '')],
  [2, t => /賽馬大會冠軍$/.test(t), t => t], [2, t => /從此跛腳$/.test(t)], [2, t => /^(帶頭擊退了|在村口擋住了|勉強守住了)(怪物潮|來攻村的怪)$|^在大門外擋住了.+的怪$/.test(t), () => '守住了村子'], [2, t => /^(跟你說了真正想過的人生|坦白自己其實是)/.test(t)],
  [3, t => /重傷臥床$/.test(t), () => '重傷臥床'], [3, t => /^(買了自己的馬|收到經紀人送的馬|拍賣會得到的名馬)/.test(t)], [3, t => /^(親手救回|花錢請人救回)/.test(t)] ];
const phKind = (t, h) => { const i = PH_R.findIndex(r => r[1](t, h)); return i < 0 ? null : [PH_R[i][0], i, PH_R[i][2]]; };
const PH_SIGN = '跟你簽約，開始當勇者';
// 挑大事：簽約和離開一定在；同一種併成一行寫幾次（記第一次的日期）；超過的從第三級、第二級最早的開始不留；最後照時間排
function phPick(h){ const A = (h.log || []).filter(x => x && x.t), end = [...A].reverse().find(x => x.t === h.endWhy), M = new Map(), sg = A.find(x => x.t === PH_SIGN);
  A.forEach((x, i) => { if (x === end || x === sg) return; const k = phKind(x.t, h); if (!k) return; const key = k[2] ? k[2](x.t) : x.t + '|' + i, o = M.get(key); if (o) { o.n++; o.t = key; } else M.set(key, { d:x.d, a:Math.floor(x.age || 0), t:x.t, n:1, r:k[0], o:k[1], i }); });
  const L = [...M.values()], max = PH_N - 1 - (end ? 1 : 0), big = L.filter(x => x.r < 3); L.filter(x => x.r === 3).reverse().forEach(x => { if (big.length < max) big.push(x); });
  while (big.length > max) { const two = big.filter(x => x.r > 1), P = (two.length ? two : big).sort((a, b) => a.i - b.i); big.splice(big.indexOf(P[0]), 1); }
  big.sort((a, b) => a.i - b.i); const j = h.joined ?? h.born;
  return [{ d:j, a:Math.floor(h.age0 != null ? h.age0 : h.age), t:PH_SIGN, n:1, r:0, o:-2 }, ...big, ...(end ? [{ d:end.d, a:Math.floor(end.age || h.age), t:end.t, n:1, r:0, o:-1 }] : [])].map(({ i, ...x }) => x); }
// 「他的一生」只放最重要的幾件（方絢：7 件），照時間排
const phTop = (B, n) => { const S1 = new Set([...B].map((x, i) => [x, i]).sort((a, b) => a[0].r - b[0].r || a[0].o - b[0].o || b[1] - a[1]).slice(0, n).map(x => x[0])); return B.filter(x => S1.has(x)); };
const phTx = x => x.n > 1 ? `${x.t} ${x.n} 次` : x.t;
const phOf = h => [...(S.wall || [])].reverse().find(w => w.gen === h.gen && w.name === h.name) || null;
const phW = g => (S.wall || []).find(w => w.gen === g) || null;
const phMo = h => S.day - (h.joined ?? h.born);

// 這個月、上個月還沒收進相簿的那張，收給他（不然換月時會跑到下一位的相簿）
function phShot(h){ const m = S.mShot; if (!m) return; S.mShot = null; if (!m.img || (m.score || 0) < 3 || S.day - m.day > 1) return; albLoad().push({ g:h.gen || S.gen, d:m.day, age:Math.floor(h.age), t:m.txt, img:m.img, nm:h.name, z:m.z, sc:m.score }); albSave(); }
// 「他的一生」出來的那一刻（openEnd 放上歷代牆之後）：只做一次；舊存檔停在這個畫面的，整個年表還在，補做
function phEnd(h, rg, happy){ phShot(h); const w = phOf(h); if (!w || w.big) return; const p = h.partner && npc(h.partner), F = h.fam || {}, wed = (h.log || []).filter(x => x.t && /^和.+結婚$/.test(x.t)).pop();
  w.big = phPick(h); w.mo = phMo(h); w.ttl = h.title || ''; w.say = lastWord(h).replace(/^「|」$/g, ''); w.rgt = rg.filter(r => r.lv > 0).map(r => r.n);
  const mate = p ? p.name : F.mate && F.mate.n ? F.mate.n : wed ? wed.t.replace(/^和|結婚$/g, '') : '', kids = (h.log || []).map(x => (String(x.t || '').match(/^孩子(.+)出生$/) || [])[1]).filter(Boolean);
  if (h.child && h.child.name && !kids.includes(h.child.name)) kids.push(h.child.name); w.fam = { mate, wed:h.married || wed || F.mate && F.mate.wed ? 1 : 0, kids:[...new Set(kids)] };
  const X = S.exHero; if (h.act === 'left' && X && X.n === h.name && /挖角/.test(h.endWhy || '')) { w.toN = X.r; phAft(w, `去了${X.r}`); } save(); }

// ---------- 離開以後 ----------
function phAft(w, t, k, d){ if (!w) return; const A = w.aft = w.aft || []; if (A.length && A[A.length - 1].t === t) return; A.push(Object.assign({ d:d ?? S.day, t }, k ? { k } : {}));
  if (A.length > PH_AFT) { const V = A.filter(x => x.k === 'vis'); if (V.length > 2) w.aft = A.filter(x => x.k !== 'vis' || x === V[0] || x === V[V.length - 1]); } while (w.aft.length > PH_AFT) w.aft.splice(1, 1); }
const phVis = (e, y) => phAft(phW(elvGen(e)), `回來坐坐，第 ${y} 年`, 'vis');
// 過世：先寫有沒有見到最後一面，再寫過世；遺產那一句由 elderWill 接著記
function phDie(e, w){ w.died = Math.floor(e.age); phAft(w, e.met ? '你趕上了最後一面' : '沒有見到最後一面', 0, e.diedAt); phAft(w, '在村子裡過世', 0, e.diedAt); }   // 下個月才補記，日期寫他真的過世那個月

// ---------- 鎖住 6 張照片 ----------
const PH_PR = [/魔王/, /守門/, /冠軍/, /最佳勇者/, /結婚|婚禮/, /出生|孩子/, /救/, /過世|離世/];
function phLock(w){ if (!w || w.pk) return; w.pk = 1; const sc = p => { const i = PH_PR.findIndex(r => r.test(p.t || '')); return i < 0 ? 99 : i; };
  const L = albLoad().filter(p => p.g === w.gen && (!p.nm || p.nm === w.name) && !p.kp && p.img && (p.sc == null || p.sc >= 3)).map((p, i) => [p, sc(p), i]).sort((a, b) => a[1] - b[1] || (b[0].sc || 0) - (a[0].sc || 0) || b[2] - a[2]);
  L.slice(0, PH_PIC).forEach(x => { x[0].lk = 1; }); if (L.length) albSave(); }

// ---------- 簽下一位 ----------
const phSign = h => { if (h && !(h.log || []).some(x => x.t === PH_SIGN)) (h.log = h.log || []).unshift({ d:h.joined ?? h.born ?? S.day, age:h.age, t:PH_SIGN }); };
// 放在最外層：elder.js 拍完退休那天的合照之後才鎖照片
{ const n0 = nextGen; nextGen = function(i){ const old = H(); try { phShot(old); } catch (e) { console.error(e); } const r = n0.apply(this, arguments);
  try { if (H() !== old) { phSign(H()); const w = phOf(old), e = old.act === 'retired' && npc('elder' + old.gen); if (w) { if (e) phAft(w, `退休後${elderJob(e)}`); phLock(w); } if (typeof save === 'function') save(); } } catch (er) { console.error(er); } return r; }; }
{ const p0 = pickHero; pickHero = function(){ const r = p0.apply(this, arguments); try { if (S && S.hero) phSign(S.hero); } catch (e) { console.error(e); } return r; }; }
// 挖走以後又有人問：大事裡哪幾件適合拿來聊（最後一面、來信）
const phGood = w => ((w && (w.big || w.log)) || []).map(x => x.t).filter(t => t && t !== PH_SIGN && t !== (w || {}).why && !/過世|年終|停權|跛腳|救回一命|最後一面|重傷|升到|退休|離開/.test(t));
