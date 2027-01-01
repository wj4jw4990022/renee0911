// §K1 §K4　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · menu10.js：新選單的頁（方絢 2027/1/1「可以」「照建議」）：狀態、個性、招式、紀錄、排程、事務所
//   原則：一樣東西只放一個地方；最多三層（首頁 → 頁 → 點進去那一層）；要動手的放前面，回頭看的收進「紀錄」
//   點進去那一層（M10.st）不另外跳小窗，整頁換掉，左上「◀」回上一層；上面不列分頁和「相關」
'use strict';
// ---------- 招式的圖：揮出去的劍光（§K4-1-招 方絢 1/1 選甲），外框兩格粗 ----------
try { const R = ['...aaaaa....', '..aAAAAAAa..', '.a....aAAAa.', '.......aAAAa', '......ww.AAa', '.....wWw.AAa', '....wWw..AAa', '.y.wWw..aAAa', '.yyWw...AAa.', '..yy...aAa..', '.hhyy..aa...', 'hh..........'],
  C = { a:'#6ab4ec', A:'#d4f0ff', w:'#96a6b8', W:'#ffffff', y:'#f2b632', h:'#a8562e' }, cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.width = cv.height = 16;
  const each = f => R.forEach((r, y) => [...r].forEach((c, x) => { if (c !== '.') f(x + 2, y + 2, c); }));
  g.fillStyle = '#3f2631'; each((x, y) => { for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (Math.abs(a) + Math.abs(b) <= 3) g.fillRect(x + a, y + b, 1, 1); });
  each((x, y, c) => { g.fillStyle = C[c]; g.fillRect(x, y, 1, 1); }); ART.ui['招式'] = [16, 16, cv.toDataURL()]; } catch (e) { console.error(e); }

// ================= 點進去那一層 =================　§K1
const M10 = { st:[], yr:null, by:null, sk:null, rd:null, flt:'all', hint:'' };
const m10T = () => M10.st[M10.st.length - 1] || null;
const m10S = () => !!m10T();
const m10N1 = s => { const D = M10D[s.k], n = D && D.n; return typeof n === 'function' ? n(H(), s.a) : n || ''; };
const m10Nm = () => m10S() ? m10N1(m10T()) : '';
const m10Up = () => M10.st.length > 1 ? m10N1(M10.st[M10.st.length - 2]) : mbK && MB[mbK] ? MB[mbK].n : '選單';
const m10Top = () => { const B = $('shB'); if (B) B.scrollTop = 0; };
function m10Go(k, a, quiet){ if (!M10D[k]) return; const t = m10T(); if (!(t && t.k === k && t.a === a)) M10.st.push({ k, a }); if (k === 'road') M10.rd = null; if (quiet) return; m10Top(); renderSheet(); }
function m10Back(){ M10.st.pop(); m10Top(); renderSheet(); }
function m10Reset(){ M10.st = []; M10.yr = M10.by = M10.sk = null; M10.flt = 'all'; }
function m10Sk(i){ M10.sk = i; renderSheet(); }   // 招式小卡「看全部招式」：直接看那一招（-1＝轉職前那一招）
// 換稱號：點稱號跳小窗
function m10Title(){ const h = H(), got = ACH.filter(a => (S.ach || {})[a.k]), row = (t, n, s) => `<button class="${(h.title || '') === t ? 'on' : ''}" data-tt="${esc(t)}"><span><b>${esc(n)}</b>${s ? `<small>${esc(s)}</small>` : ''}</span></button>`;
  openPop(`<div class="m10"><div class="skw ttl">${row('', '不戴稱號', '')}${got.map(a => row(a.t, a.t, a.n)).join('')}</div>${h.tag && typeof DKB !== 'undefined' ? `<div class="tgr" style="margin-top:8px">拿不下來的：${DKB.tag(h.tag)}</div>` : ''}</div>`, `${h.name}的稱號`, '代表作', 0, 1);
  document.querySelectorAll('#mBox [data-tt]').forEach(b => b.onclick = () => { h.title = b.dataset.tt || null; closeMission(); save(); renderAll(); if (sheetT) renderSheet(); }); }

// ================= 小零件 =================
const SM10 = t => `<small class="s12">${t}</small>`;
const m10Amt = n => { const a = Math.abs(Math.round(n)); return a >= 1e5 ? `${n < 0 ? '-' : ''}${fmt(Math.round(a / 1e4))} 萬` : fmt(Math.round(n)); };
const m10Tile = ([ic, n, w, c, at]) => `<${at ? 'button' : 'span'} class="t6 ${c || ''}" ${at || ''}>${ic ? IC(ic, 2) : ''}<span>${SM10(n)}<b>${w}</b></span></${at ? 'button' : 'span'}>`;
const m10T3 = (L, more) => `<div class="pb ns ofc hft6 t3">${L.map(m10Tile).join('')}${more || ''}</div>`;
const m10Ln = (a, b, c) => `<span class="mln ${c || ''}"><span>${a}</span><b>${b}</b></span>`;
const m10R = (ic, n, s, tag, tc, at, noA) => ckRow(ckIc(ic), n, s || '', tag || '', tc || 0, at || '', noA);
const m10L = L => `<div class="ckl ckg">${L.filter(Boolean).join('')}</div>`;
const crw10 = (ic, n, m, inner, c) => `<div class="crw ${c || ''}"><span class="crh">${ic ? IC(ic, 2) : ''}<b>${n}</b><em>${m || ''}</em></span>${inner}</div>`;
const kv10 = (ic, n, s, t, c, lk, img) => `<div class="kv${lk ? ' lk' : ''}">${img || (ic ? IC(ic, 2) : '')}<span><b>${n}</b>${s ? `<small>${s}</small>` : ''}</span>${t ? `<em class="${c || ''}">${t}</em>` : ''}</div>`;
const kcd10 = (ic, t, m, L, bt) => crw10(ic, t, m, L.join('') + (bt && bt.filter(Boolean).length ? `<div class="kvb">${bt.filter(Boolean).map(([x, at, g]) => `<button class="${g || ''}" ${at}>${x}</button>`).join('')}</div>` : ''));
const yr10 = (t, k, lo, hi) => `<span class="ryr"><button data-m10="${k}_-1" ${lo ? 'disabled' : ''} aria-label="往前">◀&#xFE0E;</button><u>${t}</u><button data-m10="${k}_1" ${hi ? 'disabled' : ''} aria-label="往後">▶&#xFE0E;</button></span>`;
const big10 = (ic, n, y, more, at, inner) => `<div class="pb ns ofc rbig"><span class="rbh">${ic ? IC(ic, 2) : ''}<b>${n}</b>${y || ''}${more ? `<button class="rgo" ${at}>${more} ›</button>` : ''}</span>${inner}</div>`;
const ymS = d => `${Math.floor(d / 12) + 1}年${d % 12 + 1}月`;
const jn10 = h => h.joined ?? h.born, mo10 = h => S.day - jn10(h);
const m10Q = (t, d) => `<span class="q10"${TIPA('問號', t, d)}>${IC('問號', 2)}</span>`;
const m10Em = t => `<span class="em10">${t}</span>`;
// 年表的顏色：金＝大事、紅＝受傷、粉＝感情、綠＝賺錢買東西、灰＝離開以後
const TL10 = { g:'#f2c14e', r:'#ff7b7b', p:'#e88aa8', u:'#6fcf97', k:'#b9a68a', b:'#59a8ff' };
const rtl10 = (c, d, t, n) => `<div class="rtl"><i style="background:${TL10[c] || c}"></i>${SM10(d)}<b>${esc(t)}${n > 1 ? `<u>${n} 次</u>` : ''}</b></div>`;

// ================= 狀態 =================　§K4-1
const m10Now = h => { const t = ($('act') && $('act').textContent || '').replace(/^[^：]*：/, ''); return t || '在村子裡'; };
const bfN10 = h => (typeof bfList === 'function' ? bfList(h).length : 0) + (typeof lgSoon === 'function' ? ['w', 'p'].filter(k => lgSoon(h, k)).length : 0);
function m10Hd(h){ const need = typeof expNeed === 'function' ? expNeed(h.lv) : 100, x = clamp(h.exp / need * 100, 0, 100), yrs = Math.floor(mo10(h) / 12) + 1, any = h.title || Object.keys(S.ach || {}).length, tg = typeof DKB !== 'undefined' && h.tag ? DKB.tag(h.tag) : '';
  const tt = any ? `<button class="htt" data-b="hf_ttl">${h.title ? esc(h.title) : '戴稱號'} ›</button>` : '', bf = bfN10(h);
  return `<div class="pb ns ofc hf1 h3"><span class="hfav">${pimg(h)}</span><div class="hfm"><div class="hfn"><b class="f22">${esc(h.name)}</b><button class="num s hfwl" data-b="hf_wl">${IC('金幣', 1)}<b>${fmt(h.wallet)}</b> ›</button></div><small class="hjb">${esc(jobName(h))}・第 ${yrs} 年　${tg ? '' : tt}</small>
    <div class="hfxp"><small>Lv ${h.lv}</small>${sq10(x, '#4a78c0').replace('sq10', 'sq10 hfx')}</div><button class="pb ns hfpw" data-b="hf_pw"><span>${IC('戰力', 1)}戰力 ${pwN(powerN(h) /* §B-戰力：寫平常的，跟裝備頁同一個數 */, 1)}</span><span>${sheetOk('hero', 'gear') ? '看裝備' : '九種能力'} ›</span></button></div>
    ${tg ? `<div class="tgr">${tt}${tg}</div>` : ''}<div class="hfnow">${SM10('現在')}<b>${esc(m10Now(h))}</b>${bf ? `<button data-m10="go_buff">加成 ${bf} 樣 ›</button>` : ''}</div></div>`; }
