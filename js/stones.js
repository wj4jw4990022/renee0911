// §E1-5b　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · stones.js：四種石頭怎麼用（方絢 12/24）——洗鍊石（原本的方塊）、鎖定石、加格石、轉移石；換掉貼過卷軸的裝備之前先問
//   價錢、每天能買幾顆、魔王掉落在 scroll5.js；什麼時候開賣在 dayshop.js。加格石的按鈕在鐵匠「貼卷軸」（smith.js）
'use strict';
const MV_MAX = 3;   // 一位勇者最多用幾顆轉移石
const sdHas = k => !!(S.dsh && S.dsh.st && S.dsh.st[k]), stN = k => (S.mat || {})[k] || 0;   // sdHas：商店介紹過這一種
const smFace = () => { const n = typeof npc === 'function' ? npc('chen') : null; return n && n.alive ? [pimg(n), n.name] : [IC('鐵匠', 3), '鐵匠']; };
const smBub = t => { const [f, n] = smFace(); return `<div class="fgak"><span class="prf">${f}</span><div class="fgbub"><b>${esc(n)}</b>${esc(t)}</div></div>`; };
const lineT = e => statTxt(e[0], e[1]) + (scrRec(e).length ? `<small>（卷軸 +${scrRec(e).reduce((a, p) => a + p, 0) * scrMul(e[0])}）</small>` : '');
const pwWith = (h, sl, it, x) => { const o = it.x; it.x = x; try { return powerN(h); } finally { it.x = o; } };

// ================= 點身上的裝備：貼卷軸、洗鍊 =================
function gpX(it){ const X = it.x || [], n = stN('cube'), sm = typeof sheetOk !== 'function' || sheetOk('gear', 'smith'), sc = X.length && sm && (smUpOn() || scrTabOn()), ws = n > 0 || sdHas('cube'); let o = '';
  if (scrN(it)) o += `<div class="f14 mu" style="margin-bottom:6px">卷軸貼了 ${Math.min(it.su || 0, scrSlots(it))}／${scrSlots(it)} 次</div>`;
  const B = []; if (sc) B.push('<button class="pb gpt" id="gpT">貼卷軸 <i class="arr"></i></button>'); if (ws) B.push(`<button class="pb${X.length && n ? ' au' : ''}" id="gpC" ${X.length && n ? '' : 'disabled'}>${!X.length ? '這件沒有附帶能力' : `洗鍊（有 ${n} 顆）`}</button>`);
  return o + (B.length ? `<div class="ofr s5gp">${B.join('')}</div>` : ''); }
// §E3-卡（方絢 12/28「點勇者裝備的時候，也要顯示是否可以打造」）：這個部位、他穿得上而且已經走到的最遠那一區的裝備，材料夠不夠；按了到打造頁那一格
//   打造還沒開、第一件還沒做好（老葛還沒送材料）的不顯示
function gpMake(sl){ const h = H(), ms = sl === 'acc2' ? 'acc' : sl; if (typeof CRAFT_SLOTS === 'undefined' || !CRAFT_SLOTS.includes(ms) || (ms === 'sub' && !subOf(h)) || (typeof sheetOk === 'function' && !sheetOk('gear', 'smith')) || (typeof t1Gift === 'function' && t1Gift()) || (typeof smOne === 'function' && smOne())) return '';
  const z = dsZ(), n = smLack(ms, z), R = rcpOf(ms, z), poor = !n && S.gold < R.gold + bodyFee(R) /* 材料夠、工錢不夠：不寫「可以打造」 */, nm = ms === 'sub' ? (SUB2[subOf(h)] || {}).n || '副手' : SLOT_N[sl]; return `<div class="ofr s5gp"><button class="pb gpt${n || poor ? '' : ' au'}" id="gpM" data-z="${z}" data-sl="${ms}">${n ? `打造新的${nm}，還差 ${n} 個材料` : poor ? `打造新的${nm}，工錢還差 ${fmt(R.gold + bodyFee(R) - S.gold)} 金` : `可以打造新的${nm}`} <i class="arr"></i></button></div>`; }
function gpXBind(sl){ const mk = $('gpM'); if (mk) mk.onclick = () => { closeMission(); SM.tab = 'make'; SM.sl = mk.dataset.sl; smReset(); SM.z = +mk.dataset.z; openSheet('gear', 'smith'); smithMakePop(); };
  const t = $('gpT'), c = $('gpC'); if (t) t.onclick = () => { closeMission(); scrGo(null); SM.fs = sl; smithUpPop(); }; if (c) c.onclick = () => washAsk(sl); }

