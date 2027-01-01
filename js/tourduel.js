// §名-2-打　武鬥大會真的打（方絢 1/1「武鬥大會的戰鬥要跟打野怪一樣的效果 血條藍條 技能都要有 對手也要顯示 在開打之前要顯示對手的戰力 職業」）
// 每場照決鬥那套（duel.js：不喝藥水、不算暫時加成、兩邊滿血滿魔開打）整場算好，王都大競技場照過程演；打到一邊血歸 0 才輸，輸了沒有代價（不受傷）。
// 三種打法拿掉：早上和每場前的問題只剩對手介紹（職業、等級、戰力）和一顆「開打」。
// 對手每屆有固定的等級和戰力（方絢 1/1 選偏難那組），最少是他（不含暫時加成）的九成；對手有職業和簡化版招式（真的扣藍條、真的比較痛）。
// 討論、順序表、數字：專案資料夾 改動日誌/0101_武鬥大會真的打_討論中.md
'use strict';
// 每屆對手（o＝外地高手、r＝兩家對手和前任）：[最低等級, 最高等級, 最低戰力, 最高戰力]，戰力＝畫面上的數字 ÷100。第 4 年／第 8 年／第 12 年起
const TD = { floor:.9, tier:[{ o:[14, 18, 80, 110], r:[18, 20, 110, 130] }, { o:[26, 32, 220, 300], r:[32, 35, 300, 350] }, { o:[40, 46, 450, 600], r:[46, 50, 600, 700] }],
  // 對手的簡化版招式：[名字, 這一下幾倍痛, 用掉幾點魔力（滿 100）]。平均傷害會照招式表調回去，所以只影響起伏，不影響整體強弱
  sk:{ warrior:[['重斬', 1.8, 40], ['旋風斬', 1.5, 30]], archer:[['連射', 1.6, 30], ['穿心箭', 2, 45]], mage:[['火球', 1.9, 40], ['冰錐', 1.6, 30]], thief:[['背刺', 2, 45], ['毒刃', 1.5, 30]] },
  mp0:100, reg:9 };
const tdTier = () => { const y = curY(); return TD.tier[y < 8 ? 0 : y < 12 ? 1 : 2]; };
const tdCls = () => pick(Object.keys(TD.sk));
// 報名單上的每個人補上職業、等級、固定戰力（只定一次，存在報名單上；舊存檔用到時補）
function tdFill(x){ if (!x || x.me || x.fp) return x; const T = tdTier()[x.ag ? 'r' : 'o'], k = Math.random(); x.lv = Math.round(T[0] + (T[1] - T[0]) * k); x.fp = Math.round(T[2] + (T[3] - T[2]) * k);
  if (!x.cls) { const n = x.npc ? npc(x.npc) : null; if (n) x.cls = n.cls || 'warrior';   /* 兩家對手：跟鬥技場決鬥畫的同一個職業（arenafx.js arDuelP） */ else if (x.tag === '前任' && S.exHero) { S.exHero.cls = S.exHero.cls || tdCls(); x.cls = S.exHero.cls; }   /* 舊存檔沒記的隨機補 */ else x.cls = tdCls(); }
  if (!TD.sk[x.cls]) x.cls = 'warrior'; return x; }
const tdMe = () => dlPow(H());   // 他的戰力：不含暫時加成、不含體力健康扣減（卡片、下限都用這個）
const tdP = (x, Pc) => Math.max(x.fp || 0, TD.floor * Pc);   // 對手這一屆的戰力：固定的，最少他的九成
const tdClsN = x => (CLS[x.cls] || CLS.warrior).n;
{ const m0 = tourMkPpl; tourMkPpl = function(){ const L = m0.apply(this, arguments); L.forEach(tdFill); return L; }; }
const tdKey = () => curY() + '|' + H().name, tdPre = () => S.tourPre && S.tourPreK === tdKey() ? S.tourPre : null;   // 報名單只認今年、這一位勇者的
function tdPpl(T){ T = T || S.tour || {}; if (!T.ppl || T.ppl.length !== 8) T.ppl = tdPre() || tourMkPpl(); T.ppl.forEach(tdFill); return T.ppl; }
// 對手介紹（問題框裡那段話）：第一場（賽程還沒排）照報名單上他旁邊那位；之後照賽程
const tdWho = o => `${o.ag ? o.ag + '的' : ''}${o.n}`;
const tdLine = (rn, o, P) => `${rn}要對上${tdWho(o)}了（${tdClsN(o)} Lv${o.lv || '?'}・戰力 ${pwN(P)}）。我現在戰力 ${pwN(tdMe())}。`;
function tdQ0(){ try { const L = tdPpl(), i = L.findIndex(x => x.me), o = L[i ^ 1]; if (i < 0 || !o) return '武鬥大會就要開始了。'; return tdLine(TRN[0], o, tdP(o, tdMe())); } catch (e) { console.error(e); return '武鬥大會就要開始了。'; } }
function tdQ(r, mm){ try { return tdLine(TRN[r], mm.o || mm, mm.P); } catch (e) { console.error(e); return `${TRN[r]}要開始了。`; } }