// 六個小格：只寫最多三個字；什麼時候變黃變紅照方絢 1/1 定的（後果開始時才變色）
function m10Six(h){ const L = rvLine(h), lv = v => v >= L[1] ? 'r' : v >= L[0] ? 'y' : '', st = h.sta || 0, sx = h.stress || 0, bn = h.burn || 0, tr = h.trust || 0, md = h.mood || 0, hl = h.health ?? 100, bed = h.bedDays || 0, sc = (h.perks || []).some(p => PERKS[p] && PERKS[p].bad);
  const fam = typeof famMood === 'function' && famMood(h), low = (v, a, b) => v < b ? 'r' : v < a ? 'y' : '';
  const sT = lv(sx) === 'r' ? '撐不住' : lv(sx) === 'y' ? '很大' : sx >= 40 ? '有一點' : '不大', bT = lv(bn) === 'r' ? '很嚴重' : lv(bn) === 'y' ? '有點倦' : bn >= 30 ? '一點點' : '沒有';
  const RV = ['', '再高下去，他會開始抱怨', '他會自己提早回家'], rk = v => RV[lv(v) === 'r' ? 2 : lv(v) === 'y' ? 1 : 0], tip = (ic, n, d) => TIPA(ic, n, d);
  return [['體力', '體力', st < 25 ? '見底' : st < 50 ? '有點累' : st < 75 ? '還可以' : '足夠', low(st, 50, 25), tip('體力', `體力 ${Math.round(st)}`, '打怪、出任務會用掉，吃飯、睡覺、休假會回來。太低容易受傷。')],
    ['壓力', '壓力', sT, lv(sx), tip('壓力', `壓力 ${Math.round(sx)}`, rk(sx) || '休假、喝一杯、聊聊天會下降。')],
    ['月亮', '倦怠', bT, lv(bn), tip('月亮', `倦怠 ${Math.round(bn)}`, rk(bn) || '一直工作不休息會慢慢累積，放幾週假會好。')],
    ['信任', '信任', ['有心事', '觀察你', '還可以', '很信任', '託付你'][trustI(h)], low(tr, 35, 25), tip('信任', `信任 ${Math.round(tr)}`, trustTxt(h))],
    ['心情', '心情', h.jl ? '悶悶的' : fam ? (/家/.test(fam) ? '擔心家' : '不太好') : md >= 75 ? '很開心' : md >= 50 ? '還不錯' : md >= 30 ? '悶悶的' : '很差', low(md, 35, 25), tip('心情', `心情 ${Math.round(md)}`, `${h.name}${moodNow(h).replace(h.name, '')}`)],
    ['急救箱', bed ? bedN(h) : '傷病', bed ? `${bed} 週` : hl < 50 ? '身體弱' : sc ? '有舊傷' : '沒事', bed || hl < 40 ? 'r' : hl < 50 ? 'y' : '', 'data-m10="go_hurt"']]; }
// 影響最大的一件事（why.js）：做得到的，右邊直接有按鈕
const WHY_GO = { sch:'排休假', care:'去照顧', sorry:'傳訊息', cheer:'傳訊息', ask:'傳訊息', date:'約他出去' };
function m10Why(h){ const x = typeof whyOn === 'function' ? whyOn(h) : null; if (!x) return `<span class="t6y"><span>${esc(moodNow(h))}</span></span>`; const D = whyDo(h, x.k), W = WHYK[x.k], t = esc(whyT(x, h));
  if (D.go) return `<button class="t6y go" data-b="hf_why"><span>${t}</span><em>${/約他/.test(D.s || '') ? '約他出去' : WHY_GO[W.do] || '去看看'} ›</em></button>`;
  return `<span class="t6y"><span>${t}${D.s ? `・${esc(D.s)}` : ''}</span></span>`; }
const wishN = w => w ? `${typeof w.t === 'number' ? `${Math.min(w.p || 0, w.t)}／${w.t}・` : ''}${w.n}` : '還沒有', goalN = h => h.revealed ? `其實是：${GOALS[h.goal].n}` : GOALS[h.said || h.goal].n;
function m10State(h){
  return m10Hd(h) + `<div class="pb ns ofc hft6">${m10Six(h).map(m10Tile).join('')}${m10Why(h)}</div>`
    + `<div class="ckl ckg"><button class="pb ns bzp ckr hrt" data-m10="go_heart1">${ckIc('個性')}<span class="bzpn"><b>${esc(h.name)}心裡</b><span class="hg">${SM10('心願')}<em>${esc(wishN(h.wish))}</em>${SM10('目標')}<em>${esc(goalN(h))}</em></span></span><i><i class="arr"></i></i></button></div>`; }
// ================= 個性 =================　§K4-1　（天賦六格跟「內在」是同一份，併成「六種個性」一張，裡面放六角圖）
const hexOk = h => { const km = S.day - h.born; return k => km >= HEX_REVEAL[k] || (k === 'H' && h.revealed) || (h.hexEarly || []).includes(k); };
const pk10 = h => (h.perks || []).filter(p => PERKS[p] && !PERKS[p].bad), bp10 = h => typeof BP !== 'undefined' ? Object.keys(BP).filter(k => bpHas(h, k) && !bpWait(h, k)) : [];
function m10Mind(h){ const ok = hexOk(h), n = Object.keys(HEX).filter(ok).length, pk = pk10(h), bp = bp10(h), pn = pk.map(p => PERKS[p].n).concat(bp.map(k => BP[k].n)), ds = (h.des || []).map((k, i) => desKn(h, i) ? DESIRES[k].n : '').filter(Boolean), hk = hlKnown(h);
  return m10L([m10R('個性', '六種個性', `${TRAITS[h.trait].n}（主）・${TRAITS[h.trait2].n}（副）`, `看出 ${n}／6`, 1, 'data-m10="go_hex"'),
    pn.length ? m10R('名聲', '特點', pn.slice(0, 3).join('・') + (pn.length > 3 ? '…' : ''), `${pn.length} 個`, 1, 'data-m10="go_perk"') : m10R('名聲', '特點', '還沒有'),
    m10R('心情', '最在乎的事', ds.length ? ds.join('・') : '還不知道・許心願時會知道', '', 0, 'data-m10="go_des"'),
    m10R('說話', '心裡話', hk ? '他跟你說過的事' : '傳訊息、約他出去時可能會說', `${hk}／5`, 1, 'data-m10="go_heart"'),
    typeof svOn === 'function' && svOn() ? m10R('兩個人', '換一位勇者', '不再合作，找下一位', '', 0, 'data-b="hf_sever"') : '']); }

// ================= 招式 =================　§K4-1-招
const SKLV = [1, 10, 20, 30, 40];
const skList = h => [jcBase(h.cls), ...(h.br ? jcMoves(h.br) : ['', '', '', ''])];
// 一個月一次的（神聖守護、復活）用過了
const skUsed = (h, n) => n === '神聖守護' && h.grdMo === S.day || n === '復活' && h.revMo === S.day;
const skTop = (n, em, c, sel, extra) => `<span class="skt"><img src="${skIconUrl(n)}" alt=""><b>${n}</b>${m10Q(n, jcNum(n))}<em class="${c}">${em}</em></span><canvas class="skc" data-jcd="${esc(n)}|${sel}|${extra}" width="300" height="164" aria-label="${n}的演出"></canvas><span class="sk1">${JC_ONE[n] || esc(SB[n].d)}</span>`;
function m10Skill(h){ const L = skList(h), have = h.job || 0, can = have < JOB_MAX && h.lv >= JOB_LV[have + 1], ns = h.skN && h.skN <= have ? h.skN : 0;
  let s = M10.sk == null ? (ns ? ns - 1 : have) : M10.sk + 1; if (!L[s]) s = Math.min(have, L[s] ? s : 0); const n = L[s], got = s <= have;
  const em = !got ? (s === have + 1 && can ? ['轉職後學到', 'u'] : [`${SKLV[s]} 級學到`, 'no']) : skUsed(h, n) ? ['這個月用過了', 'u'] : ['已經學會', ''];
  const tl = L.map((m, k) => `<button class="skb${k > have ? ' lk' : ''}${k === s ? ' on' : ''}" ${m ? `data-m10="sk_${k}"` : 'disabled'}><small>${SKLV[k]} 級</small>${m ? `<img src="${skIconUrl(m)}" alt="">` : '<i class="sk0"></i>'}<b>${m || '？'}</b>${ns === k && k ? '<u>新</u>' : ''}</button>`).join('');
  const way = have >= 2 && !skwWait(h) /* 方絢 1/1「看完學會新招就有」：不等介紹卡 */;
  const road = can ? m10R('往上', '可以轉職了', h.br ? '他有空就會來問你' : '他有空就會來問你走哪條', '', 0, 'data-m10="go_road"').replace('ckr"', 'ckr yel"')
    : m10R('往上', '轉職的路', h.br ? `現在：${BRANCH[h.br].n[have - 1]}${have < JOB_MAX ? `・下一次 ${JOB_LV[have + 1]} 級` : '・走到最後了'}` : '10 級可以轉職，先看兩條路', '', 0, 'data-m10="go_road"');
  return `<div class="crw">${skTop(n, em[0], em[1], Math.max(s, got ? s : have), h.cls + '|' + (h.br || ''))}<div class="sk5">${tl}</div></div>` + m10L([way && m10R('說話', '用招交代', `現在：${SK_WAY[h.skWay || 0]}`, '', 0, 'data-m10="go_way"'),
    h.cls === 'thief' && m10R('戰力', '偷竊、眼尖', '盜賊一直都有的本事'), road]); }
function m10Way(h){ return crw10('說話', '打怪時怎麼用招', '', `<div class="skw">${SK_WAY.map((t, i) => { const ok = skwHas(h, i); return `<button class="${(h.skWay || 0) === i ? 'on' : ''}" data-m10="way_${i}">${IC(SKW_IC[i], 2)}<span><b>${t}</b>${ok ? '' : '<small>他還沒學會這種招，選了先沒作用</small>'}</span></button>`; }).join('')}</div>`); }
// 轉職的路：還沒選＝兩條路同一頁比；選了＝看自己走到哪
function m10Road(h){ const have = h.job || 0;
  if (h.br) { const b = h.br, mv = jcMoves(b), left = have < JOB_MAX ? JOB_LV[have + 1] - h.lv : 0;
    return crw10('往上', '他走的路', have >= JOB_MAX ? '走到最後了' : left > 0 ? `再 ${left} 級轉職` : '可以轉職了', BRANCH[b].n.map((x, k) => kv10(k < have ? '打勾' : '鎖', x, `${JOB_LV[k + 1]} 級・${k < have ? '學會了' : '會學到'}${mv[k]}`, k === have - 1 ? '現在' : k === have ? '下一次' : '', k === have - 1 ? 'b' : 'y', k >= have)).join(''))
      + crw10('戰力', '這條路給他的', '', `<small class="rtc">${JC_PATH[b][1].join('・').replace(/　/g, '・')}</small>`); }
  const Bs = Object.keys(BRANCH).filter(b => BRANCH[b].c === h.cls), [ob, oi] = M10.rd || [Bs[0], 0], n = jcMoves(ob)[oi];
  return `<div class="rdt">${skTop(n, `${JOB_LV[oi + 1]} 級學到`, 'no', oi + 1, h.cls + '|' + ob)}</div>` + Bs.map(b => `<div class="rdb"><span class="rdh"><b>${BRANCH[b].n[0]}</b><small>${JC_PATH[b][0]}</small></span><span class="rdc">${JC_PATH[b][1].flatMap(x => x.split('　')).map(x => `<span>${x}</span>`).join('')}</span><div class="rd4">${jcMoves(b).map((m, k) => `<button class="skb${b === ob && k === oi ? ' on' : ''}" data-m10="rd_${b}_${k}"><small>${JOB_LV[k + 1]} 級</small><img src="${skIconUrl(m)}" alt=""><b>${m}</b></button>`).join('')}</div></div>`).join('')
    + `<small class="rtc">${h.lv >= JOB_LV[1] ? '他有空就會來問你，' : `${JOB_LV[1]} 級時他會來問你才選，`}選了就不能換</small>`; }

