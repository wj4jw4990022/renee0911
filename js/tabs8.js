// 勇者經紀人 · tabs8.js：v20.25 選單補的「新」分支（草圖 ~/Desktop/勇者草圖_選單）
// 委託 › 進行中／已完成、排程 › 方針、交際 › 搶客人／地下門路、案件簿 › 結案紀錄、商店 › 賣東西
// 做完的委託紀錄（S.qDone，map.js 的 resolveMission 收工時記）
function qDoneAdd(h, o, ok, g, f){ S.qDone = S.qDone || []; S.qDone.push({ d:S.day, n:(o.n || '').replace(/^[^：]*：/, ''), ok:ok ? 1 : 0, g:Math.round(g), f:Math.round(f), who:h.name, bz:o.biz ? (o.bizK || 'guild') : null, ug:o.ug ? 1 : 0 }); if (S.qDone.length > 60) S.qDone.shift(); }
function rvLog(t){ S.rvLog = S.rvLog || []; S.rvLog.push({ d:S.day, t }); if (S.rvLog.length > 20) S.rvLog.shift(); }
const t8Row = (ic, main, sub, right) => `<div class="pb ns ofc t8r">${IC(ic, 2)}<div class="t8m"><b class="f16">${main}</b>${sub ? `<small class="f14 mu">${sub}</small>` : ''}</div>${right || ''}</div>`;
const t8Empty = t => `<div class="pb ofc f14 mu t8e">${t}</div>`;
const t8Sec = t => `<div class="sec2 f16 mu">${t}</div>`;
const t8Done = x => t8Row(x.ok ? '打勾' : '打叉', esc(x.n), `${ym(x.d)}・${esc(x.who || '')}${x.ok ? '' : '・沒成功'}`, `<span class="t8v">${x.g ? `<b class="${x.g > 0 ? 'cg' : 'cr'}">${x.g > 0 ? '+' : ''}${gIC(fmt(x.g))}</b>` : ''}${x.f ? `<small class="${x.f > 0 ? 'cg' : 'cr'}">名聲 ${x.f > 0 ? '+' : ''}${fmt(x.f)}</small>` : ''}</span>`);
// ---------- 委託 › 進行中 ----------
function qRunView(h){ let o = '';
  if (h.act === 'mission' && h.mission) o += t8Sec('正在做') + t8Row(h.mission.ag ? '事務所' : '任務', esc(h.mission.n.replace(/^[^：]*：/, '')), `${esc(h.name)}・還要 ${Math.max(1, Math.ceil(h.actDays || 1))} 月`);
  const eta = typeof etaList === 'function' ? etaList() : [];
  if (S.queue.length) o += t8Sec('排好的') + S.queue.map((it, i) => t8Row(it.kind === 'rest' ? '休息' : it.kind === 'ag' ? '事務所' : '任務', esc(it.kind === 'rest' ? '休假' : (it.n || '').replace(/^[^：]*：/, '')), `${eta[i] != null ? (eta[i] - dk() <= 1 ? '下週開始' : `${eta[i] - dk()} 週後開始`) : ''}${it.until ? `・期限 ${Math.max(0, it.until - S.day)} 月` : ''}`)).join('');
  const bb = S.bizBack || [];
  if (false && bb.length) o += t8Sec('交際帶回來、還沒決定') +   /* v21.24：搬到 委託 › 可接的 最上面 */ bb.map((e, i) => `<button class="pb ns ofc t8r" data-bz="case_${i}">${IC('互動', 2)}<div class="t8m"><b class="f16">${esc(e.c.n.replace(/^[^：]*：/, ''))}</b><small class="f14 mu">${esc(BIZ[e.k].n)}${e.rv ? `・${esc(e.rv)}也想搶` : ''}</small></div><span class="f14">決定 ›</span></button>`).join('');
  if (S.agOut) o += t8Sec('你自己') + t8Row('互動', S.agOut.k === 'class' ? '在上課' : '出去跑業務', `還要 ${dayTxt(Math.max(.5, S.agOut.back - bzNow()))}`);
  return o || t8Empty(`現在沒有進行中的委託。去「委託」挑一個，或讓${esc(h.name)}自己接`); }