// ================= 洗鍊 =================
// 抽新的幾行：每種能力機率一樣、不重複、不會抽到那件本來的主要能力；數字照顏色，每個整數機率一樣。lock＝鎖住第幾行
const washPool = (h, it) => { const own = it.slot === 'w' ? 'atk' : it.slot === 'sub' ? (SUB_BASE[subOf(h)] || {}).k : (SLOT_BASE[it.slot] || {}).k; return XPOOL.filter(k => k !== own && !(k === 'hpp' && it.slot === 'body' && COL_HP[it.c])); };
function washRoll(h, it, lock){ const [a, b] = COL_RANGE[it.c], out = it.x.map((e, i) => i === lock ? [...e] : null); it.x.forEach((e, i) => { if (i === lock) return; const k = pick(washPool(h, it).filter(k => !out.some(o => o && o[0] === k))), R = scrRec(e), n = [k, (ri(a, b) + R.reduce((s, p) => s + p, 0)) * scrMul(k)]; if (R.length) n.push(R.slice()); out[i] = n; }); return out; }   // 卷軸加的留著，接在同一行新抽到的能力上
let WSL = null;   // 選要鎖哪一行
function washAsk(sl, keep){ const h = H(), it = gearOf(h)[sl]; if (!it) return; if (it.wp) { washPick(sl); return; } const X = it.x || []; if (!X.length) return; if (!keep) WSL = null; const n = stN('cube'), lk = X.length >= 2 && (stN('xlock') > 0), on = lk && WSL != null;
  openPop(`<div class="smh"><span>${gearImg(h, sl, it, 44)}</span><div><b>${esc(itemName(h, it))}</b><small>附帶能力全部重抽一次，新的舊的選一個留</small></div></div>
    <div class="s5ls">${X.map((e, i) => lk ? `<button class="sml${WSL === i ? ' on' : ''}" data-wl="${i}"><b>${lineT(e)}</b><span>${WSL === i ? `${matImgTag('xlock', 24)}不會變` : '點一下鎖住'}</span></button>` : `<div class="sml"><b>${lineT(e)}</b></div>`).join('')}</div>
    <div class="s5l"><div>${matImgTag('cube', 24)}洗鍊石有 ${n} 顆${lk ? `　${matImgTag('xlock', 24)}鎖定石有 ${stN('xlock')} 顆` : ''}</div>${X.some(e => scrRec(e).length) ? '<div>卷軸加的會留著，還能貼幾次也不變</div>' : ''}<div>抽完留舊的，石頭也會用掉</div></div>
    <button class="smb" id="wsG" ${n ? '' : 'disabled'}>${!n ? '沒有洗鍊石' : on ? '用 1 顆洗鍊石和 1 顆鎖定石' : '用 1 顆洗鍊石'}</button><button class="sml" id="wsO"><b>看機率</b><span><i class="arr"></i></span></button>`, `洗鍊・${smSlN(h, sl)}`, IC('鐵匠', 2), true, 1);
  $('mBox').querySelectorAll('[data-wl]').forEach(b => b.onclick = e => { e.stopPropagation(); const i = +b.dataset.wl; WSL = WSL === i ? null : i; washAsk(sl, 1); });
  $('wsO').onclick = () => oddsPop(() => washAsk(sl, 1)); $('wsG').onclick = () => washGo(sl, on ? WSL : null); }
// 按下去那一刻就抽好、存檔：中途關掉，回來還是同樣兩個
function washGo(sl, lock){ const h = H(), it = gearOf(h)[sl]; if (!it || it.wp || !(stN('cube') > 0) || lock != null && !(stN('xlock') > 0)) return; matTake('cube', 1); if (lock != null) matTake('xlock', 1); scn().w = 1;
  it.wp = { x:washRoll(h, it, lock), lk:lock }; renderAll(); save(); if (offline) return; upAnim(h, sl, it, { mode:'wash' }, () => washPick(sl)); }