// ================= 紀錄・他的一生 =================　§K4-1-紀
// 相處滿 6 個月才看得出幸福感和遺憾（方絢 1/1）；只管什麼時候看得到，算法不動
const KN_MO = 6, knOk = h => mo10(h) >= KN_MO;
const hpW = (w, v) => w != null && w < KN_MO ? ['相處的時間還太短', ''] : v == null ? ['', ''] : v >= 70 ? ['過得很幸福', 'cg'] : v >= 40 ? ['過得還可以', ''] : ['過得不太好', 'cr'];
const LC10 = t => lifeColor(t);
// 自己買：不算他自己接的案子
const own10 = h => (h.buys || []).filter(b => b.k !== '自己安排' && !/自己接了/.test(b.t)).slice().reverse(), ownP = t => { const m = String(t).match(/（([\d,]+) 金）$/); return m ? +m[1].replace(/,/g, '') : 0; };
const ownK = b => { const k = b.k || (/強化/.test(b.t) ? '自己強化' : /藥水/.test(b.t) ? '自己買藥' : /看了醫生|看病/.test(b.t) ? '自己看病' : /進修/.test(b.t) ? '自費進修' : ''); return { 自己強化:['上升', '強化'], 自己買藥:['醫務室', '藥水'], 自己看病:['生病', '看病'], 自費進修:['經驗', '進修'], 櫃子拿藥:['醫務室', '櫃子拿'] }[k] || ['金幣', '買']; };
const ownS = (t, h) => { let x = String(t).replace(h.name, '').replace(/（[\d,]+ 金）$/, '').replace(/^用自己的錢/, '').replace(/^你不在的時候，/, ''); const m = x.match(/^把(.+?) \+\d+ ?強化到 (\+\d+)$/) || x.match(/^把(.+?) ?強化到 (\+\d+)$/); if (m) return `${m[1]} → ${m[2]}`; return x.replace(/^自己掏錢去/, '').replace(/^自己花錢/, '').replace(/^買了 ?/, ''); };
const yOf = d => Math.floor((d || 0) / 12);
const lgY = (h, y) => (h.log || []).filter(e => e.t && yOf(e.d) === y).slice().reverse();
// 年表停在哪一年：沒選過＝最近有事的那一年
function yr10k(h){ const a = yOf(jn10(h)), b = yOf(S.day); if (M10.yr == null) { let y = b; while (y > a && !lgY(h, y).length) y--; M10.yr = y; } M10.yr = clamp(M10.yr, a, b); return [M10.yr, a, b]; }
function m10Life(h){ const kn = knOk(h), rg = regrets(h), hp = happyOf(rg), rn = rg.filter(r => r.lv).length, wn = (h.mem || []).filter(m => m.k === 'wishOk').length, [y, a, b] = yr10k(h), L = lgY(h, y), W = S.wall || [], bs = own10(h);
  return m10T3([['心情', '幸福感', kn ? hp : '？', '', TIPA('心情', '幸福感', kn ? '如果人生現在結束，他覺得自己過得多幸福（滿分 100）' : '剛認識，還看不出來')], ['名聲', '達成心願', `${wn} 次`], ['危險', '遺憾', kn ? `${rn} 個` : '？', kn && rn ? 'y' : '']])
    + big10('排程', '年表', yr10(`第 ${y + 1} 年`, 'yr', y <= a, y >= b), '全部', 'data-m10="go_log"', L.length ? `<span class="rtw">${L.slice(0, 3).map(e => rtl10(LC10(e.t), ymS(e.d || 0), e.t)).join('')}</span>` : m10Em('這一年沒有記下什麼事'))
    + m10L([m10R('危險', '遺憾', kn ? (x => x ? `${esc(x.n)}・點了看怎麼補` : '現在沒有')(rg.find(r => r.lv)) : '剛認識，還看不出來', '', 0, kn ? 'data-m10="go_regret"' : ''),
      m10R('金幣', '自己買', bs.length ? `最近：${esc(ownS(bs[0].t, h))}` : '還沒有自己買過東西', bs.length ? `${bs.length} 筆` : '', 1, bs.length ? 'data-m10="go_own"' : ''),
      W.length && m10R('歷代', '前幾位勇者', esc([...W].reverse().slice(0, 3).map(w => w.name).join('、')), `${W.length} 位`, 1, 'data-m10="go_gens"')]); }
const LF10 = [['all', '全部'], ['glory', '大事', '#f2c14e'], ['hurt', '受傷', '#ff7b7b'], ['love', '感情', '#e88aa8'], ['gain', '賺錢', '#6fcf97']];
function m10Log(h){ const [y, a, b] = yr10k(h), c = (LF10.find(x => x[0] === M10.flt) || [])[2], L = lgY(h, y).filter(e => !c || lifeColor(e.t) === c || M10.flt === 'glory' && LIFE_BIG2.test(e.t)), [pg, bar] = pager('m10log', L, 9);
  return crw10('排程', '年表', yr10(`第 ${y + 1} 年`, 'yr', y <= a, y >= b), `<div class="flt">${LF10.map(([k, n]) => `<button class="${M10.flt === k ? 'on' : ''}" data-m10="flt_${k}">${n}</button>`).join('')}</div>` + (pg.length ? `<span class="rtw lf20">${pg.map(e => rtl10(LC10(e.t), `${(e.d || 0) % 12 + 1} 月`, e.t)).join('')}</span>` : m10Em(c ? '這一年沒有這一類的事' : '這一年沒有記下什麼事'))) + bar; }
function m10Regret(h){ const rg = regrets(h), hp = happyOf(rg), p = pron(h), TIP = [`讓${p}多自己做決定：放寬「自己接案」、少硬排${p}不想做的事`, `多排休息，別讓${p}體力一直見底`, `多回應${p}說的話，少「已讀不回」，偶爾關心一下`, `讓${p}交朋友：請客、帶朋友一起出任務`, `照顧${p}的心情：心願、稱讚、請喝一杯`];
  return crw10('心情', '如果人生現在結束', `幸福感 ${hp}`, `<span class="fvb"><i style="width:${clamp(hp, 2, 100)}%;background:${hp >= 70 ? '#6cc060' : hp >= 40 ? '#f2c14e' : '#e0503c'}"></i></span>`) + kcd10('危險', '遺憾', '', rg.map((r, i) => kv10(r.lv ? '打叉' : '打勾', r.n, `${r.why}${r.lv ? `<i class="fx10">${TIP[i]}</i>` : ''}`, ['沒有', '有一點', '很遺憾'][r.lv], ['', 'y', 'r'][r.lv]))); }
function m10Own(h){ const bs = own10(h), yr = bs.filter(b => b.d > S.day - 12).reduce((a, b) => a + ownP(b.t), 0), [pg, bar] = pager('own', bs, 7);
  return m10T3([['金幣', '他的錢包', m10Amt(h.wallet)], ['下降', '近一年花', m10Amt(yr)], ['說明書', '一共', `${bs.length} 筆`]]) + kcd10('金幣', '自己買的', m10Q('自己買', `${h.name}會自己出錢強化裝備、買藥水、看病、進修。花多少看他的人生目標。`), pg.map(b => { const [ic, tg] = ownK(b), p = ownP(b.t); return kv10(ic, esc(ownS(b.t, h)), `${ymS(b.d || 0)}・${tg}`, p ? `${fmt(p)} 金` : ''); })) + bar; }
// ================= 紀錄・以前的勇者 =================　§I2-9　（資料：pasthero.js）
const wEnd = w => w.died ? (w.act === 'retired' ? '退休後過世了' : '已經過世了') : w.act === 'left' ? (w.toN ? `去了${w.toN}` : '離開了') : w.act === 'dead' ? '戰死' : w.act === 'retired' ? '退休' : w.end || '';
const wYr = w => { const a = yOf(w.from) + 1, b = yOf(w.to) + 1; return a === b ? `第 ${a} 年` : `第 ${a}～${b} 年`; };
const wFc = w => w.face ? `<img class="pimg" src="${w.face}" alt="">` : `<span class="pimg">${IC('歷代', 3)}</span>`;
const wAt = a => (S.wall || [])[+a], wPg = { i:0 };
function m10Gens(h){ const W = (S.wall || []).map((w, i) => [w, i]).reverse(); if (!W.length) return crw10('歷代', '前幾位勇者', '', m10Em(`還沒有送走過勇者，${esc(h.name)}是第一位`)); const [pg, bar] = pager('m10gen', W, 4);
  return pg.map(([w, i]) => { const [t, c] = hpW(w.mo, w.happy); return `<button class="pb ns gnk" data-m10="go_one_${i}">${wFc(w)}<span><b>${esc(w.name)}</b><small>第 ${w.gen} 代・${wYr(w)}・Lv ${w.lv}</small><small>${esc(wEnd(w))}${t ? `・<b class="${c}">${t}</b>` : ''}</small></span><i><i class="arr"></i></i></button>`; }).join('') + bar; }
const wBig = w => w.big || (w.log || []).map(x => ({ d:x.d, t:x.t, c:'' })), bigC = e => e.c || lifeColor(e.t);
function m10One(h, a){ const w = wAt(a); if (!w) return ''; const [t, c] = hpW(w.mo, w.happy), B = wBig(w), L = [...B].reverse(), ph = typeof wallPics === 'function' ? wallPics(w) : [], F = w.fam, aft = w.aft || [];
  const fl = F ? [F.mate && `另一半${F.mate}`, F.kids && F.kids.length && `孩子${F.kids.join('、')}`].filter(Boolean).join('、') : '', rt = w.rgt ? (w.mo != null && w.mo < KN_MO ? '' : w.rgt.length ? `${w.rgt.length} 個遺憾` : '沒有遺憾') : '';
  return crw10('歷代', `第 ${w.gen} 代`, wYr(w), `<div class="pvh">${wFc(w)}<span><b>${esc(w.cls)}・Lv ${w.lv}</b><small>${esc(wEnd(w))}${t ? `・<b class="${c}">${t}</b>` : ''}</small>${w.ttl ? `<small>稱號「${esc(w.ttl)}」</small>` : ''}${w.tag && typeof DKB !== 'undefined' ? DKB.tag(w.tag) : ''}</span></div>${w.say ? `<span class="wd20">他最後對你說：「${esc(w.say)}」</span>` : ''}`)
    + big10('排程', w.big ? '他的大事' : '他的事', '', w.big ? `全部 ${B.length} 件` : `最後 ${B.length} 件`, `data-m10="go_big_${a}"`, L.length ? `<span class="rtw lf20">${L.slice(0, 3).map(e => rtl10(bigC(e), ymS(e.d || 0), e.t, e.n)).join('')}</span>` : m10Em('沒有留下紀錄'))
    + m10L([aft.length && m10R('休息', '離開以後', esc(aft[aft.length - 1].t), `${aft.length} 件`, 0, `data-m10="go_aft_${a}"`), ph.length && m10R('生平', '你們的照片', esc(ph.slice(0, 2).map(p => p.t || '').filter(Boolean).join('、')), `${ph.length} 張`, 1, `data-m10="go_gph_${a}"`),
      (fl || rt) && m10R('戀人', '家人和遺憾', esc([fl, rt].filter(Boolean).join('・')), '', 0, w.rgt && w.rgt.length || F ? `data-m10="go_gfm_${a}"` : '')]); }
