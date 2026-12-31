// §E3-倉　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · gearware.js：裝備先進倉庫（方絢 12/31 一題一題定，討論 專案資料夾 `討論/打造裝備先進倉庫_討論_1231.md`，草圖 `草圖/草圖_打造裝備先進倉庫_第四版_1231.png`）
//   倉庫「裝備」頁：你打造的、打怪掉的、買的、送的、他換下來的都放這裡（S.gearBox；套裝件也放一起，原本的套裝櫃 S.setBox 併進來）
//   只有「給他穿」才會上身：他在村裡有空時演一段換上（LFED.gwear），在外面就等他回來；只能換、不能直接脫
//   金色以上和套裝件穿上那一刻綁定（it.bd＝[第幾代, 名字]）：只有他能穿，他離開時不管在身上還是倉庫都帶走；白綠藍紫不綁定，留給下一位
//   裝備上的記號：nw 新的還沒看過、hd 卡還沒給你看（不算數字、他不開口）、old 他換下來的、eq 等他換上、cy 他正拿回來（那一天）、rm 他提醒過了
'use strict';
const GQ_CAP0 = 10, GQ_ADD = 5, GQ_UP = [1000, 3000, 6000, 10000];   // 一開始 10 件；擴充每次 +5 件，四次到 30 件（方絢 12/31 第 7、8 題）
let GQ_BOOT = 0;
const GQ_BIND_C = 4;   // 傳說（金）以上綁定
const GQ_SAY = { ask:['倉庫那件可以給我穿嗎？', '老闆，倉庫裡有一件我穿得上的。', '倉庫那件……看起來比我身上的好。'], up:n => [`${n}！謝謝老闆`, `${n}好順手！`, '穿起來剛剛好，感覺變強了'], same:['跟原本的差不多嘛', '換個新的，心情也好'], down:['……老闆，這個其實比較弱耶', '換這個？好吧，聽你的'], back:['做出來沒有比較好，我先放倉庫', '身上這件比較順手，新的先放倉庫'] };
// ---------- 倉庫裡的裝備 ----------
function gqMig(){ if (!S || S.gwV) return; S.gwV = 1; const B = (S.gearBox || []).slice(), h = S.hero;
  (S.setBox || []).forEach(it => { if (it && !B.includes(it)) B.push(it); }); delete S.setBox;   // 套裝櫃併進來
  (S.fgPend || []).forEach(p => { if (p && p.it && !B.includes(p.it)) B.push(p.it); }); delete S.fgPend;   // 打造好還沒選就關掉的那件
  B.forEach(it => { delete it.okG; delete it.hd; }); S.gearBox = B; delete S.gearBoxT;
  if (h && h.gear) Object.values(h.gear).forEach(it => { if (it && gqBinds(it) && !it.bd) it.bd = [h.gen || S.gen || 1, h.name]; }); }   // 身上已經穿著的金色以上、套裝件：算綁定他