function washPick(sl){ const h = H(), it = gearOf(h)[sl]; if (!it || !it.wp) return; const N = it.wp.x, lk = it.wp.lk, p0 = pwWith(h, sl, it, it.x), p1 = pwWith(h, sl, it, N), row = (L, o) => L.map((e, i) => `<span class="${i === lk ? 'lk' : ''}">${i === lk ? matImgTag('xlock', 16) : ''}${lineT(e)}</span>`).join('');
  openPop(`<div class="smh"><span>${gearImg(h, sl, it, 44)}</span><div><b>${esc(itemName(h, it))}</b><small>要留哪一個？</small></div></div>
    <div class="fgcmp s5wp"><div><b>舊的</b>${row(it.x)}<em>戰力 ${pwN(p0, 1)}</em></div><div class="ye"><b>新的</b>${row(N)}<em class="${p1 > p0 + .005 ? 'cg' : p1 < p0 - .005 ? 'cr' : ''}">戰力 ${pwN(p1, 1)}</em></div></div>
    <div class="fgbt"><button class="smb${p1 < p0 - .005 ? '' : ' fgg'}" id="wpO">留舊的</button><button class="smb${p1 < p0 - .005 ? ' fgg' : ''}" id="wpN">換新的</button></div>`, `洗鍊・${smSlN(h, sl)}`, IC('鐵匠', 2), true, 1);
  $('popX').style.display = 'none'; $('mission').onclick = null;   // 一定要選一個
  const end = nw => { if (!it.wp) return; if (nw) it.x = it.wp.x; delete it.wp; closeMission(); renderAll(); save(); if (nw) { const d = Math.round(p1 * 100) - Math.round(p0 * 100); if (d) pwAnim(Math.round(p0 * 100), d); } }; $('wpO').onclick = () => end(0); $('wpN').onclick = () => end(1); }
let WSW = 0; setInterval(() => { try { if (!S || offline || OFFP || WSW || performance.now() < 6000) return; const h = H(); if (!h || ['dead', 'dying', 'retired', 'left'].includes(h.act) || CFX) return; const sl = SLOTS7.find(s => gearOf(h)[s] && gearOf(h)[s].wp); if (!sl || document.querySelector('#mission.on')) return;
  WSW = 1; popWhenFree(() => { WSW = 0; const it = gearOf(H())[sl]; if (it && it.wp && !CFX) washPick(sl); }); } catch (e) { WSW = 0; console.error(e); } }, 2500);
// 機率表（花錢前就看得到）：能力、顏色兩張
function oddsPop(back){ const p = n => `${Math.round(1000 / n) / 10}%`, N = ['優良綠', '菁英藍', '英雄紫', '傳說金', '神話紅', '遠古', '深淵'], Z = COL_EXTRA.map((n, c) => n ? [N[c - 1], n, COL_RANGE[c]] : null).filter(Boolean);
  openPop(`<div class="f14 mu bzsec">每一行抽到哪種能力，機率都一樣</div><div class="s5t"><div><b>武器、盾牌</b><span>${XPOOL.map(k => STAT_N[k]).join('、')}，各 ${p(9)}</span></div><div><b>其他部位</b><span>上面 9 種扣掉那件的主要能力，各 ${p(8)}</span></div><div><b>遠古、深淵的衣服</b><span>再扣掉血量，各 ${p(7)}</span></div></div>
    <div class="f14 mu bzsec">數字看裝備的顏色，每個整數機率一樣</div><div class="s5t">${Z.map(([n, c, [a, b]]) => `<div><b>${n}</b><span>${c} 行，${a} 到 ${b}，各 ${p(b - a + 1)}</span></div>`).join('')}</div>
    <div class="f14 mu bznt">同一件不會重複。血量、魔力的數字是兩倍</div><button class="smb" id="odB"><i class="arl"></i> 回上一步</button>`, '洗鍊石・機率', IC('問號', 2), true, 1); $('odB').onclick = back; }