function m10Big(h, a){ const w = wAt(a); if (!w) return ''; const B = wBig(w), [pg, bar] = pager('m10big', B, 8); return crw10('排程', w.big ? `一共 ${B.length} 件` : `最後 ${B.length} 件`, '', `<span class="rtw lf20">${pg.map(e => rtl10(bigC(e), ymS(e.d || 0), e.t, e.n)).join('')}</span>`) + bar; }
function m10Aft(h, a){ const w = wAt(a); return w ? crw10('休息', `${esc(w.name)}離開以後`, '', `<span class="rtw lf20">${(w.aft || []).map(e => rtl10(e.c || 'k', e.d == null ? '' : ymS(e.d), e.t)).join('')}</span>`) : ''; }
const pht10 = (L, at, face) => `<div class="pb ns ofc albg">${L.map((p, i) => `<button class="pb ns alc" ${at(i)}>${p.img ? `<img src="${p.img}" alt="">` : `<span class="alph">${face}</span>`}<b>${esc(p.t || '')}</b><small>${albWhen(p.d || 0)}</small></button>`).join('')}</div>`;
function m10Gph(h, a){ const w = wAt(a); if (!w) return ''; const L = wallPics(w).slice().sort((x, y) => (x.d || 0) - (y.d || 0)), [pg, bar] = pager('m10gph', L.map((p, i) => [p, i]), 6); return pht10(pg.map(x => x[0]), i => `data-m10="gpv_${a}_${pg[i][1]}"`, wFc(w)) + bar; }
function m10Gfm(h, a){ const w = wAt(a); if (!w) return ''; const F = w.fam || {}, sh = w.mo != null && w.mo < KN_MO;
  return kcd10('戀人', '家人', '', [F.mate ? kv10('戀人', esc(F.mate), F.wed ? '另一半' : '交往的人') : '', ...(F.kids || []).map(k => kv10('心願', esc(k), '孩子'))].filter(Boolean).concat(F.mate || (F.kids || []).length ? [] : [m10Em('沒有成家')]))
    + (w.rgt ? kcd10('危險', '遺憾', '', sh ? [m10Em('相處的時間還太短，看不出來')] : w.rgt.length ? w.rgt.map(r => kv10('打叉', esc(r))) : [m10Em('沒有留下遺憾')]) : ''); }

// ================= 紀錄・你們 =================
function m10Us(h){ if (typeof keepFill === 'function') keepFill(h); const K = [...(h.keep || [])].reverse(), g = K.filter(b => b.s > 0).length, old = (S.prom || []).filter(p => p.st === 1 || p.st === 2), ok = old.filter(p => p.st === 1).length, A = albList(h), L = A.map((p, i) => [p, i]).slice(-3).reverse();
  return m10T3([['信任', '感激', `${g} 件`], ['壓力', '過不去', `${K.length - g} 件`, K.length - g ? 'y' : ''], ['打勾', '約定', old.length ? `做到 ${ok}` : '還沒有']])
    + big10('生平', '相簿', '', A.length ? `${A.length} 張` : '', 'data-m10="go_alb"', L.length ? `<span class="rpw">${L.map(([p, i]) => `<button class="rph" data-b="al_v_${i}"><span class="rpi">${p.img ? `<img src="${p.img}" alt="">` : pimg(h)}</span>${SM10(esc(p.t || ''))}</button>`).join('')}</span>` : m10Em('還沒有照片，重要的時刻會自己記下來'))
    + m10L([m10R('說話', '他記得的事', K.length ? esc((B => (K[0].s > 0 ? B.g : B.b) || '')(KEEP[K[0].k] || {})) : '你替他做的決定，他會記在這裡', K.length ? `${K.length} 件` : '', 1, K.length ? 'data-m10="go_mem"' : ''),
      m10R('打勾', '以前的約定', old.length ? `做到 ${ok}・沒做到 ${old.length - ok}` : '答應他的事，還沒做到的在「排程」', old.length ? `${old.length} 件` : '', 1, old.length ? 'data-m10="go_prom"' : '')]); }
function m10Mem(h){ const K = [...(h.keep || [])].reverse(), [pg, bar] = pager('bond', K, 4);
  return pg.map(b => { const B = KEEP[b.k] || {}; return `<div class="bdc ${b.s > 0 ? 'gd' : 'bd'}"><small>${ym(b.d)}・${KEEP_C[B.c] || ''}</small><div>${esc((b.s > 0 ? B.g : B.b) || '')}</div>${b.q ? `<q>${esc(b.q)}</q>` : ''}${(b.e || []).map(e => `<i>${ym(e.d)}，${pron(h)}又說：${esc(e.q)}</i>`).join('')}</div>`; }).join('') + bar; }
const pmBt = (i, inner) => `<button class="kvx" data-b="pm_v_${i}">${inner}</button>`;
function m10Prom(h){ const L = (S.prom || []).map((p, i) => [p, i]).filter(([p]) => p.st === 1 || p.st === 2).reverse(), [pg, bar] = pager('m10pm', L, 7); return kcd10('打勾', '以前的約定', '', pg.map(([p, i]) => pmBt(i, kv10(p.st === 1 ? '打勾' : '打叉', esc(p.t), ymS(p.d || 0), p.st === 1 ? '做到了' : '沒做到', p.st === 1 ? '' : 'r')))) + bar; }

// ================= 紀錄・成績 =================
// 這個月還沒結的帳：對話裡花的錢月底才補進「其他」，先算進來
const finC = () => { const c = Object.assign({}, S.finM || {}), o = Math.round(S.gold - (S.finG0 ?? S.gold) - Object.values(c).reduce((a, v) => a + v, 0)); if (o) c.other = (c.other || 0) + o; return c; };
const io10 = c => { let i = 0, o = 0; Object.values(c || {}).forEach(v => v > 0 ? i += v : o -= v); return [i, o]; };
const yrIO = y => { const M = Array(12).fill(null); (S.finH || []).forEach(x => { if (yOf(x.d) === y) M[x.d % 12] = io10(x.c); }); if (y === yOf(S.day)) M[S.day % 12] = io10(finC()); return M; };
const by10 = () => { const a = Math.min(yOf(S.day), ...(S.finH || []).map(x => yOf(x.d))), b = yOf(S.day); M10.by = clamp(M10.by == null ? b : M10.by, a, b); return [M10.by, a, b]; };
function m10Score(h){ const now = yrIO(yOf(S.day)).filter(Boolean), I = now.reduce((a, x) => a + x[0], 0), O = now.reduce((a, x) => a + x[1], 0), D = S.qDone || [], ok = D.filter(x => x.ok).length, [y, a, b] = by10(), M = yrIO(y), mx = Math.max(1, ...M.filter(Boolean).flat()), got = S.ach || {}, gk = Object.keys(got), la = gk.length ? ACH.find(x => x.k === gk.sort((p, q) => (got[q].d || 0) - (got[p].d || 0))[0]) : null, any = (S.finH || []).length;
  return m10T3([['上升', '今年賺', m10Amt(I)], ['下降', '今年花', m10Amt(O)], ['任務', '做完委託', `${D.length}${D.length >= 60 ? '＋' : ''} 件`]])
    + big10('金幣', '帳本', any ? yr10(`第 ${y + 1} 年`, 'by', y <= a, y >= b) : '', any ? '每個月' : '', 'data-m10="go_book"', any ? `<span class="rmw">${M.map((x, i) => `<button class="rmo${y === yOf(S.day) && i === S.day % 12 ? ' now' : ''}" ${x ? `data-of="mrep_${i}_${y}"` : 'disabled'} aria-label="${i + 1} 月"><span class="rmb">${x ? `<i style="height:${Math.round(x[0] / mx * 100)}%;background:#6cc060"></i><i style="height:${Math.round(x[1] / mx * 100)}%;background:#f08a9a"></i>` : ''}</span>${SM10(i + 1)}</button>`).join('')}</span><span class="rlg"><i style="background:#6cc060"></i>賺<i style="background:#f08a9a"></i>花・點一個月看</span>` : m10Em('第一個月過完，就看得到賺多少'))
    + m10L([m10R('任務', '做完的委託', D.length ? `最近：${esc(D[D.length - 1].n)}` : '還沒有做完的委託', D.length ? `成功 ${ok}` : '', 2, D.length ? 'data-m10="go_done"' : ''),
      m10R('代表作', '成就和圖鑑', la ? `最近：${esc(la.n)}` : '還沒有達成的', `${gk.length}／${ACH.length}`, 1, 'data-m10="go_ach"')]); }
function m10Book(){ const L = (S.finH || []).slice().reverse(), [pg, bar] = pager('m10bk', L, 7), e = (S.yearRep || []).slice(-1)[0];
  return kcd10('金幣', '每個月的帳', '', pg.map(x => { const [i, o] = io10(x.c), n = Math.round(i - o); return `<button class="kvx" data-of="mrep_${x.d % 12}_${yOf(x.d)}">${kv10('', ymS(x.d), `賺 ${fmt(Math.round(i))}・花 ${fmt(Math.round(o))}・月底剩 ${fmt(x.g)}`, `${n >= 0 ? '+' : ''}${m10Amt(n)}`, n < 0 ? 'r' : '')}</button>`; })) + bar
    + m10L([e && m10R('說明書', '年度總結', `第 ${e.y + 1} 年：賺 ${m10Amt(e.inc)}・花 ${m10Amt(e.out)}`, '', 0, 'data-of="ysum"')]) + ((S.dqL || []).length ? kcd10('月亮', '沒有回來的那一晚', '', S.dqL.map(x => kv10('', esc(x.n), '', `${fmt(x.g)} 金`))) : ''); }
function m10Done(){ const L = (S.qDone || []).slice().reverse(), [pg, bar] = pager('done', L, 7), ok = L.filter(x => x.ok).length;
  return kcd10('任務', L.length >= 60 ? '最近 60 件' : `一共 ${L.length} 件`, `成功 ${ok}・賺進 ${m10Amt(L.reduce((a, x) => a + (x.g > 0 ? x.g : 0), 0))} 金`, pg.map(x => kv10(x.ok ? '打勾' : '打叉', esc(x.n), [ymS(x.d || 0), x.bz ? (BIZ[x.bz] || {}).n : '', x.who, x.f ? `名聲 ${x.f > 0 ? '+' : ''}${fmt(x.f)}` : ''].filter(Boolean).map(esc).join('・'), x.g ? `${x.g > 0 ? '+' : ''}${fmt(x.g)} 金` : x.ok ? '' : '沒成功', x.g < 0 || !x.ok ? 'r' : ''))) + bar; }