const gqBox = () => { if (!S.gwV) gqMig(); return (S.gearBox = S.gearBox || []); };
const gqCap = () => GQ_CAP0 + GQ_ADD * (S.gwUp || 0), gqN = () => gqBox().length, gqFull = () => gqN() >= gqCap();
const gqBinds = it => !!it && (it.c >= GQ_BIND_C || it.set != null);
const gqMine = (h, it) => !it.bd || it.bd[0] === (h.gen || S.gen);   // 綁定別人的不能穿（照理他離開時就帶走了，留著保險）
const gqNo = (h, it) => it.slot === 'sub' && !subOf(h) ? '他用不到' : !gqMine(h, it) ? `已綁定「${it.bd[1]}」` : h.lv < ZLV[it.z] ? `要 ${ZLV[it.z]} 級` : '';   // 現在不能穿的原因
function gqAdd(it, o){ if (!it) return it; const B = gqBox(); if (B.includes(it)) return it; delete it.eq; delete it.cy; delete it.rm; if (it.wp) delete it.wp;   /* §E1-5b：洗鍊還沒選就離開身上，當作留舊的 */ Object.assign(it, o || {}); B.push(it); return it; }
function gqDel(it){ const B = gqBox(), i = B.indexOf(it); if (i >= 0) B.splice(i, 1); }
const gqUpP = () => GQ_UP[S.gwUp || 0];
function gqExpand(){ const p = gqUpP(); if (p == null || S.gold < p) return; S.gold -= p; finAdd('office', -p); ev('', '倉庫', `花了 ${fmt(p)} 金，倉庫的裝備可以放 ${GQ_CAP0 + GQ_ADD * ((S.gwUp || 0) + 1)} 件`); S.gwUp = (S.gwUp || 0) + 1; toast(`裝備可以放 ${gqCap()} 件了`); renderAll(); save(); }
// 換成這件戰力差多少（×100，四捨五入）；戒指挑比較弱的那只比
const gqDp = (h, it) => { const sl = slotFor(h, it); return Math.round(smPw(h, sl, it) * 100) - Math.round(powerN(h) * 100); };
const gqBetter = (h, it) => !it.hd && !it.eq && !it.cy && !gqNo(h, it) && gqDp(h, it) > 0;
const gqBetterN = h => { try { return h ? gqBox().filter(it => gqBetter(h, it)).length : 0; } catch (e) { return 0; } };
const gqSlotBusy = (h, sl) => gqBox().some(it => it.slot === (sl === 'acc2' ? 'acc' : sl) && (it.eq || gqBetter(h, it)));   // 這一格倉庫裡有在等他換、或有更好的：他自己先不做新的
// 別人送的裝備：送他現在等級穿得上的最高一區（等級限制不再通融，免得收下卻不能穿）
const gqGiftZ = h => { let z = Math.min(6, bestSafeZone() + 1); while (z > 0 && h.lv < ZLV[z]) z--; return z; };
// 真的換上：綁定、舊的進倉庫（只在這裡和他自己做的 gjApply 動身上的格子）
function gqWear(h, it, sl){ sl = sl || slotFor(h, it); gqDel(it); ['nw', 'hd', 'old', 'eq', 'cy', 'rm'].forEach(k => delete it[k]);
  const old = equipItem(h, it, sl); if (gqBinds(it)) it.bd = [h.gen || S.gen || 1, h.name]; if (old) gqAdd(old, { old:1 }); if (typeof setAfterEquip === 'function') setAfterEquip(h, it); return old; }