// ---------- 排賽程、每一場整場算好 ----------
// 比賽當天排賽程：7 個對手的戰力這時算一次存起來（卡片、打鬥、結果都用同一個數字）
function tourPlan(st, T){ const Pc = tdMe(), L = tdPpl(T);
  const pl = { st:1, nv:1, my:[], log:[], place:0, hurt:null, champ:null, done:0, P:Pc, rnd:L.map(x => ({ ...x, P:x.me ? Pc : tdP(x, Pc) })) }; tourCalc(pl); return pl; }
// 對手這一下用不用招式：魔力滿 100，每次出手回一點，夠了就放（兩招輪流）
function tdPlan(cls, n){ const SK = TD.sk[cls] || TD.sk.warrior, out = []; let mp = TD.mp0, k = 0; for (let i = 0; i < n; i++) { mp = Math.min(TD.mp0, mp + TD.reg); const s = SK[k % SK.length]; if (i % 2 === 1 && mp >= s[2]) { mp -= s[2]; k++; out.push({ n:s[0], m:s[1], mp }); } else out.push({ n:null, m:1, mp }); } return out; }
function tdFight(h, mm){ const Pc = tdMe(), m = mm.P / Math.max(1e-9, Pc), T0 = DLD.T0, cls = (mm.o && mm.o.cls) || 'warrior';
  return dlStrip(h, false, () => { const s = hStats(h), s0 = dlStrip(h, true, () => hStats(h)), pr = dlProbe(h, s0); if (!pr) return null;
    const F0 = dlFoe(h, s0, 1, 1), n0 = Math.max(4, Math.round(T0 / monSec(F0.z, 0))), avg = tdPlan(cls, n0).reduce((a, x) => a + x.m, 0) / n0;   // 招式平均多痛幾成：底子的攻擊照這個調回去
    const F = dlFoe(h, s0, pr.dps * T0 * m, pr.A0 * m / (T0 * pr.loss) / avg), r = dlRun(h, s, F), max = F.max, PL = tdPlan(cls, 400), ev = []; let fh = max, hh = 1, ex = 0, hm = 1, fm = 1, fi = 0, dead = 0;
    for (let ei = 0; ei < r.ev.length && !dead; ei++) { const e = r.ev[ei], t = Math.round(e.t * 1000) + DLD.lead, nx = r.ev.slice(ei + 1).find(q => q.k === 'h' || q.k === 'm'), room = nx ? Math.max(0, (nx.t - e.t) * 1000 - 20) : 1e9;
      if (e.k === 'h') { const hs = e.hs && e.hs.length ? e.hs : [], gap = hs.length > 1 ? Math.min(HIT_GAP, 520 / hs.length, room / hs.length) : 0, nm = typeof SKW !== 'undefined' ? SKW.names({ sks:e.sks, skill:e.sk })[0] : null; if (e.mpv != null) hm = e.mpv; if (e.hp != null) hh = Math.max(.01, e.hp - ex);   /* 扣自己血的招最少留一點；打倒對手的那一下算贏 */
        hs.forEach((x, k) => { if (!x.miss) fh = Math.max(0, fh - (x.d || 0)); if (e.kill && k === hs.length - 1) fh = 0; ev.push([t + Math.round(k * gap), 0, Math.round(x.d || 0), x.miss ? 2 : x.cr ? 1 : 0, Math.round(clamp(hh, 0, 1) * 1000), Math.round(fh / max * 1000), k === 0 && nm ? nm : 0, Math.round(hm * 1000), Math.round(fm * 1000)]); });
      }
      else if (e.k === 'm' && !e.miss) { const p = PL[fi++] || { n:null, m:1, mp:0 }, d = (e.d || 0) * p.m; if (e.d > 0 && p.m > 1) ex += e.d * (p.m - 1) / s.hp; if (e.ref) fh = Math.max(1, fh - e.ref); if (e.hp != null) hh = e.hp - ex; else if (e.d > 0) hh -= d / s.hp; fm = p.mp / TD.mp0;
        ev.push([t, 1, Math.round(d), e.eva ? 3 : e.blk ? 4 : e.imm ? 5 : e.cr ? 1 : 0, Math.round(clamp(hh, 0, 1) * 1000), Math.round(fh / max * 1000), p.n || 0, Math.round(hm * 1000), Math.round(fm * 1000)]); if (hh <= 0) dead = 1; } }
    const last = ev[ev.length - 1]; if (!last) return null; const win = dead ? 0 : r.cleared ? 1 : r.nd ? 0 : (hh > fh / max ? 1 : 0);
    if (win) last[5] = 0; else last[4] = 0;   // 血歸 0 才輸：拖到時間到（極少）照剩的血比例判，輸的那邊當成最後一下被打倒
    return { ev, win, T:last[0] + 400 }; }); }