// ================= 排程 =================　§K4-2b
const ZIC = i => i === 0 ? '休息' : ['草原', '森林', '荒地'][i - 1] || '危險', PN10 = { mine:'由我安排', ask:'先問我', free:'放手' }, PIC10 = { mine:'鎖', ask:'問號', free:'放手' };
// 要做到的事：約定、代言合約、升格考核；快到期的在上面，一直記著的放最後
function todo10(h){ const L = (S.prom || []).map((p, i) => [p, i]).filter(([p]) => !p.st || p.st === 3).map(([p, i]) => { const l = p.st === 3 ? 999 : p.until - S.day; return { ic:p.k === 'wish' ? '心願' : p.k === 'rest' ? '休息' : p.k === 'company' ? '心情' : '時間', t:p.t, l, s:'你答應的', g:p.st === 3 ? '一直記著' : l <= 0 ? '這個月' : `剩 ${l} 個月`, c:p.st === 3 ? '' : l <= 0 ? 'r' : l <= 1 ? 'y' : '', at:`data-b="pm_v_${i}"` }; });
  const c = S.contract; if (c) { const l = c.until - S.day, ok = c.done >= c.need; L.push({ ic:'代表作', t:`${c.who}的代言（${Math.min(c.done, c.need)}／${c.need}）`, l:ok ? 900 : l, s:ok ? '做滿了' : `代言、綜藝、見面會；沒做到要賠 ${fmt(c.pen)} 金`, g:ok ? '做滿了' : l <= 0 ? '這個月' : `剩 ${l} 個月`, c:ok ? '' : l <= 0 || (c.need - c.done) > l ? 'r' : l <= 1 ? 'y' : '', at:'' }); }
  const ex = (S.agTasks || []).find(t => t.exam) || S.queue.find(t => t.exam); if (ex) { const l = ex.until - S.day; L.push({ ic:'名聲', t:ex.n, l, s:S.queue.includes(ex) ? '已經排好了' : '點了去「委託」接', g:l <= 0 ? '這個月' : `剩 ${l} 個月`, c:l <= 1 ? 'y' : '', at:S.queue.includes(ex) ? '' : 'data-m10="open_q"' }); } else if (typeof examDue === 'function' && examDue()) L.push({ ic:'名聲', t:'升格考核', l:800, s:'下次開通新的一層或新的一區就算考過', g:'條件到了', c:'', at:'' });
  return L.sort((a, b) => a.l - b.l); }
function m10Cal(h){ const np = schedPages(h); SCHP = clamp(SCHP, 0, np - 1); const p = SCHP, o = p * 12, C = schedCells(h, p), eta = etaList(), wk0 = wkOf(), rows = {}; let lateT = '';
  C.forEach((x, i) => { const c = o + i, w = wk0 + c, mi = Math.floor(w / WK), wn = w % WK, it = x.i != null ? S.queue[x.i] : null, first = i === 0 || C[i - 1].i !== x.i, late = !!(it && it.until && dkMo(eta[x.i]) > it.until), wait = it && it.by === 'hero' && !it.agreed;
    if (late && !lateT) lateT = `${esc(it.n.replace(/^[^：]*：/, ''))}會趕不上 ${it.until % 12 + 1} 月的期限`;
    const ic = x.ic || x.eic, mo = (S.day + mi) % 12 + 1; (rows[mi] = rows[mi] || Array(WK).fill('<span class="cdc wpst"></span>'))[wn] = `<button class="cdc ${x.c === 'p' || !x.c && x.e ? 'e' : x.c || ''}${c === 0 ? ' now' : ''}" data-sc="${c}" aria-label="${mo} 月第 ${wn + 1} 週${x.t ? '：' + esc(x.t) : ''}${x.e ? '：' + esc(x.e) : ''}">${ic ? IC(ic, 2) : ''}${it && first && it.pin ? '<u>先</u>' : ''}${first && wait ? '<u class="q">?</u>' : ''}${first && late ? '<u class="l">晚</u>' : ''}${whyArw(c)}</button>`; });
  const g = Object.keys(rows).map(mi => `<b>${(S.day + +mi) % 12 + 1}月</b>${rows[mi].join('')}`).join(''), q0 = S.queue[0], rt = t => esc(String(t).replace(/^[^：]*：/, ''));
  const busy = h.mission && (h.act === 'mission' || h.dayOut) /* 接了晚上的委託、白天先去打怪也算 */, bl = busy ? Math.max(1, actWk(h)) : h.bedDays || 0, n0 = q0 ? eta[0] - dk() : 0;
  const nx = busy ? [`正在做：${rt(h.mission.n)}`, h.act !== 'mission' ? '晚上去' : bl <= 1 ? '這週做完' : `還要 ${bl} 週`] : bl ? [`正在${bedN(h)}`, `還要 ${bl} 週`] : q0 ? [`下一件：${q0.kind === 'rest' ? '休假' : rt(q0.n)}`, n0 <= 0 ? '這週' : n0 === 1 ? '下週' : `${n0} 週後`] : ['還沒有排什麼', ''];
  const jb = busy && !!tmCard(h), pgr = np > 1 ? `<span class="ryr"><button data-scp="-1" ${p <= 0 ? 'disabled' : ''} aria-label="前 12 週">◀&#xFE0E;</button><u>${p + 1}／${np}</u><button data-scp="1" ${p >= np - 1 ? 'disabled' : ''} aria-label="後 12 週">▶&#xFE0E;</button></span>` : '點一格排休息、挑委託';
  return crw10('排程', p ? `第 ${o + 1}～${o + 12} 週` : '接下來 12 週', pgr, `<div class="kal">${g}</div>${lateT ? `<span class="cnx"><b class="cr">${lateT}</b></span>` : ''}${jb ? `<button class="cnx jb" data-m10="go_job">` : '<span class="cnx">'}<b>${nx[0]}</b><small>${nx[1]}${jb ? ' ›' : ''}</small></${jb ? 'button' : 'span'}>`); }
// 正在做的那件：還要多久、叫他回來（原本排在排程頁最上面）
function m10Job(h){ return tmCard(h) || crw10('任務', '正在做的委託', '', m10Em('現在沒有在做的委託')); }
function m10Sch(h){ const T = todo10(h), pol = S.autonomy || 'ask', px = pinNx(), pl = S.plan || 0, q = typeof quitVis === 'function' && quitVis(), qh = q ? quitHr() : 0;
  const pr = T.slice(0, 2).map(x => `<${x.at ? 'button' : 'div'} class="pmx" ${x.at}>${IC(x.ic, 2)}<b>${esc(x.t)}</b><em class="${x.c}">${x.g}</em></${x.at ? 'button' : 'div'}>`).join('') || m10Em(`還沒有答應${esc(h.name)}什麼事`).replace('em10', 'em10 lo');
  const D = [[PIC10[pol], '自己接案', PN10[pol], '', 'data-m10="go_auto"'], px ? ['危險', '下次打怪', CELL_N[px.z][px.c], 'y', 'data-m10="go_pin"'] : [ZIC(pl), '沒排程時', pl ? ZONES[pl - 1].n : '休息', '', 'data-pzp="1"'], q && ['時間', '收工時間', quitTxt(qh), qh >= 30 ? 'r' : qh > 24 ? 'y' : '', 'data-m10="go_quit"']].filter(Boolean);
  return m10Cal(h) + crw10('打勾', '要做到的事', T.length > 2 ? `<button class="rgo" data-m10="go_todo">全部 ${T.length} 件 ›</button>` : T.length ? `${T.length} 件` : '', pr) + m10T3(D).replace('t3">', `t3 dy" style="grid-template-columns:repeat(${D.length},minmax(0,1fr))">`); }
function m10Todo(h){ const [pg, bar] = pager('m10td', todo10(h), 7); return kcd10('打勾', '還沒做到的', '快到期的在上面', pg.map(x => { const k = kv10(x.ic, esc(x.t), esc(x.s), x.g, x.c); return x.at ? `<button class="kvx" ${x.at}>${k}</button>` : k; })) + bar; }
function m10Auto(h){ const pol = S.autonomy || 'ask', PD = { mine:`${h.name}不會自己接案，全部由你排`, ask:`${h.name}想接的會先來問你，你點頭才去`, free:`${h.name}自己決定接什麼` }; return crw10('問號', `${esc(h.name)}可以自己接案嗎`, '', `<div class="skw">${Object.keys(PN10).map(k => `<button class="${pol === k ? 'on' : ''}" data-auto="${k}">${IC(PIC10[k], 2)}<span><b>${PN10[k]}</b><small>${esc(PD[k])}</small></span></button>`).join('')}</div>`); }
function m10Pin(h){ const p = pinNx(); return crw10('危險', '下次打怪', '', p ? `<div class="skw"><button class="on" data-pnx="1">${IC('危險', 2)}<span><b>${CELL_N[p.z][p.c]}</b><small>下次出門打怪就去，去過一次就收掉。排程是休息的話，會等到你改回打怪</small></span></button><button data-pnx="0">${IC('放手', 2)}<span><b>取消</b><small>照「沒排程時」的地方去</small></span></button></div>` : m10Em('沒有指定，照「沒排程時」的地方去')) + m10L([m10R(ZIC(S.plan || 0), '沒排程時', S.plan ? ZONES[S.plan - 1].n : '休息', '', 0, 'data-pzp="1"')]); }

// ================= 事務所・設施 =================　§K4-3
// 一間一張小圖卡：上面是那間現在的樣子（會動），下面一句用處，最底下一條寫價錢（綠＝錢夠）、施工中（黃）、還不能蓋（變暗加鎖）
const FC10 = { intel:['情報站', ['每個月一封情報信', '村民會來報消息', '對手搞鬼提早知道', '故事的下一章等得短', '他說謊你看得出來', '感謝信掛滿牆']], dorm:['徒弟的房間', ['徒弟可以住進來', '接班時多一個特點', '徒弟學得更快']], lounge:['交誼廳', ['喝一杯便宜又紓壓', '朋友會來喝酒打牌', '晚上可以煮宵夜', '一次約兩個朋友', '每年辦一次派對', '牆上掛著歷代合照']], guest:['招待所', ['客戶來住，交情更好', '熟客帶大案子上門', '貴族王室也來住', '外國客人也來住', '神秘客人會上門', '老家的人來住幾天']], gym:['後院訓練場', ['他會自己來練功', '練得更有效', '有人來跟他對打', '練完不那麼累', '每年一次院內比武', '前代回來陪他練']] };
const fcUse = (k, l) => { const L = FC10[k][1]; return L[clamp((l || 1) - 1, 0, L.length - 1)]; };
function fcSt(k){ const l = facLv(k), mx = officeMax(k), top = facTop(k), bd = S.build && S.build.k === k, lk = facLock(k), c = officeCost(k, l);
  if (bd) return ['build', 'w', `<span>${l ? '升級中' : '施工中'}</span><span class="pz">再 ${Math.max(1, S.build.until - dk())} 週</span>`];
  if (lk && !l) return ['lock', '', `<span>事務所 ${(lk.match(/\d+/) || [''])[0]} 級開放</span>`];
  if (l >= top) return ['', '', '<span>已經最高</span>']; if (l >= mx) { const w = k === 'dorm' ? `事務所 ${[4, 7, 11][l] || 11} 級能再升` : String(facWait()); return ['', '', `<span>${esc(w)}</span>`]; }
  if (S.build) return [l ? '' : 'can', '', `<span>等${FC10[S.build.k] ? FC10[S.build.k][0] : ''}蓋好</span>`];
  return [l ? '' : 'can', S.gold >= c ? 'g' : '', `<span>${l ? '升級' : '蓋'}</span><span class="pz">${IC('金幣', 1)}${fmt(c)}</span>`]; }