const gqTag = (h, it) => { const no = gqNo(h, it); return it.bd ? `<span class="gwt bd">已綁定「${esc(it.bd[1])}」</span>` : no ? `<span class="gwt cr">${no}</span>` : it.eq ? `<span class="gwt eq">${gqHere(h) ? '等他有空換' : '等他回來換'}</span>` : it.cy ? '<span class="gwt mu">他正拿回來</span>' : it.old ? '<span class="gwt mu">他換下來的</span>' : it.nw ? '<span class="gwt nw">新</span>' : ''; };
const gqHere = h => !!h && typeof heroMapRaw === 'function' && heroMapRaw(h) === 'vil';
// ---------- 倉庫「裝備」頁 ----------　§K4-4
function gqView(h){ const B = gqBox(), n = B.length, cap = gqCap(), p = gqUpP(), over = n > cap;
  const head = `<div class="pb ofc gwh"><div class="ofr"><b class="f16">裝備</b><b class="f16${n >= cap ? ' cr' : ''}">${n}／${cap} 件</b><span${TIPA('問號', '倉庫的裝備', `你打造的、打怪掉的、他換下來的都先放這裡，點一件給他穿。滿了還是會收，但要先回收或擴充才能再打造。金色以上和套裝件，穿上就綁定那位勇者：只有他能穿，他離開時會帶走。其他顏色不綁定，放在倉庫的留給下一位，等級到了才能穿。`)}>${IC('問號', 2)}</span><span class="rsp"></span>${p != null ? priceBtn('data-b="gw_up"', p, S.gold < p, `擴充 +${GQ_ADD} 件`) : '<span class="f14 mu">已經擴充到最大</span>'}</div>${n >= cap ? `<div class="f14 cr">${over ? '放不下了' : '滿了'}，先回收或擴充才能再打造</div>` : ''}</div>`;
  if (!n) return head + '<div class="pb ofc"><div class="f14 mu">還沒有裝備。打造的、打怪掉的都會先放這裡。</div></div>';
  const L = B.map((it, i) => [it, i]).sort((a, b) => (b[0].nw || 0) - (a[0].nw || 0) || SLOTS7.indexOf(a[0].slot) - SLOTS7.indexOf(b[0].slot) || b[0].z - a[0].z || b[0].c - a[0].c);
  return head + `<div class="pb ofc gbxp"><div class="tsbx gwg">${L.map(([it, i]) => { const no = gqNo(h, it), d = no || it.hd ? 0 : gqDp(h, it);
    return `<button class="pb ns" data-b="gbx_${i}" ${gBox(it)}>${gearImg(h, it.slot, it, 40)}<span><b class="f14">${esc(itemName(h, it))}</b><small>${ICOL[it.c].n}${it.set != null && SET_D[it.set] ? `・${SET_D[it.set].n}` : ''}${d ? `　<b class="${d > 0 ? 'cg' : 'cr'}">${d > 0 ? '▲' : '▼'}${fmt(Math.abs(d))}</b>` : ''}</small><small>${gqTag(h, it)}</small></span></button>`; }).join('')}</div></div>`; }