// ================= 轉移石：換裝備時，卷軸加的搬過去 =================
// 怎麼放：點數大的先放。舊的一行對新的一行：先對名字一樣的，剩下的照順序對還沒用到的那幾行（不會全部疊在第一行）；對到的那行到上限了，就往下一行找。放不下的留在舊的那件
function mvPlan(h, sl, cur, it){ const su = Math.min(it.su || 0, scrSlots(it)) /* 次數減半以前貼的可能超過上限：當成剛好貼滿（跟 smithAdd 一樣） */, X = (it.x || []).map(e => [e[0], e[1], scrRec(e).slice()]), sx = Math.min(SX_MAX, (it.sx || 0) + (cur.sx || 0)), R = (cur.x || []).flatMap((e, i) => scrRec(e).map(p => [i, p])).sort((a, b) => b[1] - a[1]), raw = X.length ? capRaw(h, sl, it) : {};
  let room = Math.max(0, SCR_SLOTS[it.c || 0] + sx - su), n = 0, no = 0; const ok = k => !capHit(raw, k), L0 = (cur.x || []).map(e => scrRec(e).length ? X.findIndex(x => x[0] === e[0]) : -2), used = new Set(L0.filter(j => j >= 0));
  let q = 0; const to = L0.map(j => { if (j !== -1 || !X.length) return j; let m = X.findIndex((_, i) => !used.has(i)); if (m < 0) m = q++ % X.length; used.add(m); return m; });
  R.forEach(([i, p]) => { const e = room > 0 && X.map((_, n) => X[(to[i] + n) % X.length]).find(x => ok(x[0])); if (!e) { no++; return; } const v = p * scrMul(e[0]); e[1] += v; e[2].push(p); if (raw[e[0]] != null) raw[e[0]] += v; room--; n++; });
  return { x:X.map(e => e[2].length ? e : [e[0], e[1]]), n, no, sx, any:n > 0 || X.length > 0 && sx > (it.sx || 0) }; }
const mvCan = (h, sl, cur, it) => stN('xmove') > 0 && (h.mvN || 0) < MV_MAX && (it.x || []).length > 0 && mvPlan(h, sl, cur, it).any;
// 真的搬：扣一顆，舊的那件卷軸加的拿掉；回傳哪幾行變了
function mvDo(h, sl, cur, it){ const P = mvPlan(h, sl, cur, it), x0 = it.x; matTake('xmove', 1); h.mvN = (h.mvN || 0) + 1; it.su = Math.min(it.su || 0, scrSlots(it)) + P.n; it.x = P.x; if (P.sx) it.sx = P.sx; if (it.su >= scrSlots(it)) scn().f = 1;
  cur.x = cur.x.map(e => [e[0], e[1] - scrRec(e).reduce((a, p) => a + p, 0) * scrMul(e[0])]); cur.su = 0; delete cur.sx; delete cur.sn; return P.x.map((e, i) => [e[0], x0[i][1], e[1]]).filter(([, a, b]) => a !== b); }
// 要換掉貼過卷軸的那件，先問：搬過去再換／直接換／先不換。eq＝真的換上、later＝新的那件先收著
function keepAsk(h, sl, cur, it, eq, later){ if (cur.wp) { later(); washPick(sl); return; } const kn = sdHas('xmove') || stN('xmove') > 0, can = (it.x || []).length > 0, P = can ? mvPlan(h, sl, cur, it) : null, set = cur.set != null;
  openPop(`${smBub(`身上這件貼過卷軸。直接換的話，卷軸加的不會跟過去。`)}
    <div class="fgcmp s5wp"><div><b>身上的</b><span>${esc(itemName(h, cur))}</span>${(cur.x || []).map(e => `<span>${lineT(e)}</span>`).join('')}</div><div class="ye"><b>新的</b><span>${esc(itemName(h, it))}</span>${can ? it.x.map(e => `<span>${lineT(e)}</span>`).join('') : '<span class="mu">沒有附帶能力</span>'}</div></div>
    ${kn ? `<button class="smb" id="kaM" ${can && P.any ? '' : 'disabled'}>${!can ? '普通裝備搬不過去' : !P.any ? scrGot(cur) || cur.sx ? '新的那件放不下了' : '以前貼的，分不出加了多少，搬不過去' : '搬過去再換'}</button>` : ''}
    <div class="fgbt"><button class="smb fgg" id="kaL">先不換</button><button class="smb${kn ? ' fgg' : ''}" id="kaE">直接換</button></div><div class="smno">先不換：新的會先收著${set ? '' : '<br>直接換：舊的會回收'}</div>`, `換裝備・${smSlN(h, sl)}`, IC('鐵匠', 2), true, 1);
  $('popX').onclick = later; $('mission').onclick = null; $('kaL').onclick = later; $('kaE').onclick = () => eq(); if ($('kaM')) $('kaM').onclick = () => mvAsk(h, sl, cur, it, eq, later); }