function m10Fac(){ const K = ['intel', 'dorm', 'lounge', 'guest', 'gym'], A = K.map(k => [k, fcSt(k)]), L = A.filter(x => x[1][0] !== 'lock').concat(A.filter(x => x[1][0] === 'lock'));
  const card = ([k, [m, c, w]]) => { const l = facLv(k); return `<button class="fcc${m === 'lock' ? ' off' : ''}" data-of="fac_${k}"><canvas data-rm="${k}|${m}" width="600" height="180"></canvas><span class="fct1"><b>${FC10[k][0]}</b><em>${m === 'lock' ? '' : l ? l + ' 級' : m === 'build' ? '' : '還沒蓋'}</em></span><span class="fct2">${fcUse(k, l)}</span><span class="fct3 ${c}">${w}</span></button>`; };
  const cl = clinicLv(), sm = smithLv(), vt = vbRowOn() ? vbRowTxt() : '', vs = /可以付下一期/.test(vt) ? ['等你付', 1] : /等揭幕/.test(vt) ? ['等揭幕', 1] : /正在做/.test(vt) ? ['施工中'] : /都蓋好/.test(vt) ? ['蓋好了'] : [(x => x ? `${vbOf(x).n || 0}／3 期` : '蓋好了')(vbNow()), 0];
  const lvT = (l, mx) => l ? l >= mx ? '最高' : l + ' 級' : '還沒捐';
  const vil = `<div class="fcc fcv"><b>幫村子</b>${[['急救箱', '診所', lvT(cl, CLINIC.max), 'clinic'], ['鐵匠', '鐵匠鋪', lvT(sm, SMITHY.max), 'smithy'], vt && ['村子', '村子建設', vs[0], 'vb', vs[1]]].filter(Boolean).map(([ic, n, v, of, hot]) => `<button class="fvr${hot ? ' hot' : ''}" data-of="${of}">${IC(ic, 1)}<span>${n}</span><em>${v}</em></button>`).join('')}</div>`;
  return `<div class="fcg">${L.map(card).join('')}${vil}</div>`; }
// 畫一間：照那間現在的等級和誰在裡面（office5.js 那套），鏡頭往下移一點，人和家具才在畫面中間
function m10Room(cv, W){ const [k, mode] = cv.dataset.rm.split('|'), L = facLv(k), dy = k === 'lounge' || k === 'intel' ? -20 : -22, O5 = '#3f2631', h = H();
  OFX = cv.getContext('2d'); OFX.setTransform(6, 0, 0, 6, 0, 0); OFX.imageSmoothingEnabled = false; OFX.save(); OFX.translate(0, dy);
  if (k === 'gym') { oR(0, 0, 100, 54, '#bfe3f2'); oR(62, 24, 22, 4, '#fff'); oR(66, 22, 12, 2, '#fff'); oR(0, 45, 100, 9, '#6cbf5a'); oR(0, 44, 100, 2, O5); oR(0, 46, 100, 1, '#8ed67a'); oR(0, 33, 100, 7, O5); oR(0, 35, 100, 3, '#d8b080'); for (let i = 3; i < 100; i += 14) { oR(i, 27, 9, 19, O5); oR(i + 2, 29, 5, 17, '#d8b080'); oR(i + 2, 29, 2, 17, '#f0cf9c'); } if (L && mode !== 'build') { oRM('dummy', 58, 52); if (W.hero === 'yard') oSp(h, 44, 50, { left:false, atkT:OF5_NOW % 1400 + 1800 }); } }
  else { oRM({ intel:'my_office', dorm:'bg_rent', lounge:'bg_tavern', guest:'bg_private' }[k], 0, 54); if (!mode) ({ intel:of5Intel, dorm:of5Dorm, lounge:of5Lounge, guest:of5Guest })[k](L, W); }
  if (mode === 'build') of5Build(100, 54); OFX.restore();
  if (mode === 'lock' || mode === 'can') oR(0, 0, 100, 36, mode === 'lock' ? 'rgba(40,24,32,.68)' : 'rgba(40,24,32,.35)');
  if (mode === 'lock') { oR(44, 8, 12, 12, O5); oR(46, 10, 8, 8, '#8f5f3c'); oR(40, 16, 20, 15, O5); oR(42, 18, 16, 11, '#f8c844'); oR(49, 21, 2, 5, O5); oR(46, 10, 8, 6, '#5a3c46'); oR(44, 8, 12, 2, '#e8dcc8'); oR(44, 8, 2, 8, '#e8dcc8'); oR(54, 8, 2, 8, '#e8dcc8'); } }
// ================= 事務所・人手 =================
function m10Crew(h){ const Z = Object.keys(S.safe || {}), N = Z.reduce((a, z) => a + S.safe[z].w, 0), nx = [...Array(Math.min(6, topZ()) + 1).keys()].filter(z => !(S.safe || {})[z] && (!z || zgOn('safe'))), P = S.pupil;
  const cz = z => { const s = S.safe[z], m = safeMax(z); return `<button class="crc ${s.w < m ? 'f' : ''}" data-of="safe_${z}"><span><b>${esc(CELL_N[z][0])}</b><em>${s.w < m ? `${s.w}／${m} 位` : `${s.w} 位・滿`}</em></span><small>每週 ${s.w} 草藥・兩週 ${s.w} 礦</small></button>`; };
  const add = nx.length ? `<button class="crc n" data-of="safenew"><span><b>＋ 開設</b></span><small>${esc(CELL_N[nx[0]][0])}・${fmt(SAFE_COST[nx[0]])} 金</small></button>` : '';
  const pup = P ? `<span class="crp">${[['名字', P.name], ['來歷', pupilSrc[P.src] || ''], ['跟著學', (y => y ? `${y} 年` : '不到一年')(Math.max(0, Math.floor((S.day - P.since) / 12)))], ['現在', pupilDoing(h)], ['房間', pupilRoom() ? `${pupilRoom()} 級` : '還沒蓋，在「設施」蓋'], ['接班', pupilAge() < DEBUT_AGE ? '還小，還不能接班。現在換人的話，他會先回家' : `${pupilLv()} 級起跳${pupilPerkTxt(h)}`]].filter(x => x[1]).map(([a, b]) => `${SM10(a)}<em>${esc(b)}</em>`).join('')}</span>` : `<span class="crt">還沒有徒弟<br>${esc(h.name)}跟你合作久了，可能會開口想收一個</span>`;
  return crw10('採集籃', '採集工', Z.length ? `${N} 位・每月 ${fmt(asWage())} 金` : '還沒有', `${Z.length ? '' : '<span class="crt" style="padding:0 0 8px">請一位，每週幫你去採素材</span>'}<div class="crg">${Z.map(cz).join('')}${add}</div>`) + crw10('兩個人', '徒弟', P ? stageTxt(pupilAge()) : '', pup); }
// ================= 事務所・收支 =================
function m10Money(h){ const c = finC(), [I, O] = io10(c), net = Math.round(I - O), P = payS(), due = payAll(), need = payNeed(), can = payCan(), bad = need > 0 && can < need, up = upkeep(), wg = asWage(), owe = Math.round(P.owe || 0), held = Math.round(P.held || 0), heal = Math.round(S.healOwe || 0);
  const Ls = [bad && m10Ln('錢不夠發薪', `還差 ${fmt(need - can)} 金`, 'r'), m10Ln('月底還要付', [`維護 ${fmt(up)}`, wg && `採集工 ${fmt(wg)}`].filter(Boolean).join('・')), h.payback > 0 && m10Ln(`先扣${esc(h.name)}借的錢`, `還欠 ${fmt(h.payback)}`), held > 0 && m10Ln('躺床時記著的薪水', `${fmt(held)}・好了再發`)].filter(Boolean).join('');
  const debt = owe > 0 || heal > 0 ? crw10('危險', '還欠著', owe > 0 ? '欠薪補完才能蓋東西' : '', (owe > 0 ? `<div class="dbr"><span><b>${esc(h.name)}的薪酬</b><small>月底先補這筆</small></span><em>${fmt(owe)}</em></div>` : '') + (heal > 0 ? `<div class="dbr"><span><b>神官</b><small>這個月還 ${fmt(healPart(heal))}・每月一成</small></span><em>${fmt(heal)}</em><button class="pb au" data-of="healall" ${S.gold >= heal ? '' : 'disabled'}>還清</button></div>` : ''), 'dbt') : '';
  const rx = S.cut <= 15 ? '佛心來的' : S.cut <= 25 ? '很公道' : S.cut <= 35 ? '還算合理' : S.cut <= 40 ? '有點多……' : '這是剝削', ks = Object.keys(c).filter(k => Math.round(c[k])).sort((a, b) => Math.abs(c[b]) - Math.abs(c[a]));
  return m10T3([['金幣', '現在有', m10Amt(S.gold)], [net < 0 ? '下降' : '上升', '這個月', `${net >= 0 ? '+' : ''}${m10Amt(net)}`, net < 0 && S.gold < 0 ? 'r' : ''], ['金幣疊', '月底發薪', m10Amt(due), bad ? 'r' : '']], Ls) + debt
    + `<div class="pb ns ofc rbig mnCut"><span class="rbh">${IC('金幣', 2)}<b>抽成</b><em>${esc(h.name)}：「${rx}」</em></span><span class="cutT" id="cutT">事務所留 ${cutOf('board')}%・勇者薪酬 ${100 - cutOf('board')}%${S.cutNext != null && S.cutNext !== S.cut ? `<small class="mu">（下個月起留 ${cutOf('board', S.cutNext)}%）</small>` : ''}</span><span class="fct">${SM10('少抽')}<input type="range" min="10" max="50" step="5" value="${S.cutNext ?? S.cut}" id="cutR" aria-label="抽成：往左少抽、往右多抽">${SM10('多抽')}</span><span class="cutD" id="cutD">${cutTxt(S.cutNext ?? S.cut)}</span></div>`
    + `<div class="two2">${[['說明書', '這個月的帳', ks.length ? `${FIN_N[ks[0]] || '其他'} ${c[ks[0]] > 0 ? '+' : ''}${m10Amt(c[ks[0]])}` : '還沒有進出', `data-of="mrep_${S.day % 12}_${yOf(S.day)}"`], ['排程', '上個月的帳', S.mcData ? ymS(S.mcData.m) : '還沒有', S.mcData ? 'data-mcag="1"' : 'disabled']].map(([i, n, t, at]) => `<button class="crw t2" ${at}>${IC(i, 2)}<span><b>${n}</b><small>${t}</small></span><i><i class="arr"></i></i></button>`).join('')}</div>`; }