// 兩下才算的按鈕（回收套裝件、綁定的、最上面兩級）：同一顆換字，半秒後才能按第二下
function gqSure(id, t){ const b = $(id); if (!b || b.dataset.sure === '2') return true; if (b.dataset.sure) return false; b.dataset.sure = '1'; b.classList.add('g8sure'); b.innerHTML = t; setTimeout(() => { b.dataset.sure = '2'; }, 600); return false; }
// 點倉庫裡的一件：新舊比較，給他穿或回收
function gqOpen(i){ const h = H(), it = gqBox()[i]; if (!it) return; if (it.nw || it.hd) { delete it.nw; delete it.hd; save(); }
  const sl = slotFor(h, it), cur = gearOf(h)[sl], two = it.slot === 'acc' && gearOf(h).acc && gearOf(h).acc2, no = gqNo(h, it), isSet = it.set != null, lv0 = fgLv(h, sl), lv1 = Math.max(lv0, it.f || 0);
  const pw2 = [powerN(h), no ? 0 : fgTry(h, sl, it, () => powerN(h))], weak = !no && !!cur && Math.round(pw2[1] * 100) < Math.round(pw2[0] * 100), bind = gqBinds(it) && !it.bd, rp = recycleP(it);
  const wearT = it.eq ? `${gqHere(h) ? '等他有空換' : '等他回來換'}<div class="f14">再按一次取消</div>` : it.cy ? '他正拿回來' : no ? `給他穿<div class="f14">${no}</div>` : `給他穿<div class="f14">${bind ? '穿上就綁定他' : cur ? '身上那件放回倉庫' : ''}</div>`;
  openPop(`<div style="text-align:center;margin-bottom:6px"><div class="f16">${ICOL[it.c].n}・${esc(itemName(h, it))}</div>${it.bd ? `<div class="f14 cr">已綁定「${esc(it.bd[1])}」</div>` : ''}</div>
    ${isSet && typeof setBarHtml === 'function' && !no ? (() => { const g2 = Object.assign({}, gearOf(h), { [sl]:it }); return `<div class="tslt">${setBarHtml(it.set, setCount(h, it.set, g2), { g:g2, noTip:1 })}</div>`; })() : ''}
    <div class="ofr" style="gap:6px;align-items:stretch">${lootCard(h, two ? '身上（比較弱的戒指）' : '身上', cur, sl)}<b class="f22" style="align-self:center">→</b>${lootCard(h, '倉庫這件', it, sl, cur || null)}</div>${lv1 && !no ? `<div class="f14 cg" style="text-align:center;margin-top:4px">${lv1 > lv0 ? `換上後，${fgSlN(h, sl)}這格 +${lv0} → +${lv1}` : `${fgSlN(h, sl)}這格的 +${lv0} 不變`}</div>` : ''}
    ${no ? '' : `<div class="f16" style="text-align:center;margin:6px 0 8px">換上後戰力 ${pwN(pw2[0], 1)} → <b class="${weak ? 'cr' : Math.round(pw2[1] * 100) > Math.round(pw2[0] * 100) ? 'cg' : ''}">${pwN(pw2[1], 1)}</b></div>`}
    <div class="ofr" style="gap:8px;margin-top:8px"><button class="pb${weak || no || it.eq || it.cy ? '' : ' au'}${it.eq ? ' b' : ''}" id="gwEq" style="flex:1;min-height:52px;font-size:16px;padding:4px 6px" ${no || it.cy ? 'disabled' : ''}>${wearT}</button><button class="pb" id="gwRc" style="flex:1;min-height:52px;font-size:16px;padding:4px 6px" ${it.eq || it.cy ? 'disabled' : ''}>回收<div class="f14">+${gIC(fmt(rp))}</div></button></div>`, '倉庫的裝備', IC('寶物', 2), true, 1);
  $('gwEq').onclick = () => gqAsk(h, it);
  $('gwRc').onclick = () => { if ((isSet || it.bd || it.c >= 6 || (typeof scrN === 'function' && scrN(it) > 0)) && !gqSure('gwRc', `真的要回收？<div class="f14">${isSet ? '套裝件' : it.bd ? '綁定的裝備' : it.c >= 6 ? ICOL[it.c].n + '很難再做出來' : '貼過卷軸'}・+${fmt(rp)} 金</div>`)) return;
    if (!gqBox().includes(it)) { closeMission(); return; } gqDel(it); S.gold += rp; finAdd('recycle', rp); closeMission(); renderAll(); save(); }; }
// 按「給他穿」：取消等待／第一次綁定先問／現在就能換而且身上那件貼過卷軸先問轉移石／其他＝標「等他換上」
function gqAsk(h, it){ if (!gqBox().includes(it) || H() !== h) { closeMission(); return; }
  if (it.eq) { delete it.eq; closeMission(); toast('先不換了'); renderAll(); save(); return; }
  if (gqNo(h, it) || it.cy) return; const sl = slotFor(h, it), cur = gearOf(h)[sl];
  if (cur && cur.wp && typeof washPick === 'function') { closeMission(); washPick(sl); return; }   // §E1-5b：身上那件洗鍊抽完還沒選，先選完
  const go = () => { const scr = cur && typeof scrN === 'function' && scrN(cur) > 0;
    if (scr && gqNow(h) && typeof keepAsk === 'function') { keepAsk(h, sl, cur, it, q => gqNowDo(h, it, sl, q), () => { closeMission(); renderAll(); }); return; }   // 現在就能換才問搬不搬卷軸；他在外面就是直接換，卷軸留在舊的那件上一起進倉庫
    gqBox().forEach(x => { if (x !== it && x.eq && x.slot === it.slot && (it.slot !== 'acc' || gqBox().filter(y => y.eq && y.slot === 'acc').length >= 2)) delete x.eq; });   // 同一格只有一件在等（戒指兩件）
    it.eq = 1; delete it.rm; closeMission(); toast(gqHere(h) ? `${h.name}等一下就去換` : `等${h.name}回村再換`); if (typeof gqTut === 'function') gqTut(); renderAll(); save(); };
  if (gqBinds(it) && !it.bd && !S.gwBindSeen) { openPop(`<div class="f16" style="text-align:center;margin:10px 4px">穿上就是他的，不能留給下一位。<br>要給他穿嗎？</div><div class="f14 mu" style="text-align:center">金色以上和套裝件，穿上就綁定那位勇者。</div><div class="fgbt"><button class="smb fgg" id="gwB0">先不要</button><button class="smb" id="gwB1">好</button></div>`, '穿上就綁定', IC('寶物', 2), true, 1);
    $('gwB0').onclick = () => { closeMission(); renderAll(); }; $('gwB1').onclick = () => { S.gwBindSeen = 1; go(); }; return; }
  go(); }
