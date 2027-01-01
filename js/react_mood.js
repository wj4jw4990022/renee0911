// §K總-10-12　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · react_mood.js：旁邊的人照自己的個性反應（方絢 12/25「很膽小的人被他這樣大笑之後，頭上冒出個驚嘆號說：哎呦，你又嚇到我了啦」「他也是豪邁的，也跟著笑」）
//   村子裡有人放聲大笑 → 旁邊最近的那位當場反應（膽小的跳一下、冒驚訝）→ 等他說完，照六種個性回一句；旁邊是勇者就換勇者回
//   勇者說了很難過的話 → 旁邊的村民「……」→ 他自己「……」
//   只有「又」被嚇到才說又：記在村民身上 rxN（被勇者嚇過幾次）、rxH（嚇過勇者幾次）。多久一次暫定
'use strict';
// 村民是哪種個性：有工作的照他平常的口氣，其他人照名字固定一種
const RX_ROLE = { tavern:'big', smith:'vain', guild:'lazy', priest:'just', mayor:'sunny', merc:'lazy', fan:'sunny', pupil:'just', reporter:'sunny', elder:'just' }, RX_V6 = ['timid', 'big', 'just', 'sunny', 'lazy', 'timid', 'vain'];
const rxV = n => { if (!n) return 'just'; if (n === H()) return tnVoice(n); if (RX_ROLE[n.role]) return RX_ROLE[n.role]; let k = 0; for (const c of n.name || '') k = (k * 31 + c.codePointAt(0)) % 997; return RX_V6[k % RX_V6.length]; };
const RX_LAUGH = {
  timid:{ one:['嚇、嚇我一跳……', '哇！……是、是你在笑喔。'], again:['哎呦，你又嚇到我了啦！', '又、又來了……我的心臟……'] },
  big:{ one:['哈哈哈！！笑什麼！！我也要笑！！', '哈哈哈！！肚子好痛！！'], again:['哈哈哈！！又笑了！！我也停不下來！！'] },
  sunny:{ one:['嘿嘿嘿嘿，你一笑我也想笑！', '嘿嘿嘿，今天是好日子！'], again:['嘿嘿嘿嘿，我就知道你又要笑了！'] },
  just:{ one:['請問，是哪裡好笑？……我想記下來。', '你笑得很大聲。……這是好消息的意思嗎？'], again:['你又笑了。……上次為什麼好笑，我還沒想通。'] },
  vain:{ one:['笑、笑這麼大聲幹嘛！……我才沒有想笑。', '哼，有什麼好笑的。……再說一次來聽聽。'], again:['又、又笑！害我也差點笑出來。……都是你啦。'] },
  lazy:{ one:['……好吵。', '……你都不會累嗎。'], again:['……又來了。我換個地方睡。'] },
};
const RXM = { seen:null, id:null, st:'', at:0, next:0, sadN:0, by:null, hold:0, still:0 };   // 只在記憶裡
const RX_GAP = 90000, RX_SAD = 30000, RX_NEAR = 60;   // 至少隔多久一次（毫秒）、站多近才算旁邊（暫定）
const rxLoud = P => { let r = 0; for (let i = 0; i < P.n; i++) { r = P.k[i] === 'laugh' && P.ch[i] === '哈' ? r + 1 : 0; if (r >= 3) return i; } return -1; };   // 哈哈哈才算放聲大笑；回傳笑到第幾個字
const rxFree = () => !offline && !arTwo(H(), 1) /* §A3-10-約 */ && !sleeping() && hourOf() >= 7 && hourOf() <= 21 && !(typeof TRIP !== 'undefined' && TRIP) && !(typeof WR !== 'undefined' && WR) && !(typeof TS !== 'undefined' && TS) && !(typeof VRAID !== 'undefined' && VRAID) && !CH && !document.querySelector('#mission.on') && !S.q && !S.bq && !TURN && !V.inside && !(typeof llOn === 'function' && llOn()) && !(typeof LFE !== 'undefined' && LFE) && !(S.tut && S.tut.line) && !(typeof t1On === 'function' && t1On()) && !(typeof CKB !== 'undefined' && CKB.hold > performance.now());
const rxStop = () => { RXM.st = ''; RXM.id = null; };
// 他跟旁邊的人正在一來一往：他先站住、那位也站住，他後面排的話先等（不然他邊走邊講，等人家回話時已經走出畫面）
const rxHold = () => !!RXM.st && performance.now() - RXM.at < 14000 /* 最久 14 秒一定放開 */ || performance.now() < RXM.hold, rxStill = () => rxHold() || performance.now() < RXM.still;   // still：輪到他自己沉默，說完才走
const rxmLine = (v, n) => { const L = RX_LAUGH[v] || RX_LAUGH.just; return pick(n ? L.again : L.one); };
// 現在該不該跳一下（村民畫的時候問）：膽小的跳得高，其他人不跳
const rxOn = n => RXM.st && RXM.kind === 'laugh' && RXM.id === n.id && performance.now() >= RXM.at && performance.now() - RXM.at < 1800;
const rxHop = n => { if (!rxOn(n) || tnCalm || rxV(n) !== 'timid') return 0; const a = performance.now() - RXM.at; return a < 260 ? Math.round(Math.sin(a / 260 * Math.PI) * 5) : 0; };
const RX_EMO = { timid:'驚訝', big:'開心', sunny:'開心' };
const rxDraw = (n, x, y, now) => { const e = rxOn(n) && RX_EMO[rxV(n)]; if (e) emoAt(e, x, y, now); };
// 旁邊最近的那位（同一層）
function rxNear(list, x, ly, not){ let b = null, d = RX_NEAR; list.forEach(([n, p]) => { if (n === not || n.kidh || p.cl || (n.sick || 0) > dk()) return; const q = Math.abs(p.x - x); if (Math.abs(p.y + VOFF[p.t || 0] - ly) < 16 && q < d) { d = q; b = n; } }); return b; }
function rxTick(list, hv, hvy){ const now = performance.now(), h = H(); if (!rxFree()) { rxStop(); RXM.hold = RXM.still = 0; RXM.seen = BUB.cur || NTS.t; return; }
  // 一、有人開口：是大笑還是很難過
  const C = BUB.cur && !BUB.cur.pin ? BUB.cur : null, nt = !C && NTS.id && now < NTS.until ? NTS.t : null, key = C || nt; if (key && key !== RXM.seen) { RXM.seen = key; if (!RXM.st) { const P = bubPlan(C ? C.t : nt, C ? h : null), i = rxLoud(P);
    if (C && hv != null) { if (i >= 0 && now > RXM.next) { const n = rxNear(list, hv, hvy); if (n) Object.assign(RXM, { st:'wait', kind:'laugh', id:n.id, me:0, at:now + P.at[i] + 150, by:h, w:C }); } else if (bubSad(C.t, h) && now > RXM.sadN) { const n = rxNear(list, hv, hvy); if (n) Object.assign(RXM, { st:'wait', kind:'sad', id:n.id, me:0, at:now, w:C }); } }
    else if (nt && i >= 0 && now > RXM.next) { const a = list.find(([n]) => n.id === NTS.id), s = a && a[0]; if (s) { const near = hv != null && !V.mv && Math.abs(a[1].x - hv) < RX_NEAR && Math.abs(a[1].y + VOFF[a[1].t || 0] - hvy) < 16, n = near ? h : rxNear(list, a[1].x, a[1].y + VOFF[a[1].t || 0], s); if (n) Object.assign(RXM, { st:'wait', kind:'laugh', id:near ? 'hero' : n.id, me:near ? 1 : 0, at:now + P.at[i] + 150, by:s, w:nt }); } } } }
  if (rxHold()) { const e = list.find(([n]) => n.id === (RXM.st && RXM.me ? RXM.by.id : RXM.id || RXM.who)); if (e && !e[1].cl) { e[1].tx = e[1].x; e[1].w = Math.max(e[1].w || 0, 2); } }
  if (RXM.st === 'back' && BUB.cur) return rxStop();   // 他自己又有話要說：不用再沉默
  if (!RXM.st) return; if (now - RXM.at > 14000) return rxStop();
  // 二、等那句說完才回
  if (RXM.st === 'wait') { const pt = C && BUB_PART.get(C.t); if (pt && pt.i > 0) RXM.w = C; if (bubMore() || BUB.cur === RXM.w || typeof RXM.w === 'string' && NTS.id && NTS.t === RXM.w && now < NTS.until) return; if (BUB.cur) return RXM.kind === 'sad' ? rxStop() : undefined;
    if (RXM.kind === 'sad') { RXM.sadN = now + RX_SAD; const e = list.find(([n]) => n.id === RXM.id); if (!e || hv == null || Math.abs(e[1].x - hv) > RX_NEAR + 30) { rxStop(); BUB.q.unshift('……'); return; } Object.assign(NTS, { id:RXM.id, t:'……', until:now + 2000, q:[], next:now + 9000 }); RXM.st = 'back'; RXM.at = now; return; }
    RXM.next = now + RX_GAP; if (RXM.me) { const c = RXM.by.rxH || 0; RXM.by.rxH = c + 1; BUB.q.unshift(rxmLine(rxV(h), c)); return rxStop(); }
    const e = list.find(([n]) => n.id === RXM.id); if (!e) return rxStop(); const n = e[0], hr = RXM.by === h, c = hr ? n.rxN || 0 : 0; if (hr) n.rxN = c + 1; Object.assign(NTS, { id:n.id, t:rxmLine(rxV(n), c), until:now + 3600, q:[], next:now + rand(9000, 14000) }); RXM.who = n.id; RXM.hold = now + 3600; return rxStop(); }
  if (RXM.st === 'back' && now - RXM.at > 2100) { rxStop(); RXM.still = now + 2600; BUB.q.unshift('……'); }   /* 插在最前面：後面排的閒話不能搶在沉默前面 */ }