// ================= 事務所・名聲（同業、對手都併進來） =================
const REPW = ['良心事務所', '風評不錯', '有些負評', '血汗事務所', '沒人想來'];
function m10Fame(h){ const r = rankOf(), nx = RANKS[r + 1], f = Math.floor(S.fame), rp = clamp(S.rep, 0, 100), sg = rp >= 75 ? 0 : rp >= 55 ? 1 : rp >= 35 ? 2 : rp >= 15 ? 3 : 4, lack = nx && f >= nx[0] ? (rkNeed(r + 1).find(x => !x[0]) || [0, '下個月升級'])[1] : '';
  const all = [...S.rivals.filter(x => !x.abroad).map(x => ({ n:x.n, fame:x.fame })), { n:'你', fame:S.fame, me:1 }].sort((a, b) => b.fame - a.fame), my = all.findIndex(x => x.me);
  const lv = `<button class="pb ns ofc rbig" data-of="ladder"><span class="rbh">${IC('名聲', 2)}<b>${esc(RANKS[r][1])}</b><em>第 ${r + 1} 級 ›</em></span><span class="fvb"><i style="width:${nx ? clamp((f - RANKS[r][0]) / (nx[0] - RANKS[r][0]) * 100, 3, 100) : 100}%"></i></span><span class="fln">${nx ? lack ? `名聲夠了・<b class="cr">${lack === '下個月升級' ? lack : `還差${lack === '做完事務所任務' ? ` ${AG_GATE[r + 1] - (S.agDone || 0)} 件事務所任務` : `：${lack}`}`}</b>` : `名聲 ${fmt(f)}／${fmt(nx[0])}・下一級「${esc(nx[1])}」` : `名聲 ${fmt(f)}・已經是最高等級`}</span></button>`;
  const last = (S.repLog || []).slice(-1).map(x => `最近：${x.why} ${x.v > 0 ? '+' : ''}${x.v}`)[0];
  const rep = `<div class="pb ns ofc rbig"><span class="rbh">${IC('口碑', 2)}<b>口碑</b><em>${REPW[sg]}${m10Q('口碑', `看你怎麼對待勇者。口碑越差，下一代願意簽約的人越少。${last ? `${last}。` : ''}`)}</em></span><span class="fv5">${['良心', '不錯', '有負評', '血汗', '沒人來'].map((t, i) => `<span class="${i === sg ? `on${i > 2 ? ' bad' : ''}` : ''}"><i></i>${SM10(t)}</span>`).join('')}</span></div>`;
  const rk = `<div class="pb ns ofc rbig"><span class="rbh">${IC('金牌', 2)}<b>同業排名</b><em>${my ? `差第 ${my} 名 ${fmt(Math.round(all[my - 1].fame - S.fame))}` : '你排第 1'}</em></span><span class="frk">${all.slice(0, 3).map((x, i) => `<span class="${x.me ? 'me' : ''}">${SM10(`第 ${i + 1}`)}<b>${esc(x.n.replace(/(勇者)?事務所$/, '').slice(0, 5))}</b>${SM10(`名聲 ${fmt(Math.round(x.fame))}`)}</span>`).join('')}</span></div>`;
  const rv = typeof featOn === 'function' && featOn('rv') ? rvNow() : null;
  return lv + rep + rk + (rv ? m10L([m10R('對手', '對手動向', rv.t, rv.g, rv.c, 'data-m10="go_rv"')]) : ''); }
const rvKs = () => BIZ_K.filter(k => BIZ[k].rv && !bzLock(k)), rvBk = () => (S.bizBack || []).map((e, i) => [e, i]).filter(([e]) => e.rv);
function rvNow(){ const B = rvBk(), lost = rvKs().filter(k => bzS(k).lost), rk = rvKs().filter(k => { const b = bzS(k); return !b.lost && b.v && S.day - (b.last || 0) >= 6; }); return B.length ? { t:`${esc(B[0][0].rv)}正在搶你的案子`, g:`${B.length} 件`, c:4 } : lost.length ? { t:`${lost.length} 個地方的交情被拉走了`, g:'要去', c:3 } : rk.length ? { t:`${esc(BIZ[rk[0]].n)}很久沒去了`, g:'要去', c:3 } : { t:'最近沒有動靜', g:'', c:0 }; }
function m10Rv(){ const B = rvBk(), lg = (S.rvLog || []).slice().reverse(), pl = k => { const Z = BIZ[k], b = bzS(k), gap = S.day - (b.last || 0), risk = b.v && gap >= 6; return `<div class="crc ${b.lost ? 'bad' : risk ? 'wn' : ''}"><span><b>${esc(Z.n)}</b><em>交情 ${Math.round(b.a)}</em></span><small>${esc(Z.rv)}・${b.lost ? '交情被拉走了' : !b.v ? '還沒去過' : risk ? `${gap} 個月沒去` : gap <= 0 ? '這個月去過' : `${gap} 個月前去過`}</small></div>`; };
  return (B.length ? crw10('危險', '正在搶的案子', `${B.length} 件`, `<div class="stk">${B.map(([e, i]) => `<button class="crc" data-bz="case_${i}"><span><b>${esc(e.c.n.replace(/^[^：]*：/, ''))}</b><em>處理 ›</em></span><small>${esc(e.rv)}也想接・${esc(BIZ[e.k].n)}</small></button>`).join('')}</div>`) : '')
    + crw10('對手', '每個地方的對手', m10Q('對手', `交情 70 以上，對手來搶你多半搶得贏；太久沒去，對手會趁機拉走交情。${(S.office.intel || 0) >= 3 ? '' : '情報站 3 級以後，對手去拉關係你會先聽到。'}`), `<div class="crg">${rvKs().map(pl).join('')}</div>`)
    + m10L([lg.length && m10R('說明書', '以前的動向', `${ymS(lg[0].d)}・${esc(lg[0].t)}`, `${lg.length} 則`, 1, 'data-rvlog="1"')]); }

// ================= 狀態、個性點進去的 =================
function m10Hurt(h){ const sc = (h.perks || []).filter(p => PERKS[p] && PERKS[p].bad), hl = Math.round(h.health ?? 100), L = [];
  if (h.bedDays > 0) { const pl = bedPlace(h) === 'home' ? '在家裡躺著' : '在村子的診所裡躺著'; L.push(kv10('生病', `${bedN(h)}中`, pl, `還要 ${h.bedDays} 週`, 'r')); }
  if (hl < 50) L.push(kv10('生病', '身體弱', hl < 40 ? '他自己也不想出門，要先休息' : '攻擊少 15%、比較容易受傷，休息會慢慢好', '', '')); sc.forEach(p => L.push(kv10('打叉', PERKS[p].n, esc(PERKS[p].d)))); if (!L.length) L.push(kv10('打勾', '身體沒事', '沒有傷，也沒有後遺症'));
  return kcd10('急救箱', '他的身體', `健康 ${hl}`, L, [sheetOk('hero', 'care') && ['去照顧', 'data-b="jp_hero_care"', 'g'], sheetOk('gear', 'pot') && ['倉庫的藥水', 'data-b="jp_gear_pot"']]); }
function m10Buff(h){ const L = bfList(h).map(x => kv10('', esc(x.nm), `${esc(x.d)}・${esc(x.v)}`, esc(x.left.l), x.left.low ? 'r' : '', 0, bfSrc(x)));
  if (typeof lgSoon === 'function') [['w', '散步的好心情', `走路快 ${Math.round(LG_NUM.wk * 100)}%，騎馬、坐車不算`, '心情'], ['p', '女神的祝福', `打怪掉寶箱的機會是平常的 ${1 + LG_NUM.pr} 倍`, '寶物']].forEach(([k, n, d, ic]) => { if (lgSoon(h, k)) L.push(kv10(ic, n, d, lgOn(h, k) ? '到這週結束' : '下週開始', lgOn(h, k) ? 'y' : '')); });
  return kcd10('上升', '現在有的加成', '最快到期的在上面', L.length ? L : [m10Em('現在沒有加成')]); }
function m10Heart1(h){ const w = h.wish; return kcd10('心願', '現在的心願', '', [w ? kv10('', esc(w.n), esc(wishHow(h, w)), typeof w.t === 'number' ? `${Math.min(w.p || 0, w.t)}／${w.t}` : '', 'b') : m10Em('還沒有說出口的心願')]) + kcd10('個性', '他跟你', '', [kv10('信任', '他怎麼看你', esc(trustTxt(h).replace(h.name, ''))), kv10('名聲', '人生目標', h.revealed ? `其實是：${GOALS[h.goal].n}。${GOALS[h.goal].d}` : `他說：${GOALS[h.said || h.goal].n}`)]); }
function m10Hex(h){ const km = S.day - h.born, ok = hexOk(h), t = [h.trait, h.trait2];
  return `<div class="hx10">${hexRadar(h, ok, km)}</div>` + kcd10('個性', `${TRAITS[t[0]].n}（主）・${TRAITS[t[1]].n}（副）`, m10Q(TRAITS[t[0]].n, `${TRAITS[t[0]].d || ''}${t[1] !== t[0] && TRAITS[t[1]].d ? `　${TRAITS[t[1]].n}：${TRAITS[t[1]].d}` : ''}`), Object.keys(HEX).map(k => ok(k) ? kv10('打勾', hexWord(k, h.hex[k]), h.hex[k] >= 60 ? HEX_TXT[k].hiE : h.hex[k] <= 40 ? HEX_TXT[k].loE : '兩種情況都可能') : kv10('鎖', HEX[k].n, '', `再相處 ${Math.max(1, HEX_REVEAL[k] - km)} 個月`, '', 1))); }
function m10Perk(h){ const pk = pk10(h), bp = bp10(h); return (pk.length ? kcd10('名聲', '天生的', '一直都有', pk.map(p => kv10('', PERKS[p].n, esc(PERKS[p].d)))) : '') + (bp.length ? kcd10('代表作', '大事得到的', '', bp.map(k => { const e = bpE(h, k); return kv10('', BP[k].n, `${esc(BP[k].d)}・${esc(BP[k].s)}`, BP[k].mo ? `還剩 ${Math.max(1, e.u - S.day + (e.m ? 1 : 0))} 個月` : BP[k].cnt ? `還剩 ${e.n} 次` : '', 'y'); })) : ''); }
function m10Des(h){ return kcd10('心情', '最在乎的事', '', (h.des || []).map((k, i) => desKn(h, i) ? kv10('打勾', DESIRES[k].n, esc(famTxt(`${DESIRES[k].d}。${DES_FX[k] || ''}`, famOf(h)))) : kv10('鎖', `第 ${i + 1} 件`, i === 0 ? '許心願時會知道' : '一起出去時，他自己說了才知道', '', '', 1))); }
function m10Heart(h){ const F = h.heartF || {}, p = pron(h), q = n => h.trust >= HL_TR[n] ? `傳訊息、約${p}出去時，${p}可能會說` : `信任 ${HL_TR[n]} 以後，傳訊息、約${p}出去時可能會說`;
  const L = [['最近的事', F.recent && esc(F.recent.t), `傳訊息時，${p}可能會說`], ['最近在煩', F.worry && esc(F.worry.t), q(2)], ['在乎的事', F.care && esc(F.care.t.replace(/^在乎的事：/, '')), q(3)], ['真正想過的', F.goal && esc(F.goal.t.replace(/^真正想過的人生：/, '')), q(4)], ['往事', (F.pastL || []).length && F.pastL.map(esc).join('<br>'), q(5)]];
  return kcd10('說話', '他跟你說過的事', `${hlKnown(h)}／5`, L.map(([n, t, w]) => t ? kv10('說話', n, t) : kv10('鎖', n, w, '', '', 1))); }