// ---------- 委託 › 已完成 ----------
function qDoneView(){ const L = (S.qDone || []).slice().reverse(), ok = L.filter(x => x.ok).length, g = L.reduce((a, x) => a + (x.g > 0 ? x.g : 0), 0);
  if (!L.length) return t8Empty('還沒有做完的委託。從這一版開始記');
  return `<div class="pb ofc t8s"><span><small>做完</small><b class="f22">${L.length}</b></span><span><small>成功</small><b class="f22 cg">${ok}</b></span><span><small>賺進</small><b class="f22">${gIC(fmt(g))}</b></span></div>` + (([P, bar]) => P.map(x => t8Done(x.bz ? Object.assign({}, x, { who:((BIZ[x.bz] || {}).n || '') + '・' + (x.who || '') }) : x)).join('') + bar)(pager('done', L, 5)); }   // v21.09：結案紀錄併進來
// ---------- 排程 › 方針 ----------
function polView(h){ const pol = S.autonomy || 'ask', PIC = { mine:'鎖', ask:'問號', free:'放手' }, PN = { mine:'由我安排', ask:'先問我', free:'放手' }, PD = { mine:`${h.name}不會自己接案，全部由你排`, ask:`${h.name}想接的會先來問你，你點頭才去`, free:`${h.name}自己決定接什麼` };
  const tz = topZ(), zIc = i => i === 0 ? '休息' : ['草原', '森林', '荒地'][i - 1] || '危險';
  return t8Sec(`${esc(h.name)}可以自己接任務嗎？`) + `<div class="t8p">${Object.keys(PN).map(k => `<button class="pb ns ofc t8pc${pol === k ? ' on' : ''}" data-auto="${k}">${IC(PIC[k], 3)}<b class="f16">${PN[k]}</b><small class="f14">${esc(PD[k])}</small></button>`).join('')}</div>`
    + t8Sec(`沒排程時，每天去哪`) + `<div class="qzs t8z">${[-1, ...ZONES.slice(0, tz + 1).map((_, i) => i)].map(z => { const i = z + 1, d = z >= 0 ? danger(ratio(h, zD(z))) : null;
      return `<button class="pb qz${(S.plan || 0) === i ? ' g' : ''}" data-p="${i}">${IC(zIc(i), 2)}<b>${z >= 0 ? ZONES[z].n : '休息'}</b><span>${d ? Array.from({ length:d.i + 1 }, () => IC('危險', 1)).join('') : IC('體力', 1)}</span></button>`; }).join('')}</div>`; }