// 輪到他的那一場：真的打（算不出來才照戰力比擲一次）；輸了沒有代價
function tourRoll(pl, mm){ if (mm.o) tdFill(mm.o); /* 舊存檔比到一半：補上職業、等級 */ let r = null; try { r = typeof rdSim === 'function' ? tdFight(H(), mm) : null; } catch (e) { console.error(e); }
  if (r) { mm.fl = r; mm.win = !!r.win; } else { delete mm.fl; mm.win = chance(clamp(.5 + (pl.P - mm.P) / (pl.P + mm.P) * 1.8, .05, .95)); }
  mm.hurt = null; mm.st = 1; pl.rnd[mm.idx] = mm.win ? mm.me : mm.o; }
// 更新前就比到一半的（賽程沒有 nv）：剩下的對手換成這一屆固定的戰力，還沒演的那一場照新的重算一次
function tdFixPl(T){ const pl = T && T.pl; if (!pl || pl.nv || !pl.rnd || !pl.my) return; pl.nv = 1; const Pc = pl.P = tdMe(), up = x => { if (x && !x.me) { tdFill(x); x.P = tdP(x, Pc); } }; pl.rnd.forEach(up); const r = T.r || 0, mm = pl.my.find(x => x.r === r); if (mm && mm.o && pl.done === r + 1) { up(mm.o); mm.P = mm.o.P; tourRoll(pl, mm); } }
{ const f0 = tourFin; tourFin = function(pl){ (pl.my || []).forEach(x => { x.hurt = null; }); const r = f0.apply(this, arguments); pl.hurt = null; return r; }; }

// ---------- 王都大競技場那一格：照過程演 ----------
function tdList(FL, c){ const L = { hit:[], took:[] }; FL.ev.forEach((e, i) => { if (Math.abs(e[0] - c) > 1600) return; if (e[1] === 0) { if (e[3] !== 2) L.hit.push({ t:e[0], crit:e[3] === 1, i }); } else L.took.push({ t:e[0], x:{ eva:e[3] === 3, blk:e[3] === 4 || e[3] === 5, crit:e[3] === 1 } }); }); return L; }
const tdTxt = (g, s, x, y, col, al = 'center', px = 11) => { g.font = px + 'px Cubic11, sans-serif'; g.textAlign = al; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; g.lineWidth = 2; g.strokeStyle = '#2a1a22'; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y); g.textAlign = 'left'; };
const tdBar = (g, x, y, w, h, p, col) => { g.fillStyle = '#2a1a22'; g.fillRect(x - 1, y - 1, w + 2, h + 2); g.fillStyle = '#5a4650'; g.fillRect(x, y, w, h); g.fillStyle = col; g.fillRect(x, y, Math.round(w * clamp(p, 0, 1)), h); };
// 對手畫成一個人（長相跟報名單上那張臉同一個，職業拿自己的武器；弓手、法師站遠一點射）
const tdFaces = {}, tdPer = o => { const n = o.npc ? npc(o.npc) : null, k = o.n + o.cls; if (n && n.name === o.n) return n.cls ? n : Object.assign({}, n, { cls:o.cls || 'warrior' }); return tdFaces[k] || (tdFaces[k] = Object.assign(fakeLook(o.n), { name:o.n, cls:o.cls || 'warrior' })); };
function tdFoe(g, p, x, y, L, c, hx, now, reach){ const far = RANGED(p), q = arFoeX(L, c, far, reach), b = L.took.filter(b => c - b.t > -140 && c - b.t < 470).pop(), X = Math.round(x + q.dx); g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(X, y + 1, 8, 2.4, 0, 0, 7); g.fill();
  FGT.tint = q.white ? 1 : 0; FGT.tg = g; FGT.who = p; try { drawSprite(g, p, X, y, false, now, { moving:false, left:true, noEmo:true, armed:2, atkT:b ? now - (c - b.t + 130) : null }); } finally { FGT.tint = 0; FGT.tg = FGT.who = null; }
  L.took.forEach(b => far ? arShot(g, p, X - 10, hx + 4, y - 9, (c - b.t + 130) / 130) : arArc(g, X, y, (c - b.t + 60) / 200, -1)); }