// 他現在就能換（在村裡、有空）
const gqNow = h => !offline && h === H() && gqHere(h) && (typeof setFree !== 'function' || setFree(h)) && !(h.bedDays > 0) && !(typeof sleeping === 'function' && sleeping()) && !h.gjob;
// 用轉移石搬過去之後當場換（keepAsk 的「搬過去再換」「直接換」）：不演那一段，照舊說一句
function gqNowDo(h, it, sl, q){ if (!gqBox().includes(it)) { closeMission(); return; } const pr = q ?? powerN(h), old = gqWear(h, it, sl); gqSaid(h, it, pr, old); closeMission(); renderAll(); save(); }
function gqSaid(h, it, pr, old){ const pa = powerN(h), dd = !old || pa > pr + .05 ? 1 : pa < pr - .05 ? -1 : 0, nm = itemName(h, it);
  if (dd > 0) { adj('mood', 4); say(pickS(GQ_SAY.up(nm))); } else if (dd === 0) say(pickS(GQ_SAY.same)); else { adj('mood', -2); say(pickS(GQ_SAY.down)); } }
// 等他換上的那幾件，一次換好（演完、跳過都算）；回傳換了幾件
function gqApplyPend(h, quiet){ if (!h || h !== H() || ['dead', 'dying', 'retired', 'left'].includes(h.act)) return 0; const L = gqBox().filter(it => it.eq); if (!L.length) return 0; const pr = powerN(h); let n = 0, last = null, lastOld = null;
  L.forEach(it => { if (gqNo(h, it)) { delete it.eq; return; } const sl = slotFor(h, it), cur = gearOf(h)[sl]; if (cur && cur.wp) { delete it.eq; return; } lastOld = gqWear(h, it, sl); last = it; n++; });
  if (n) { ev('good', '換裝備', n > 1 ? `${h.name}換上了 ${n} 件倉庫的裝備，舊的放回倉庫` : `${h.name}換上了${itemName(h, last)}${lastOld ? '，舊的放回倉庫' : ''}`); if (!quiet && !offline) gqSaid(h, last, pr, lastOld || n > 1); }
  return n; }