// ---------- 交際 › 搶客人 ----------
function rvView(sm){ const ks = BIZ_K.filter(k => BIZ[k].rv && !bzLock(k)), bb = (S.bizBack || []).map((e, i) => [e, i]).filter(([e]) => e.rv);
  let o = '';
  if (bb.length) o += t8Sec('對手正在搶的案子') + bb.map(([e, i]) => `<button class="pb ns ofc t8r t8w" data-bz="case_${i}">${IC('對手', 2)}<div class="t8m"><b class="f16">${esc(e.c.n.replace(/^[^：]*：/, ''))}</b><small class="f14 mu">${esc(e.rv)}也想接・${esc(BIZ[e.k].n)}</small></div><span class="f14">處理 ›</span></button>`).join('');
  if (sm) { o += t8Sec('每個地方的對手') + `<div class="rvg">${ks.map(k => { const B = BIZ[k], b = bzS(k), gap = S.day - (b.last || 0), risk = b.v && gap >= 6;
      return `<div class="pb ns ofc rvc${b.lost ? ' bad' : risk ? ' warn' : ''}"><div class="ofr"><b class="f16">${esc(B.n)}</b><span class="rsp"></span><b class="f14 ${b.a >= 70 ? 'cg' : b.a < 35 ? 'cr' : ''}">交情 ${Math.round(b.a)}</b></div><small class="f14 mu">${esc(B.rv)}・${b.lost ? '交情被拉走了' : !b.v ? '還沒去過' : risk ? gap + ' 月沒去' : (gap <= 0 ? '這個月' : gap + ' 月前') + '去過'}</small></div>`; }).join('')}</div>`;
    const lg = (S.rvLog || []).slice().reverse();
    if (lg.length) o += `<button class="pb ns ofc t8l rvlg" data-rvlog="1"><div><small class="mu">${ym(lg[0].d)}</small><span class="f14">${esc(lg[0].t)}</span></div><b class="f14">${lg.length > 1 ? `全部 ${lg.length} 則 ›` : ''}</b></button>`;
    return o; }
  o += t8Sec('每個地方的對手') + ks.map(k => { const B = BIZ[k], b = bzS(k), gap = S.day - (b.last || 0), risk = b.v && gap >= 6;
    return t8Row(b.lost ? '危險' : '對手', `${esc(B.n)}<small class="mu">　對手：${esc(B.rv)}</small>`, b.lost ? `${esc(b.lost)}最近常去，交情掉了；去跑一趟就知道` : !b.v ? '還沒去跑過' : risk ? `${gap} 個月沒去，${esc(B.rv)}可能會來拉` : `${gap <= 0 ? '這個月' : gap + ' 個月前'}去過`, `<span class="t8v"><small>交情</small><b class="${b.a >= 70 ? 'cg' : b.a < 35 ? 'cr' : ''}">${Math.round(b.a)}</b></span>`); }).join('');
  o += `<div class="f14 mu bzc">交情 70 以上，對手來搶你多半搶得贏；太久沒去，對手會趁機拉走交情${(S.office.intel || 0) >= 4 ? '' : '。情報站 4 級以後，對手去拉關係你會先聽到'}</div>`;
  const lg = (S.rvLog || []).slice().reverse();
  o += t8Sec('對手動向紀錄') + (lg.length ? `<div class="pb ofc t8l">${lg.map(x => `<div><small class="mu">${ym(x.d)}</small><span class="f14">${esc(x.t)}</span></div>`).join('')}</div>` : t8Empty('還沒有'));
  return o; }
// ---------- 交際 › 地下門路 ----------
function ugView(){ const know = S.ugKnow || S.underworld, v = Math.round(S.infamy || 0), b = bzS('under');
  if (!know) return `<div class="pb ofc t8lk">${IC('鎖', 3)}<b class="f16">還不知道門路</b><small class="f14 mu">跟酒館的人混熟一點，或許會有人告訴你晚上該敲哪扇門。<br>手頭很緊的勇者，有時也會自己提起。</small></div>`;
  const ug = (S.qDone || []).filter(x => x.ug || x.bz === 'under').slice().reverse(), ac = (S.accomp || []).slice().reverse();
  return `<div class="pb ofc t8ug"><div class="ofr">${IC('危險', 2)}<b class="f16">惡名 ${v}／100</b><span class="rsp"></span><b class="f14 ${v >= 60 ? 'cr' : v >= 30 ? 'co' : 'mu'}">${v >= 60 ? '惡名昭彰' : v >= 30 ? '小有惡名' : v ? '有些傳聞' : '乾乾淨淨'}</b></div>
      <span class="pbar t8ib"><i style="width:${clamp(v, 0, 100)}%"></i><em style="left:60%"></em><em style="left:70%"></em></span>
      <div class="f14 mu">60：事務所稱號變成地下版本　70：貴族不跟你往來、可能被稽查。惡名會隨時間慢慢降</div></div>`
    + t8Row('問號', '地下勢力', `晚上，酒館後面・交情 ${Math.round(b.a)}`, `<button class="pb" data-bz="goclue_under">去找 ›</button>`)
    + (S.underworld ? `<div class="pb ofc t8w"><div class="f14">你和地下商會有往來，地下委託會一直送來。${S.ugSkip ? `已經連續 ${S.ugSkip} 次沒接，對方越來越不客氣。` : ''}</div><button class="pb au t8q" data-uwq="1" ${S.q ? 'disabled' : ''}>想辦法抽身</button></div>` : '')
    + t8Sec('辦過的地下案子') + (ug.length ? ug.map(t8Done).join('') : t8Empty('還沒有'))
    + (ac.length ? t8Sec('共犯紀錄') + `<div class="pb ofc t8l">${ac.map(x => `<div><small class="mu">${ym(x.d)}</small><span class="f14">${esc(x.t)}</span></div>`).join('')}</div>` : ''); }