// 上面兩邊：名字、血條、藍條；身上：傷害數字、閃擋；頭上：招式名（他黃字、對手紅字）
function tdPanel(g, c, M, hx, fx, y){ const FL = M.fl, h = H(), o = M.o || M; let hh = 1000, fh = 1000, hm = 1000, fm = 1000; for (let i = 0; i < FL.ev.length; i++) { const e = FL.ev[i]; if (e[0] > c) break; hh = e[4]; fh = e[5]; hm = e[7]; fm = e[8]; }
  g.save(); tdTxt(g, h.name, 3, 10, '#ffffff', 'left'); tdBar(g, 3, 13, 58, 3, hh / 1000, hh > 400 ? '#6fcf6f' : '#e84537'); tdBar(g, 3, 18, 58, 2, hm / 1000, '#4a90e0');
  tdTxt(g, `${o.n.length > 4 ? o.n.slice(0, 4) : o.n}・${tdClsN(o)}`, 167, 10, '#ffffff', 'right'); tdBar(g, 109, 13, 58, 3, fh / 1000, '#e84537'); tdBar(g, 109, 18, 58, 2, fm / 1000, '#4a90e0');
  FL.ev.forEach((e, i) => { const a = c - e[0]; if (a < 0 || a > 800) return; const k = a / 800, me = e[1] === 1, X = Math.round((me ? hx : fx) + (i % 2 ? 6 : -5)), Y = Math.round(y - 30 - k * 12), f = e[3]; g.globalAlpha = k < .7 ? 1 : 1 - (k - .7) / .3;
    if (f === 2) tdTxt(g, '沒中', X, Y, '#d8d0c0'); else if (f === 3) tdTxt(g, '閃！', X, Y, '#f4f0e6'); else if (f === 5) tdTxt(g, '免傷！', X, Y, '#ffe08a'); else if (f === 4) tdTxt(g, '擋 -' + e[2], X, Y, '#a8d8ff'); else tdTxt(g, (me ? '-' : '') + Math.max(1, e[2]) + (f === 1 ? '!' : ''), X, Y, f === 1 ? '#f7c64a' : me ? '#ff8a7a' : '#ffffff', 'center', f === 1 ? 13 : 11);
    if (e[6] && a < 800) { g.globalAlpha = a < 600 ? 1 : 1 - (a - 600) / 200; tdTxt(g, e[6], Math.round(clamp(me ? fx : hx, 24, 146)), y - 46, me ? '#ff9a8a' : '#f7c64a'); } });
  g.restore(); }

// ---------- 舊存檔、存著的舊問題 ----------
// 更新前就存著的「怎麼打」三選一：換成新的一顆「開打」，正開著的那頁也重畫；「晚點再回答」的：戰力照現在的重寫
function tdFixQ(){ if (typeof S === 'undefined' || !S || !S.hero || offline || !H()) return; if (S.tour && S.tour.ppl) S.tour.ppl.forEach(tdFill); tdFixPl(S.tourShow); let re = 0;
  const fix = q => { if (!q || (q.key !== 'tStrat' && q.key !== 'tAdv') || !q.opts) return; if (q.opts.length !== 1) { q.opts = ['開打']; if (q === S.q) re = 1; } if (q.key === 'tStrat') { if (S.tour) q.text = tdQ0(); } else { const T = S.tourShow, mm = T && T.pl && T.pl.my.find(x => x.r === (q.data || {}).k); if (mm) q.text = tdQ(mm.r, mm); } };
  fix(S.q); (S.qq || []).forEach(fix); if (S.bq && S.bq.q) fix(S.bq.q); if (re) { evShown = null; renderAll(); } }
setInterval(() => { try { tdFixQ(); } catch (e) { console.error(e); } }, 1000);