// ---------- 換上的那一段：他走到事務所門口，你把裝備拿給他，他換上 ----------　§E3-倉 動-倉換
if (typeof LFED !== 'undefined') { if (typeof LFE_TTL !== 'undefined') LFE_TTL.gwear = 999;
  LFED.gwear = { x:() => VD.office, dur:() => 9000, leg:'你拿裝備給他', start:L => { L.me = lfeMe(); L.endX = L.X + 14; const h = H(), it = gqBox().find(x => x.eq); if (it) { try { const k = 'gw|' + icKey(h, it.slot) + '|' + topAb(it) + '|' + clamp(it.z, 0, 6) + '|' + it.c + (it.set != null ? '|s' + it.set : ''); if (ART.ui && !ART.ui[k]) ART.ui[k] = [16, 16, itURL(h, it.slot, it)]; L.ik = k; } catch (e) {} } L.n = gqBox().filter(x => x.eq).length; },
    draw(L, el, now, h){ const X = L.X, Y = L.Y, me = L.me, got = el >= 4600, w = lfeW(el, 0, 2000, X + 70, X + 14), im = L.ik && typeof buyImg === 'function' ? buyImg(L.ik) : null;
      if (me) { ctx.save(); ctx.globalAlpha = lfeFade(el, 1600, 2200); lfeSp(me, X - 4, Y, now, { expr:got ? 'happy' : 'normal' }); ctx.restore(); }
      lfeSp(h, w.x, Y, now, { moving:w.mv, left:true, expr:got ? 'happy' : 'normal' });
      if (im && el >= 2200) { const k = lfeFade(el, 3600, 4600), ix = X + 2 + 8 * k, iy = (got ? Y - 34 - Math.sin(Math.min(1, (el - 4600) / 500) * Math.PI) * 4 : Y - 20 - 14 * k); pR2(Math.round(ix) - 2, Math.round(iy) - 2, 20, 20, LFE_OUT); pR2(Math.round(ix), Math.round(iy), 16, 16, '#fff8e8'); ctx.drawImage(im[0], Math.round(ix), Math.round(iy)); }
      if (me && lfeIn(el, 2400, 4400)) lfeSay(X - 4, Y - 44, L.n > 1 ? '這幾件給你，換上吧。' : '這件給你，換上吧。');
      if (el >= 4600 && !L.done) { L.done = 1; L.pr = powerN(h); L.got = gqApplyPend(h, 1); L.pa = powerN(h); if (typeof renderAll === 'function') renderAll(); save(); }
      if (got && el < 8600) { emoAt(L.pa < L.pr - .05 ? '驚訝' : '開心', X + 14, Y - 24, now); lfeSay(X + 14, Y - 44, L.pa > L.pr + .05 ? SIX('……合身。謝謝。', '還、還不錯啦。', '變強了！！老闆你看！！', '……好。不重。', '真、真的給我穿嗎……謝謝。', '哇！新的！會發光嗎？') : L.pa < L.pr - .05 ? SIX('……這件比較弱。聽你的。', '這、這個比較弱耶！……算了。', '咦！？變弱了啦！！', '……比較輕。也好。', '是、是不是我做錯什麼了……', '咦？它比較小隻耶。') : SIX('……差不多。', '跟、跟原本的差不多嘛。', '換新的！心情好！', '……都可以。', '謝、謝謝……', '新的耶！'), h);
        if (el >= 5000 && el < 6600 && Math.abs(L.pa - L.pr) > .005) fxText(`戰力 ${L.pa > L.pr ? '▲' : '▼'}${fmt(Math.abs(Math.round(L.pa * 100) - Math.round(L.pr * 100)))}`, X + 14, Y - 30 - (el - 5000) / 200, L.pa > L.pr ? '#7dffa0' : '#ff8a8a', fz(8)); } } };
  { const e0 = lfeEnd; lfeEnd = function(){ const L = LFE, r = e0.apply(this, arguments); try { if (L && L.k === 'gwear' && S && !L.done) { gqApplyPend(H(), 1); if (!offline) { save(); renderAll(); } } } catch (e) { console.error(e); } return r; }; } }