// ---------- 案件簿 › 結案紀錄 ----------
function closedView(){ const L = (S.qDone || []).filter(x => x.bz).slice().reverse();
  if (!L.length) return t8Empty('還沒有結案的案子。交際帶回來的案子做完，會記在這裡');
  const by = {}; L.forEach(x => by[x.bz] = (by[x.bz] || 0) + 1);
  return `<div class="pb ofc t8s">${Object.keys(by).map(k => `<span><small>${esc((BIZ[k] || {}).n || k)}</small><b class="f22">${by[k]}</b></span>`).join('')}</div>` + L.map(x => t8Done(Object.assign({}, x, { who:((BIZ[x.bz] || {}).n || '') + '・' + (x.who || '') }))).join(''); }
// ---------- 商店 › 賣東西 ----------
function sellView(){ const M = S.mat || {}, ks = Object.keys(M).filter(k => M[k] > 0).sort((a, b) => matPrice(b) * M[b] - matPrice(a) * M[a]);
  if (!ks.length) return t8Empty('倉庫裡沒有素材可以賣');
  const can = k => Math.max(0, (M[k] || 0) - mSet(k).keep), sp = sellP8, tot = ks.reduce((a, k) => a + can(k) * sp(k), 0);   /* v21.49：顯示的價錢也算商會的金秤 */
  return `<div class="pb ofc t8s"><span><small>全部能賣</small><b class="f22">${gIC(tot, 2)}</b></span><button class="pb au" data-sl8="*" ${tot ? '' : 'disabled'}>全部賣掉</button></div>`
    + (([P, bar]) => P.map(k => { const n = can(k); return `<div class="pb ns ofc t8r">${matImgTag(k, 36)}<div class="t8m"><b class="f16">${matName(k)}</b><small class="f14 mu">有 ${fmt(M[k])}${mSet(k).keep ? `・留 ${mSet(k).keep}` : ''}・一個 ${gIC(sp(k))}</small></div><button class="pb" data-sl8="${k}" ${n ? '' : 'disabled'}>賣 ${n}<small>${gIC(n * sp(k))}</small></button></div>`; }).join('') + bar)(pager('sell', ks, 5))
    + `<div class="f14 mu bzc">「留幾個」在倉庫 › 素材點那一格設定</div>`; }
const sellP8 = k => Math.round(matPrice(k) * scaleK() * (typeof stT === 'function' && stT('mer', 0) ? 1.1 : 1));   // v21.49：列表顯示和真的賣用同一個價錢（金秤、鬥技場商人）
function sell8(k){ const M = S.mat || {}, ks = k === '*' ? Object.keys(M) : [k]; let g = 0, n = 0;
  ks.forEach(x => { const m = Math.max(0, (M[x] || 0) - mSet(x).keep); if (!m) return; M[x] -= m; if (!(M[x] > 0)) delete M[x]; g += sellP8(x) * m; n += m; });
  if (!g) return; S.gold += g; finAdd('mat', g); toast(`賣了 ${n} 個${k !== '*' ? matName(k) : '東西'}，+${fmt(g)} 金`); renderAll(); }
function tabs8(h){ const t = sheetT;
  if (t === 'quest') return SS('run') ? qRunView(h) : SS('done') ? qDoneView() : SS('pol') ? polView(h) : SS('rv') ? rvView() : SS('ug') ? ugView() : SS('closed') ? closedView() : '';
  if (t === 'gear' && SS('sell')) return sellView();
  return ''; }
function tabs8Bind(B){ B.querySelectorAll('[data-sl8]').forEach(b => b.onclick = () => sell8(b.dataset.sl8)); }