// ================= 每一層叫什麼、畫什麼 =================
const nm10 = (a, t) => { const w = wAt(a); return w ? w.name + t : ''; };
const M10D = {
  hurt:{ n:'傷病', v:m10Hurt }, buff:{ n:'加成', v:m10Buff }, heart1:{ n:h => `${h.name}心裡`, v:m10Heart1 }, hex:{ n:'六種個性', v:m10Hex }, perk:{ n:'特點', v:m10Perk }, des:{ n:'最在乎的事', v:m10Des }, heart:{ n:'心裡話', v:m10Heart },
  way:{ n:'用招交代', v:m10Way }, road:{ n:'轉職的路', v:m10Road },
  log:{ n:'年表', v:m10Log }, regret:{ n:'遺憾', v:m10Regret }, own:{ n:'自己買', v:m10Own }, gens:{ n:'前幾位勇者', v:m10Gens }, one:{ n:(h, a) => nm10(a, '的一生'), v:m10One }, big:{ n:(h, a) => nm10(a, '的大事'), v:m10Big }, aft:{ n:'離開以後', v:m10Aft }, gph:{ n:'你們的照片', v:m10Gph }, gfm:{ n:'家人和遺憾', v:m10Gfm },
  alb:{ n:'相簿', v:h => albumView(h) }, mem:{ n:'他記得的事', v:m10Mem }, prom:{ n:'以前的約定', v:m10Prom }, book:{ n:'帳本', v:m10Book }, done:{ n:'做完的委託', v:m10Done }, ach:{ n:'成就和圖鑑', v:h => achView(h) },
  job:{ n:'正在做', v:m10Job }, todo:{ n:'要做到的事', v:m10Todo }, auto:{ n:'自己接案', v:m10Auto }, pin:{ n:'下次打怪', v:m10Pin }, quit:{ n:'收工時間', v:h => `<div class="sch2"><div class="crw">${quitRow(h)}</div></div>` },
  rv:{ n:'對手動向', v:m10Rv } };
const M10P = { 'hero/state':m10State, 'hero/mind':m10Mind, 'hero/skill':m10Skill, 'hero/life':m10Life, 'hero/us':m10Us, 'hero/score':m10Score, 'quest/sch':m10Sch, 'office/fac9':m10Fac, 'office/asst':m10Crew, 'office/money':m10Money, 'office/fame':m10Fame };
function m10View(h){ if (!h) return ''; const k = sheetT + '/' + (sub[sheetT] || (SUBS[sheetT] && SUBS[sheetT][0][0]) || ''); if (k === 'office/vault') return vaultView(h); const s = m10T(); if (!s && !M10P[k]) return '';
  try { const t = s ? M10D[s.k].v(h, s.a) : M10P[k](h); return s && (s.k === 'alb' || s.k === 'ach' || s.k === 'mem') ? t : `<div class="m10">${t}</div>`; } catch (e) { console.error(e); return `<div class="m10">${m10Em('這一頁暫時打不開，關掉選單再試一次')}</div>`; } }
function m10Act(v){ const p = v.split('_'), h = H(), flip = (k, n) => { M10[k] += +n; PG.m10log = 0; renderSheet(); };
  if (p[0] === 'open') { mbOpen(p[1]); return; }
  if (p[0] === 'go') { ['m10log', 'own', 'bond', 'm10pm', 'm10bk', 'done', 'm10td', 'm10big', 'm10gph'].forEach(k => PG[k] = 0); m10Go(p[1], p[2]); return; }
  if (p[0] === 'yr' || p[0] === 'by') { flip(p[0], p[1]); return; } if (p[0] === 'flt') { M10.flt = p[1]; PG.m10log = 0; renderSheet(); return; }
  if (p[0] === 'sk') { M10.sk = +p[1] - 1; if (h.skN && +p[1] === h.skN) { delete h.skN; save(); } renderSheet(); return; }
  if (p[0] === 'rd') { M10.rd = [p[1], +p[2]]; renderSheet(); return; }
  if (p[0] === 'way') { if (S.featNew && !featOn('skw')) (S.featOpen = S.featOpen || []).push(fid(featRow('skw'))); const i = +p[1]; if ((h.skWay || 0) !== i) { h.skWay = i; if (h.sb) h.sb.pf = null; toast(`交代好了：${SKW_N[i]}`); save(); } m10Back(); return; }
  if (p[0] === 'gpv') { const w = wAt(p[1]), f = w && wallPics(w).slice().sort((x, y) => (x.d || 0) - (y.d || 0))[+p[2]]; if (f) openPop(`<div style="text-align:center">${f.img ? `<img src="${f.img}" alt="" style="width:100%;image-rendering:pixelated;border:3px solid #3f2631;border-radius:6px;box-sizing:border-box">` : ''}<div class="f14 mu" style="margin-top:6px">${ym(f.d || 0)}</div></div>`, f.t || '照片', '生平', 0, 1); } }
function m10Bind(B){ B.querySelectorAll('[data-m10]').forEach(b => b.onclick = e => { e.stopPropagation(); m10Act(b.dataset.m10); }); const c = B.querySelector('[data-jcd]'), t = c ? c.dataset.jcd : ''; if (t !== M10.tk) { M10.tk = t; M10.t0 = Date.now(); } M10.r0 = 0; m10Draw(); }   // 同一招重畫頁面時接著演，不從頭來；房間小圖馬上補畫

// ================= 會動的小畫面：招式演出、設施每一間（頁面開著才畫） =================
function m10Draw(){ const B = $('shB'); if (!B || !sheetT || !$('sheet').classList.contains('on')) return;
  const c = B.querySelector('[data-jcd]'); if (c) { const [n, j, cls, br] = c.dataset.jcd.split('|'), h = H(), k0 = [h.cls, h.br, h.job]; try { h.cls = cls; h.br = br || h.br; JCD.draw(c, n, (Date.now() - (M10.t0 || 0)) % JCD.len(n), +j); } catch (e) { if (!M10.er) { M10.er = 1; console.error(e); } } finally { [h.cls, h.br, h.job] = k0; } }
  const R = B.querySelectorAll('[data-rm]'); if (R.length) { const n = Date.now(); if (n - (M10.r0 || 0) < 120) return; M10.r0 = n; OF5_NOW = performance.now(); const W = of5Who(); R.forEach(cv => { try { m10Room(cv, W); } catch (e) { if (!M10.er) { M10.er = 1; console.error(e); } } }); } }
setInterval(() => { try { if (typeof S !== 'undefined' && S && sheetT && !document.hidden) m10Draw(); } catch (e) {} }, 50);

// ================= 「新」和第一次打開說的那一句 =================　§K0-1-4
// S.m10nw＝介紹卡看過、還沒點進去的按鈕；S.m10op＝上次看到開了哪幾顆；S.m10h＝哪一句講過了；S.m10o＝更新前的舊存檔，要講一次搬家了
const M10H = { skill:['招式', '他會的招式都在這裡。', '招式'], rec:['紀錄', '他做過的事、你們的回憶，都會自己記在這裡。', '生平'] };
const m10Nw = k => !!(S && (S.m10nw || []).includes(k)), m10Any = () => !!(S && (S.m10nw || []).length);
const m10Hs = k => { (S.m10h = S.m10h || {})[k] = 1; };
function m10Seen(){ if (!S) return; const k = mbK; M10.hint = ''; if (k && m10Nw(k)) { S.m10nw = S.m10nw.filter(x => x !== k); save(); }
  if (S.m10o && (sheetT === 'menu' || k === 'rec')) { M10.hint = 'old'; return; } if (!M10H[k] || (S.m10h || {})[k]) return;
  if (k === 'skill' && fnwAt('skill')) { m10Hs(k); return; }   // 這次要介紹用招：一次只講一件
  if (!m10Led()) M10.hint = k; }
// 教學正在帶他按：這次不講，下次自己打開再講
const m10Led = () => !!(tutCur && !(tutCur.n >= 4 && tutCur.n <= 5) || S.tut && S.tut.on && (S.tut.fk || S.tut.line) || document.querySelector('#tutRing.on, .tutRing.on'));
function m10Tell(){ const k = M10.hint; if (!k || !S || !sheetT || offline || OFFP) return; if (k === 'old' ? sheetT !== 'menu' && mbK !== 'rec' : mbK !== k) { M10.hint = ''; return; }
  if (S.q || typeof DR !== 'undefined' && DR || popBusy() || document.querySelector('#mission.on, #end.on, #dying.on, #evp.on, #thea') || m10Led()) return; M10.hint = '';
  const [t, x, ic] = k === 'old' ? ['選單整理過了', '生平、回憶、約定本搬到「紀錄」了。', '生平'] : M10H[k]; if (k === 'old') { delete S.m10o; m10Hs('rec'); } else m10Hs(k); save();
  openPop(`<div style="text-align:center;padding:6px 4px">${IC(ic, 4)}<div class="f16" style="margin-top:10px;line-height:1.6">${x}</div></div>`, t, ic); const ok = $('popOk'); if (ok) ok.textContent = '知道了'; }
// 哪幾顆按鈕剛開：介紹卡關掉以後掛「新」；直接開的（featq.js）本來就有自己的「新」，招式、紀錄一開始就有，不掛
function m10Watch(){ if (!S || offline || !H() || S.needPick) return; const on = MB_ORD.filter(k => MB[k] && featOn(k)); if (!S.m10op) { S.m10op = on; return; } const ad = on.filter(k => !S.m10op.includes(k)); if (!ad.length) return; S.m10op = on;
  const L = ad.filter(k => !['skill', 'rec', 'mini', 'set', 'q'].includes(k) && !fnwAt(k) && mbK !== k); if (L.length && L.length <= 5) { S.m10nw = [...new Set((S.m10nw || []).concat(L))]; menuBadge(); save(); } }   // 一次全開（關教學、不用教）就不掛，不然每一顆都是「新」
setInterval(() => { try { if (typeof S === 'undefined' || !S) return; m10Watch(); m10Tell(); } catch (e) { if (!M10.e2) { M10.e2 = 1; console.error(e); } } }, 700);