// ---------- 每秒看一次：該演換上了沒、他拿回來的那件到門口了沒、他要不要開口 ----------
if (typeof setInterval === 'function') setInterval(() => { try { if (typeof S === 'undefined' || !S || !S.hero || typeof offline === 'undefined' || offline) return; const h = H(), B = gqBox(); if (!h) return; if (!GQ_BOOT) { GQ_BOOT = 1; B.forEach(it => { delete it.hd; }); }   /* 剛打開：敲到一半、卡還沒跳就關掉的那件，直接算數 */
  // 他正拿回來的那件：走到事務所門口，頭上跳出那件；出門、睡覺、過了一天就安靜拿掉記號
  const cy = B.filter(it => it.cy); if (cy.length) { const at = gqHere(h) && typeof V !== 'undefined' && V.x != null && !V.st && !V.pk && (V.t || 0) === (VT.office || 0) && Math.abs(V.x - VD.office) < 6;
    if (at && !h.gjob) { cy.forEach(it => { delete it.cy; }); try { const it = cy[0], k = 'gw|' + icKey(h, it.slot) + '|' + topAb(it) + '|' + clamp(it.z, 0, 6) + '|' + it.c + (it.set != null ? '|s' + it.set : ''); if (ART.ui && !ART.ui[k]) ART.ui[k] = [16, 16, itURL(h, it.slot, it)]; buyFx([{ ic:k, t:'放進倉庫' }]); } catch (e) {} renderAll(); save(); }
    else if (!gqHere(h) || cy.some(it => it.cy !== dk()) || (typeof sleeping === 'function' && sleeping())) { cy.forEach(it => { delete it.cy; }); renderAll(); } }
  if (['dead', 'dying', 'retired', 'left'].includes(h.act)) return;
  // 等他換上的：他在村裡、有空、你把選單關了 → 排一段演出（已經排了、正在演就不重排）
  if (B.some(it => it.eq)) { if (typeof LFED === 'undefined' || !LFED.gwear) { if (gqNow(h)) { gqApplyPend(h); renderAll(); save(); } return; }
    if (!(typeof LFE !== 'undefined' && LFE && LFE.k === 'gwear') && !(S.lfeQ || []).some(x => x.k === 'gwear') && gqNow(h)) lfeAdd('gwear'); return; }
  // 他開口提醒：一天最多一次，好幾件合成一句；教學保護期、你出門、他沒空時不說
  if (S.gwAskD === dk() || !gqNow(h) || S.agOut || S.q || (typeof t1Safe === 'function' && t1Safe()) || (typeof tutCur !== 'undefined' && tutCur) || !gqPg() || (typeof uiOpen === 'function' && uiOpen()) || (typeof LFE !== 'undefined' && LFE) || document.querySelector('#mission.on, #evp.on, #thea')) return;
  const L = B.filter(it => !it.rm && gqBetter(h, it)); if (!L.length) return; L.forEach(it => { it.rm = 1; }); S.gwAskD = dk(); say(pickS(GQ_SAY.ask)); save(); } catch (e) { console.error(e); } }, 1300);
const gqPg = () => typeof featOn !== 'function' || featOn('ware');   // 倉庫頁開了沒
// ---------- 他離開：身上穿的、倉庫裡綁定他的都帶走；算好存起來，生平那一頁列清單 ----------
function gqLeave(h){ if (!h || h.gwBye) return; const B = gqBox(), g = h.gear || {}, took = [], nm = it => `${ICOL[it.c].n}・${itemName(h, it)}`;
  B.forEach(it => { delete it.eq; delete it.cy; delete it.rm; });
  SLOTS7.concat(['acc2']).forEach(s => { const it = g[s]; if (it) took.push(nm(it)); });
  const mine = B.filter(it => it.bd && it.bd[0] === (h.gen || S.gen)); mine.forEach(it => { took.push(nm(it) + '（倉庫）'); gqDel(it); });
  h.gwBye = { took, keep:gqBox().map(nm) }; }
if (typeof die === 'function') { const d0 = die; die = function(){ const h = H(), r = d0.apply(this, arguments); try { gqLeave(h); } catch (e) { console.error(e); } return r; }; }
if (typeof endView === 'function') { const v0 = endView; endView = function(h){ const r = v0.apply(this, arguments); try { const b = $('endNext'), G = h && h.gwBye; if (b && G && !$('gwBye')) { const row = (t, L, no) => `<div class="esec"><span>${t}</span><span class="f14 mu">${L.length} 件</span></div><div class="pb etl">${L.length ? L.map(x => `<div><span>${esc(x)}</span></div>`).join('') : `<div class="mu">${no}</div>`}</div>`;
    b.insertAdjacentHTML('beforebegin', `<div id="gwBye">${row(`${esc(h.name)}帶走的裝備`, G.took, '（沒有）')}${row('倉庫留給下一位的', G.keep, '（倉庫是空的）')}</div>`); } } catch (e) { console.error(e); } return r; }; }