function mvAsk(h, sl, cur, it, eq, later){ const P = mvPlan(h, sl, cur, it), n = stN('xmove'), used = h.mvN || 0, full = used >= MV_MAX, o = SH5.xmove, rec = shRec(), q = { k:'xmove', rec, n:1, g:o.g, now:1 }, why = n || full ? '' : shWhy(q);
  openPop(`<div class="smh"><span>${matImgTag('xmove', 40)}</span><div><b>搬到新的這件</b><small>有 ${n} 顆轉移石・${esc(h.name)}還能用 ${Math.max(0, MV_MAX - used)} 顆</small></div></div>
    <div class="s5ls">${P.x.map((e, i) => { const v0 = it.x[i][1]; return `<div class="sml${e[1] !== v0 ? ' on' : ''}"><b>${statTxt(e[0], v0)}${e[1] !== v0 ? ` → ${statTxt(e[0], e[1])}` : ''}</b></div>`; }).join('')}</div>
    <div class="s5l"><div>${P.no ? `搬得過去 ${P.n} 次，<span class="cr">${P.no} 次放不下</span>` : `${P.n} 次都搬得過去`}</div>${P.sx > (it.sx || 0) ? `<div>加格石多的次數也一起搬過去</div>` : ''}<div>一定成功</div></div>
    <button class="smb" id="mvG" ${full || !n && why ? 'disabled' : ''}>${full ? '這位勇者不能再搬了' : n ? '用 1 顆轉移石，搬過去再換' : why ? `還沒有轉移石，${esc(why)}` : `還沒有轉移石，買 1 顆 ${gemIC(o.g)}`}</button><button class="sml" id="mvB"><b><i class="arl"></i> 回上一步</b></button>`, `轉移・${smSlN(h, sl)}`, IC('鐵匠', 2), true, 1);
  $('popX').onclick = later; $('mission').onclick = null; $('mvB').onclick = () => keepAsk(h, sl, cur, it, eq, later);
  $('mvG').onclick = async () => { const b = $('mvG'); if (!n) { b.disabled = true; b.textContent = '連線中……'; const r = await shPay(q); if (!b.isConnected) return; if (r) { toast(r); } else { toast('買了 1 顆轉移石'); renderAll(); } mvAsk(h, sl, cur, it, eq, later); return; }
    if (H() !== h || gearOf(h)[sl] !== cur || !(stN('xmove') > 0)) { later(); return; } const pr = powerN(h), c0 = Object.assign({}, cur), L = mvDo(h, sl, cur, it); eq(pr); if (gearOf(h)[sl] === it && !offline) mvAnim(h, sl, c0, it, L); }; }
// 光點一行一行從舊的飛到新的
function mvAnim(h, sl, a, b, L){ const I = fgImg(); cfH0(); openPop(`<div class="cfx cfmv"><span class="cfi mva">${gearImg(h, sl, Object.assign({}, a, { set:null, f:0 }), 48)}</span><span class="cfi mvb">${gearImg(h, sl, Object.assign({}, b, { set:null, f:0 }), 48)}</span><img class="fga cfa" src="${I.anv}" alt=""><span class="mvs">${matImgTag('xmove', 30)}</span>${L.slice(0, 6).map((_, i) => `<i class="mvd" style="animation-delay:${.7 + i * .35}s"></i>`).join('')}</div>
    <div class="cft"><b class="cfmsg">卷軸加的搬過去……</b></div><div class="s5ls">${L.map(([k, v0]) => `<div class="sml"><b>${statTxt(k, v0)}</b></div>`).join('')}</div><div class="cfend"></div>`, `轉移・${smSlN(h, sl)}`, IC('鐵匠', 2), true, 1);
  const B = $('mBox'), R = [...B.querySelectorAll('.s5ls .sml')], steps = L.map(([k, v0, v1], i) => [1250 + i * 350, () => { R[i].classList.add('on'); R[i].innerHTML = `<b>${statTxt(k, v0)} → ${statTxt(k, v1)}</b>`; }]);
  cfxRun([...steps, [1500 + L.length * 350, () => { B.querySelector('.cfx').classList.add('mvok'); B.querySelector('.cfmsg').innerHTML = '<span class="cg">搬好了！</span>'; }]], () => { B.querySelector('.cfend').innerHTML = '<div class="fgbt"><button class="pb au smb" id="cfOk">好</button></div>'; $('cfOk').onclick = () => { closeMission(); renderAll(); }; }); }