// 換下一位：保險，還綁著上一位的清掉（徒弟、孩子不再繼承武器，方絢 12/31「改不留裝備給徒弟或孩子」）
if (typeof nextGen === 'function') { const n0 = nextGen; nextGen = function(){ const old = H(); try { gqLeave(old); } catch (e) { console.error(e); } const r = n0.apply(this, arguments);
  try { const n = H(); if (n && n !== old) { S.gearBox = gqBox().filter(it => !it.bd || it.bd[0] === n.gen); if (n.wpn && !n.gear && (n.gen || 1) > 1) n.wpn = 0;   /* 舊存檔停在選人畫面、已經帶著繼承武器的那批 */ save(); } } catch (e) { console.error(e); } return r; }; }
// ---------- 新手教學多一步（tut.js 第 10 步）：第一件做好，帶你到倉庫按「給他穿」----------　§新-1
function gqTut(){ if (typeof tutCur !== 'undefined' && tutCur && tutCur.n === 10 && typeof tutDone === 'function') tutDone(10); }
const gqTutIt = () => { const h = H(); return gqBox().find(it => !it.eq && !it.cy && !gqNo(h, it)); };
if (typeof TUT !== 'undefined' && Array.isArray(TUT)) TUT.splice(Math.max(0, TUT.findIndex(t => t.n === 9)), 0, { n:10, when:() => typeof t1On === 'function' && (t1On() || (typeof t2On === 'function' && t2On())) && (tutHas('d', 8) || tutHas('k', 8)) && !tutHas('d', 10) && !tutHas('k', 10) && !S.q && !S.agOut && gqPg() && !(typeof FG_LIVE !== 'undefined' && FG_LIVE) && !!S.gwT1 && !!gqTutIt() && !gqBox().some(it => it.eq),
  at:() => { const eq = document.querySelector('#mission.on #gwEq'); if (eq) return [eq, '按「給他穿」。']; const b1 = document.querySelector('#mission.on #gwB1'); if (b1) return [b1, '按「好」。'];
    if (document.querySelector('#mission.on #lootKeep')) return [document.querySelector('#mission.on #lootKeep'), '先收進倉庫。']; if (document.querySelector('#mission.on')) return [null, ''];
    if (sheetT === 'gear' && SS('gw')) { const it = gqTutIt(), i = gqBox().indexOf(it); return [document.querySelector(`#shB [data-b="gbx_${i}"]`), '點這件。']; }
    if (sheetT === 'gear' && typeof mbK !== 'undefined' && mbK !== 'ware') return [null, ''];
    if (sheetT === 'gear') return [document.querySelector(`#shS [data-mt="${MB.ware.tabs.findIndex(x => x[1] === 'gw')}"]`), '點「裝備」。'];
    if (sheetT === 'menu') return [document.querySelector('[data-mb="ware"]'), '按「倉庫」。'];
    if (sheetT) return [null, ''];
    return [$('bMenu'), '做好的裝備在倉庫，拿給我穿吧。']; } });
// ---------- 樣式 ----------
(() => { if (typeof document === 'undefined' || document.getElementById('gwCss')) return; const st = document.createElement('style'); st.id = 'gwCss';
  st.textContent = `#app .gwg button small{display:block;min-height:1em} #app .gwt{font-weight:bold} #app .gwt.bd{color:#a03030} #app .gwt.eq{color:#2f6fd0} #app .gwt.nw{color:#b8860b} #app .gwh .ofr{gap:8px;align-items:center}`; document.head.appendChild(st); })();
