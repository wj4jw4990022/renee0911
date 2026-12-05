// 勇者經紀人 · office9.js：v19.10 第 9 批：事務所 6 頁（K4-3a 設施第二版、K4-3b 助理甲、K4-3c 寶物庫甲、K4-3d 名聲甲、K4-3e 收支甲、K4-3f 歷代甲）、助理與採集工（H9）、寶物庫（H8）、事務所外觀（設-5）
'use strict';
const ofPop = (html, t, ic = '事務所') => { openPop(html, t, ic); const ok = $('popOk'); if (ok) ok.remove(); $('mBox').querySelectorAll('[data-of]').forEach(b => b.onclick = e => { e.stopPropagation(); ofBtn(b.dataset.of); }); };
const sqN = (n, on) => `<span class="osq">${Array.from({ length:n }, (_, i) => `<i class="${i < on ? 'on' : ''}"></i>`).join('')}</span>`;
// ================= 設施（設-1～設-5）：施工中那間不能用 =================
const FAC_ROWS = [['intel', 'dorm'], ['clinic', 'gym'], ['lounge', 'kitchen', 'guest']];
const FAC_IC = { intel:'情報站', dorm:'休息', clinic:'醫務室', gym:'訓練室', lounge:'酒窖', kitchen:'心情', guest:'事務所' };
const FAC_BG = { intel:'#f5e3c0', dorm:'#7a4a34', clinic:'#dfe8ef', gym:'#a8bcd0', lounge:'#b5653f', kitchen:'#c97a45', guest:'#6b4a3a' };
const facLv = k => S.build && S.build.k === k ? S.build.was : S.office[k] || 0;
const buildDays = to => to <= 1 ? 1 : to === 2 ? 2 : 3;
const facLock = k => officeMax(k) ? '' : k === 'dorm' ? '第 4 級開放' : '第 5 級開放';
function facView(){ const room = k => { const l = facLv(k), lk = facLock(k), mx = OFFICE[k].max || 3, bd = S.build && S.build.k === k;
    return `<button class="ofrm${lk ? ' off' : ''}" data-of="fac_${k}" style="background-color:${FAC_BG[k]}"><span class="pb ns ofnp"><b>${OFFICE[k].n}</b>${lk ? `<small>${lk}</small>` : sqN(Math.max(mx, officeMax(k)), l)}</span><span class="ofdc">${lk ? IC('鎖', 2) : IC(FAC_IC[k], 3, !l)}</span>${bd ? '<span class="pb ns ofbd">施工中</span>' : ''}</button>`; };
  const up = Object.values(S.office).reduce((a, b) => a + b, 0) * 5 + (S.build ? S.build.was * 5 : 0);
  return `<div class="ofhs"><div class="ofrf"><span class="pb ns ofsg">${esc(agName())}事務所・第 ${rankOf() + 1} 級</span></div><div class="ofbx">${FAC_ROWS.map(r => `<div class="ofrw c${r.length}">${r.map(room).join('')}</div>`).join('')}</div><div class="ofgd"></div></div>
    <div class="pb ofc f14 mu bzc">每月維護 ${up} 金・點一間看效果、升級</div>`; }
function facPop(k){ const l = facLv(k), O = OFFICE[k], mx = officeMax(k), c = officeCost(k, l), bd = S.build && S.build.k === k, lk = facLock(k);
  const nx = l < mx && l < (O.max || 5), busy = S.build && !bd;
  ofPop(`<div class="bzhd"><span class="pb ns bzic">${IC(FAC_IC[k], 4)}</span><div><b class="f16">${l} 級（最高 ${O.max || mx || 3} 級）</b>${sqN(Math.max(O.max || 3, mx), l)}</div></div>
    <div class="pb ofc mtb"><div><span>現在</span><b>${l ? O.d[l - 1] : '還沒蓋'}</b></div>${nx ? `<div><span>下一級</span><b>${O.d[l]}</b></div><div><span>升級</span><b>${fmt(c)} 金・施工 ${buildDays(l + 1)} 天（這段不能用）</b></div>` : `<div><span>下一級</span><b>${lk || (bd ? '施工中' : l >= (O.max || 5) ? '已經最高' : '事務所再升級才能蓋')}</b></div>`}<div><span>維護</span><b>每月 +5 金</b></div></div>
    ${bd ? `<div class="f14 mu bzc">施工中，還要 ${Math.max(1, S.build.until - S.day)} 天</div>` : ''}<div class="bzbt"><button class="pb au" data-of="build_${k}" ${nx && !bd && !busy && S.gold >= c ? '' : 'disabled'}>${busy ? '另一間在施工' : l ? `升到 ${l + 1} 級` : '蓋'}</button><button class="pb" data-of="no">先不要</button></div>`, O.n, FAC_IC[k]); }
function facBuild(k){ const l = facLv(k), c = officeCost(k, l); if (S.build || S.gold < c || l >= officeMax(k)) return;
  S.gold -= c; finAdd('office', -c); S.build = { k, was:l, to:l + 1, until:S.day + buildDays(l + 1) }; S.office[k] = 0;
  ev('good', '施工', `${OFFICE[k].n}開工了（${buildDays(l + 1)} 天），這段時間不能用`); closeMission(); renderAll(); }
function facTick(){ const b = S.build; if (!b || S.day < b.until) return; S.office[b.k] = b.to; S.build = null; ev('good', '施工', `${OFFICE[b.k].n}${b.to > 1 ? `升到 ${b.to} 級` : '蓋好了'}：${OFFICE[b.k].d[b.to - 1]}`); }
// ================= 助理（H9 助-1～助-4）、採集工 =================
const AS_SP = { fast:['手腳快', '加工快、一趟背 12 個'], haggle:['會殺價', '買便宜一成、賣貴一成'], book:['記帳仔細', '每月開銷省 5%、提前兩個月提醒'], foot:['腳程快', '送補給路上時間減半'], friend:['好人緣', '加工工錢少 5%'] };
const AS_PE = { diligent:'勤快', chatty:'愛聊天', careless:'粗心', thrifty:'精打細算' };
const AS_JOB = [['proc', '搬貨加工'], ['pot', '補藥水'], ['sell', '賣素材'], ['req', '交素材委託'], ['book', '記帳月報'], ['send', '送補給'], ['remind', '提醒行程'], ['intel', '蒐集情報']];
const AS_MODE = { save:['省錢', 2, { h:2, s:0, m:0 }], bal:['平衡', 1, { h:3, s:0, m:0 }], full:['全力支援', .5, { h:5, s:5, m:5 }] };
const AS_NAMES = ['小豆', '阿福', '小葵', '阿土', '小麥', '阿蓮', '大寶', '小鈴', '阿樂', '小松'];
const asList = () => (S.asst = S.asst || []);
const asSlots = () => Math.min(S.office.dorm || 0, rankOf() >= 10 ? 3 : rankOf() >= 6 ? 2 : rankOf() >= 3 ? 1 : 0);
const asLook = a => ({ id:'as' + a.id, seed:'as' + a.id, name:a.name, sex:a.sex, role:'villager', age:24, hex:{ H:60, E:60, X:a.pe === 'chatty' ? 80 : 50, A:60, C:a.pe === 'careless' ? 30 : 70, O:50 } });
const asFace = a => `<img class="pimg" src="${faceURL(asLook(a))}" alt="">`;
const asMode = () => AS_MODE[S.asMode || 'bal'] || AS_MODE.bal;
const asFloor = () => Math.round((upkeep() + asWage()) * asMode()[1]);
const asWage = () => asList().reduce((a, x) => a + x.wage, 0) + Object.values(S.safe || {}).reduce((a, s) => a + s.w * 10, 0);
const asHas = sp => asList().some(a => a.sp === sp);
const asDoes = j => asList().filter(a => asList().length === 1 || a.jobs.includes(j));
function asCand(){ const sp = pick(Object.keys(AS_SP).concat([null])), pe = pick(Object.keys(AS_PE)), used = asList().map(a => a.name);
  const nm = pick(AS_NAMES.filter(n => !used.includes(n))) || pick(AS_NAMES);
  return { id:Math.round(S.day * 100 + ri(0, 99)), name:nm, sex:chance(.5) ? 'm' : 'f', sp, pe, wage:(sp ? ri(30, 50) : 20) - (pe === 'careless' ? 5 : 0) }; }
function asView(){ const L = asList(), sl = asSlots(), m = S.asMode || 'bal', md = asMode();
  const card = a => `<button class="pb ns asc" data-of="as_${a.id}"><span class="asf">${asFace(a)}</span><b>${esc(a.name)}</b><span class="pb ns etag b">${a.sp ? AS_SP[a.sp][0] : AS_PE[a.pe]}</span><small>在做：${esc(a.doing || '待命')}</small></button>`;
  const empty = L.length < sl ? `<button class="pb ns asc e" data-of="hire">${S.hireC ? `<b>來應徵了</b><small>${S.hireC.length} 位，點了看</small>` : S.hireAt ? `<b>貼了徵人</b><small>過幾天會有人來</small>` : `<b>＋</b><b>貼徵人</b><small>（20 金）</small>`}</button>` : '';
  const more = sl < 3 ? `<div class="pb ns asc e off"><b>＋</b><small>${(S.office.dorm || 0) <= L.length ? (rankOf() < 3 ? '事務所第 4 級開放' : '員工宿舍升級才住得下') : '事務所再升級'}</small></div>` : '';
  const safe = Object.keys(S.safe || {}).map(z => { const s = S.safe[z]; return `<button class="pb ns ass" data-of="safe_${z}"><b>${esc(CELL_N[z][0])}</b><small>採集工 ${s.w}/${s.lv} 人</small><small>今天 ${s.w * 6} 草藥・${s.w * 2} 礦</small></button>`; }).join('');
  return `<div class="asg">${L.map(card).join('')}${empty}${L.length + (empty ? 1 : 0) < 3 ? more : ''}</div>
    <div class="pb ofc"><div class="f14 mu bzc">怎麼做（點一行改）</div><div class="smt asm">${Object.keys(AS_MODE).map(k => `<button class="pb${m === k ? ' g' : ''}" data-of="mode_${k}">${AS_MODE[k][0]}</button>`).join('')}</div>
      <div class="asl"><span>安全底線</span><b>${md[1] >= 1 ? `${md[1] === 1 ? '一' : '兩'}個月開銷` : '半個月開銷'}（約 ${fmt(asFloor())} 金）</b></div><div class="asl"><span>藥水</span><b>血量至少 ${md[2].h} 瓶・體力 ${md[2].s}・魔力 ${md[2].m}</b></div><div class="asl"><span>提醒</span><b>武鬥大會、拍賣會、賽馬、生日</b></div></div>
    <div class="pb ofc"><div class="f14 mu bzc">安全點的採集工（每月 10 金一位）</div><div class="asg2">${safe}<button class="pb ns ass e" data-of="safenew"><b>＋ 開設安全點</b><small>路線入口用柵欄圍起來</small></button></div></div>`; }
function asPop(id){ const a = asList().find(x => x.id === +id); if (!a) return; const yrs = Math.floor((S.day - a.d0) / 12) + 1, one = asList().length === 1;
  ofPop(`<div class="bzhd"><span class="pb ns bzic asf">${asFace(a)}</span><div><b class="f16">${a.sp ? AS_SP[a.sp][0] + '・' : ''}${AS_PE[a.pe]}・熟練 ${a.lv} 級</b><small>第 ${yrs} 年・每月 ${a.wage} 金</small></div></div>
    <div class="pb ofc mtb"><div><span>${esc(a.name)}最近</span><b>${a.sat >= 70 ? '做得挺開心的' : a.sat >= 40 ? '還過得去' : '好像有點不滿'}</b></div><div><span>在做</span><b>${esc(a.doing || '待命')}</b></div><div><span>今年</span><b>加工 ${a.st.proc || 0} 次、補藥水 ${a.st.pot || 0} 次、賣素材 ${a.st.sell || 0} 次</b></div><div><span>提醒</span><b>${a.raise ? `滿一年了，想加薪（每月 ${Math.round(a.wage * 1.1)} 金）` : '沒事'}</b></div></div>
    <div class="f14 mu bzc">${one ? '只有一位：全部都做' : '他負責的（淡藍＝有做；點一下切換）'}</div><div class="asj">${AS_JOB.map(([k, n]) => `<button class="pb${one || a.jobs.includes(k) ? ' on' : ''}" data-of="job_${a.id}_${k}" ${one ? 'disabled' : ''}>${n}</button>`).join('')}</div>
    <div class="bzbt">${a.raise ? `<button class="pb au" data-of="raise_${a.id}">加薪一成</button>` : `<button class="pb au" data-of="now_${a.id}">臨時吩咐</button>`}<button class="pb" data-of="fire_${a.id}">解雇（多付一個月）</button></div>`, `助理：${a.name}`, '人際'); }
function nowPop(id){ ofPop(`<div class="bzbt"><button class="pb" data-of="do_${id}_proc">現在去加工</button><button class="pb" data-of="do_${id}_sell">現在去賣</button><button class="pb" data-of="do_${id}_pot">現在補藥水</button><button class="pb" data-of="do_${id}_req">去交委託</button></div>`, '臨時吩咐', '說話'); }
function hirePop(){ if (S.hireC) { ofPop(S.hireC.map((c, i) => `<div class="pb ns bzpo"><span class="asf">${asFace(c)}</span><div><b>${esc(c.name)}・${c.sp ? AS_SP[c.sp][0] : '沒有專長'}・${AS_PE[c.pe]}</b><small>${c.sp ? AS_SP[c.sp][1] + '・' : ''}每月 ${c.wage} 金</small></div><button class="pb au" data-of="hireok_${i}">雇用</button></div>`).join('') + `<div class="f14 mu bzc">都不滿意的話，3 個月後再貼一次會換一批</div>`, '來應徵的人', '人際'); return; }
  if (S.hireAt) { toast('貼了徵人，過幾天會有人來'); return; } if (S.gold < 20) { toast('錢不夠'); return; }
  S.gold -= 20; finAdd('wage', -20); S.hireAt = S.day + 2; ev('good', '徵人', '你在公會和酒館貼了徵人，過兩天會有人來'); renderAll(); }
function hireOk(i){ const c = (S.hireC || [])[i]; if (!c || asList().length >= asSlots()) return; S.hireC = null; S.hireAt = 0;
  asList().push(Object.assign(c, { d0:S.day, lv:1, jobs:AS_JOB.map(x => x[0]), sat:70, st:{}, doing:'待命' })); ev('good', '助理', `${c.name}來上班了（${c.sp ? AS_SP[c.sp][0] : '沒有專長'}、每月 ${c.wage} 金）`); closeMission(); renderAll(); }
// 助理每天做的事（不用你點；記在月報）
function asWork(a, j){ const h = H(), bag = (a.sp === 'fast' ? 12 : 9) + (a.lv - 1) * 2, M = S.mat = S.mat || {}, floor = asFloor(), haggle = a.sp === 'haggle' ? .1 : 0;
  if (j === 'proc') { let left = Math.floor(bag / 3), did = 0; for (let z = 0; z <= Math.min(6, topZ()) && left > 0; z++) for (const k of ['p' + z, z < 6 ? 'l' + z : null]) { if (!k || left <= 0) continue;
      const src = procSrc(k), n = Math.min(left, Math.floor(Math.max(0, (M[src] || 0) - mSet(src).keep) / 3)); if (n < 1 || S.gold - procFee(k) * n < floor) continue;
      if (procSend(k, n)) { left -= n; did += n; a.doing = `背 ${n * 3} 個${matName(src)}去${k[0] === 'p' ? '鐵匠' : '裁縫店'}`; } }
    if (did) a.st.proc = (a.st.proc || 0) + 1; return did; }
  if (j === 'pot') { const need = asMode()[2]; let did = 0; PT.forEach(([k, , f]) => { const want = need[k] - ['', 'M', 'L'].reduce((s, x, i) => s + (h[PT.find(p => p[0] === k)[2 + i]] || 0), 0); for (let i = 0; i < want; i++) {
      const bk = potKey(k, 0); if ((potBox()[bk] || 0) > 0) potBox()[bk]--; else { const c = Math.round(PSHOP[k] * (1 - haggle)); if (S.gold - c < floor) return; S.gold -= c; finAdd('shop', -c); } h[f] = (h[f] || 0) + 1; did++; } });
    if (did) { a.st.pot = (a.st.pot || 0) + 1; a.doing = `在商店補藥水（給${h.name} ${did} 瓶）`; } return did; }
  if (j === 'sell') { if (matUsed() < matCap() * .9 && !a.force) return 0; a.force = 0; let g = 0;
    const ks = Object.keys(M).filter(k => M[k] > mSet(k).keep && mSet(k).sell).sort((x, y) => M[y] - M[x] || matPrice(x) - matPrice(y));
    for (const k of ks) { if (matUsed() <= matCap() * .7 && g) break; const n = M[k] - mSet(k).keep, v = Math.round(matPrice(k) * n * (1 + haggle) * (1 + .1 * ((S.vault && S.vault.scale) ? S.vault.scale.lv : 0))); M[k] -= n; if (!(M[k] > 0)) delete M[k]; g += v; }
    if (g) { S.gold += g; finAdd('mat', g); a.st.sell = (a.st.sell || 0) + 1; a.doing = `賣素材（+${fmt(g)} 金）`; } return g; }
  if (j === 'req') { let did = 0; (S.mreq || []).filter(q => q.until > S.day && mSet(q.k).give && ['common', 'gath'].includes(matKind(q.k)) && (M[q.k] || 0) >= q.n && q.reward > matPrice(q.k) * q.n).forEach(q => { matReqGive(q.id); did++; });
    S.po = (S.po || []).filter(c => { if ((M[c.mat] || 0) < c.cnt) return true; matTake(c.mat, c.cnt); S.gold += c.price; finAdd('mat', c.price); ev('good', '採購單', `${a.name}把${matName(c.mat)} ×${c.cnt}交給商會，${fmt(c.price)} 金`); did++; return false; });
    if (did) { a.st.req = (a.st.req || 0) + 1; a.doing = '交素材委託'; } return did; }
  if (j === 'send') { if (!(h.zone >= 3) || h.act === 'mission') return 0; const did = asWork(a, 'pot'); if (did) { adj('mood', 5); h.sta = Math.min(100, h.sta + 10); S.gold -= 20; finAdd('shop', -20); a.doing = `搭驛站送補給給${h.name}`; } return did; }
  if (j === 'remind') { const m1 = (S.day + 1) % 12, R = { 4:'賽馬大會', 10:'拍賣會', 6:'武鬥大會報名' }; if (R[m1]) ev('good', '助理', `${a.name}：下個月是${R[m1]}，記得喔`); if (h.born % 12 === m1) ev('good', '助理', `${a.name}：下個月是${h.name}的生日`); return 0; }
  if (j === 'intel') { if (!S.ugKnow && chance(.04)) { S.ugKnow = 1; ev('warn', '門路', `${a.name}在酒館打聽到：晚上酒館後面有人在接不乾淨的案子`); }
    if (chance(.15 + (S.office.intel || 0) * .1)) ev('good', '情報', `${a.name}打聽到：${pick([`${ZONES[Math.min(topZ(), bestSafeZone() + 1)].n}深處最近有強敵`, `${pick(['商會', '公會', '村長'])}最近好像有大案子`, `${pick(['金獅事務所', '銀月經紀社'])}在找新的勇者`])}`); return 0; }
  return 0; }
function asDay(){ const L = asList(); if (!L.length) return; const h = H();
  L.forEach(a => { a.doing = '待命'; const jobs = L.length === 1 ? AS_JOB.map(x => x[0]) : a.jobs;
    ['proc', 'pot', 'req', 'sell', 'send', 'remind', 'intel'].filter(j => jobs.includes(j)).forEach(j => { try { asWork(a, j); } catch (e) { console.error(e); } });
    if (a.pe === 'chatty' && chance(.2)) adj('mood', 1);
    if (S.day > a.d0 && (S.day - a.d0) % 12 === 0) { a.lv = Math.min(3, a.lv + 1); a.raise = 1; ev('good', '助理', `${a.name}來事務所滿一年了，想加薪`); }
    if (a.raise && (S.day - a.d0) % 12 === 3) { a.raise = 0; a.sat -= 20; }
    if (a.sat < 25) { ev('bad', '助理', `${a.name}受不了，辭職了`); a.gone = 1; } });
  S.asst = L.filter(a => !a.gone);
  if (asDoes('book').length && S.finH && S.finH.length) { const f = S.finH[S.finH.length - 1]; if (S.gold < asFloor()) ev('warn', '助理', `${asDoes('book')[0].name}：錢快低於安全底線了`); if (S.day % 12 === 0) yearSum(); } }
function wagePay(){ let w = asWage(); if (asHas('book')) w = Math.round(w * .95); if (!w) return; S.gold -= w; finAdd('wage', -w); }
// 採集工、安全點（H9 新工作）
const SAFE_COST = [300, 900, 1600, 2500, 3600, 5000, 6800];
function safeNewPop(){ const L = [...Array(Math.min(6, topZ()) + 1).keys()].filter(z => !(S.safe || {})[z]);
  ofPop(L.map(z => { const ok = z === 0 || bzS('out').a >= 10; return `<div class="pb ns bzpo"><div><b>${esc(CELL_N[z][0])}</b><small>${fmt(SAFE_COST[z])} 金・每月一位採集工 10 金${ok ? '' : '・要跟據點的人有點交情'}</small></div><button class="pb au" data-of="safeok_${z}" ${ok && S.gold >= SAFE_COST[z] ? '' : 'disabled'}>開設</button></div>`; }).join('') || '<div class="f14 mu bzc">開放的路線都有安全點了</div>', '開設安全點', '森林'); }
function safeOk(z){ if (S.gold < SAFE_COST[z]) return; S.gold -= SAFE_COST[z]; finAdd('office', -SAFE_COST[z]); S.safe = S.safe || {}; S.safe[z] = { lv:1, w:1, bag:{} }; ev('good', '安全點', `${CELL_N[z][0]}的安全點圍好了，請了一位採集工`); closeMission(); renderAll(); }
function safePop(z){ const s = S.safe[z], uc = Math.round(SAFE_COST[z] * 1.5);
  ofPop(`<div class="pb ofc mtb"><div><span>採集工</span><b>${s.w} 位（最多 ${s.lv} 位）</b></div><div><span>一天</span><b>每位約 6 個${GATH_N[z][1]}、2 個${GATH_N[z][0]}</b></div><div><span>運回倉庫</span><b>每 3 天驛站送回（小運費）</b></div></div>
    <div class="bzbt"><button class="pb" data-of="sw_${z}_1" ${s.w < s.lv ? '' : 'disabled'}>多請一位</button><button class="pb" data-of="sw_${z}_0" ${s.w > 0 ? '' : 'disabled'}>辭掉一位</button><button class="pb au" data-of="sup_${z}" ${s.lv < 3 && S.gold >= uc ? '' : 'disabled'}>多一個採集位（${fmt(uc)} 金）</button></div>`, CELL_N[z][0], '森林'); }
function safeDay(){ Object.keys(S.safe || {}).forEach(z => { const s = S.safe[z]; s.bag = s.bag || {}; const g = 'g' + z + '_1', o = 'g' + z + '_0';
  s.bag[g] = (s.bag[g] || 0) + s.w * ri(5, 7); s.bag[o] = (s.bag[o] || 0) + s.w * ri(1, 3);
  if (S.day % 3 === 0) { const M = S.mat = S.mat || {}; let n = 0; Object.keys(s.bag).forEach(k => { if (!(M[k] > 0) && matUsed() >= matCap()) return; M[k] = (M[k] || 0) + s.bag[k]; n += s.bag[k]; delete s.bag[k]; });
    if (n) { const fee = 5 + +z * 5; S.gold -= fee; finAdd('shop', -fee); } } }); }
// 年度總結、月報（⑤記帳月報）
const FIN_N = { cut:'委託', biz:'跑業務', ag:'事務所任務', mat:'賣素材', shop:'藥水、商店', smith:'鐵匠、加工', upkeep:'設施維護、開銷', wage:'助理薪水', office:'蓋設施', loan:'借錢', recycle:'回收', trav:'車費', other:'其他' };
function yearSum(){ const L = (S.finH || []).slice(-12), inc = L.reduce((a, x) => a + Object.values(x.c || {}).filter(v => v > 0).reduce((s, v) => s + v, 0), 0), out = L.reduce((a, x) => a + Object.values(x.c || {}).filter(v => v < 0).reduce((s, v) => s - v, 0), 0);
  const a = asDoes('book')[0]; S.yearRep = S.yearRep || []; S.yearRep.push({ y:Math.floor(S.day / 12), inc, out, g:S.gold, lv:H().lv, who:a ? a.name : '' });
  ev('good', '年度總結', `${a ? a.name : '你'}整理了今年的帳：進來 ${fmt(inc)} 金、出去 ${fmt(out)} 金`); }
// ================= 寶物庫（H8）：帶在身上的、鎮店之寶 =================
Object.assign(TREASURES, { compass:{ n:'旅人的指南針', z:-1, d:'岔路不會走錯，連路痴也不會' }, harp:{ n:'吟遊詩人的豎琴', z:-1, d:'每天心情好一點' }, moon:{ n:'月光項鍊', z:-1, d:'晚上的任務表現好' } });
const SHOPT = { elf:['精靈伯爵的信物', '跟貴族王室的交情漲得快', '貴族的機密案偶爾謝禮'], scale:['商會的金秤', '助理賣素材多一成', '商會的機密案做完'], medal:['王國勳章', '名聲漲得快一點', '貴族王室的案子做完、打倒魔王'],
  crystal:['預言水晶', '情報站的情報多一點', '地下的機密案'], belt:['老舊的冠軍腰帶', '新勇者一進來比較信任你', '每拿一次武鬥大會冠軍'], rack:['歷代勇者的劍架', '每送走一位，口碑好一點', '送走第一位勇者時'] };
const V_NEED = [0, 1, 3, 5, 7];
const vault = () => (S.vault = S.vault || {});
function vaultAdd(k, quiet){ if (!TREASURES[k] && !SHOPT[k]) return; const V = vault(), T0 = TREASURES[k], nm = T0 ? T0.n : SHOPT[k][0]; if (!V[k]) { V[k] = { lv:1, dup:0, who:[] }; if (!quiet) ev('good', '寶物', `「${nm}」放進寶物庫了`); return; }
  const e = V[k]; if (e.lv >= 5) { const g = T0 ? 600 * (Math.max(0, T0.z) + 1) : 1500; S.gold += g; finAdd('other', g); if (!quiet) ev('good', '寶物', `又拿到「${nm}」，已經滿級，換了 ${fmt(g)} 金`); return; }
  e.dup++; if (e.dup >= V_NEED[e.lv]) { e.dup = 0; e.lv++; if (!quiet) ev('good', '寶物', `「${nm}」升到 ${e.lv} 級`); } else if (!quiet) ev('good', '寶物', `又拿到「${nm}」（再 ${V_NEED[e.lv] - e.dup} 個升 ${e.lv + 1} 級）`); }
function vaultFind(z){ const h = H(), L = Object.keys(TREASURES).filter(k => TREASURES[k].z === z || (TREASURES[k].z === -1 && chance(.15))); if (!L.length) return; const k = pick(L);
  if (h.wish && h.wish.k === 'treasure' && h.wish.t === k) h.wish.p = 1; addFame(5); remember('treasure', { n:TREASURES[k].n }); logLife(`找到寶物「${TREASURES[k].n}」`);
  ev('good', '寶物', `${h.name}在${ZONES[z] ? ZONES[z].n : '魔王的巢穴'}找到「${TREASURES[k].n}」，放進寶物庫`); vaultAdd(k, true); if (!offline) say(pickS([`老闆你看！${TREASURES[k].n}！`, `我撿到${TREASURES[k].n}了！`])); }
function vaultLeave(h){ const yrs = Math.max(1, Math.round((S.day - (h.joined ?? h.born)) / 12)); (h.charms || []).forEach(k => { const e = vault()[k]; if (e) { e.who = e.who || []; e.who.push(`${h.name}（帶了 ${yrs} 年）`); } }); h.charms = [];
  if (vault().rack) S.rep = clamp(S.rep + 2 * vault().rack.lv, 0, 100); vaultAdd('rack', true); }
const heroWant = h => { const own = Object.keys(vault()).filter(k => TREASURES[k] && !(h.charms || []).includes(k)); if (!own.length) return null; const by = f => own.sort((a, b) => (TREASURES[b][f] || 0) - (TREASURES[a][f] || 0))[0];
  return h.stress > 60 ? by('calm') : hasT(h, 'proud') || hasT(h, 'brave') ? by('pw') : dw(h, 'wealth') ? by('gold') : by('pw'); };
function vaultView(h){ const V = vault(), carry = (h.charms || []).slice(0, CHARM_MAX), ks = Object.keys(TREASURES), got = ks.filter(k => V[k]).length;
  const tic = k => typeof TRE_IMG !== 'undefined' && TRE_IMG[k] ? `<img src="${TRE_IMG[k]}" width="36" height="36" style="image-rendering:pixelated" alt="">` : IC('寶物', 2, !V[k]);
  const cell = k => `<button class="pb ns vtc${V[k] ? '' : ' no'}" data-of="tre_${k}" ${V[k] ? '' : 'disabled'}>${carry.includes(k) ? `<span class="vtw">${pimg(h)}</span>` : ''}${V[k] ? tic(k) : '<b class="mu">？</b>'}${V[k] ? `<span class="pb ns vtl">${V[k].lv} 級</span>` : ''}</button>`;
  const sk = Object.keys(SHOPT), show = sk.filter(k => V[k]).slice(0, S.office.guest || 0);
  return `<div class="pb ofc vtop"><div><b class="f16">${esc(h.name)}帶著</b><small>（在村子裡才能換）</small></div>${[0, 1, 2].map(i => carry[i] ? `<button class="pb ns vtc on" data-of="tre_${carry[i]}">${tic(carry[i])}</button>` : `<button class="pb ns vtc e" data-of="trepick">＋</button>`).join('')}</div>
    <div class="pb ofc"><div class="f14 mu bzc">帶在身上的（拿到 ${got}／${ks.length} 種）</div><div class="vtg">${ks.map(cell).join('')}</div></div>
    <div class="pb ns vsh"><div class="f14 bzc">鎮店之寶（放著就有用；粉紅＝招待所展示中）</div><div class="vshg">${sk.map(k => `<button class="vsi" data-of="shp_${k}" ${V[k] ? '' : 'disabled'}><span class="pb ns">${V[k] ? IC('金牌', 2) : '<b>？</b>'}</span><small>${V[k] ? `${show.includes(k) ? '<i>展示中</i>' : ''}${SHOPT[k][0]}・${V[k].lv} 級` : '？？？'}</small></button>`).join('')}</div></div>`; }
function trePop(k){ const h = H(), e = vault()[k], T0 = TREASURES[k], on = (h.charms || []).includes(k), want = heroWant(h) === k, inVil = !['mission', 'dying'].includes(h.act) && !(h.zone >= 0);
  ofPop(`<div class="bzhd"><span class="pb ns bzic">${IC('寶物', 4)}</span><div><b class="f16">${e.lv} 級${e.lv < 5 ? `（再 ${V_NEED[e.lv] - e.dup} 個升 ${e.lv + 1} 級）` : '（滿級）'}</b>${sqN(5, e.lv)}</div></div>
    <div class="pb ofc mtb"><div><span>效果</span><b>${esc(T0.d)}${e.lv > 1 ? `（+${(e.lv - 1) * 20}%）` : ''}</b></div><div><span>怎麼拿到</span><b>${T0.z >= 0 && ZONES[T0.z] ? `${ZONES[T0.z].n}的金寶箱、強敵` : T0.z >= 9 ? '打倒魔王' : '偶爾的謝禮、金寶箱'}</b></div><div><span>帶過的人</span><b>${esc((e.who || []).join('、') || '還沒有')}</b></div>${want ? `<div><span>${esc(h.name)}</span><b>想帶這個</b></div>` : ''}</div>
    <div class="bzbt"><button class="pb au" data-of="${on ? 'treoff' : 'treon'}_${k}" ${inVil && (on || (h.charms || []).length < CHARM_MAX) ? '' : 'disabled'}>${on ? '收回來' : `給${esc(h.name)}帶`}</button><button class="pb" data-of="no">先不要</button></div>${inVil ? '' : '<div class="f14 mu bzc">他在外面，回村子才能換</div>'}`, T0.n, '寶物'); }
function treSet(k, on){ const h = H(); h.charms = h.charms || []; if (on) { if (h.charms.length >= CHARM_MAX) return; h.charms.push(k); if (heroWant(h) === null || k === h.lastWant) adj('mood', 4); say(pickS(['謝啦，我會好好帶著', '這個我喜歡'])); }
  else { h.charms = h.charms.filter(x => x !== k); if (chance(.4)) say('欸……我用習慣了耶'); } closeMission(); renderAll(); }
// ================= 名聲（K4-3d 甲：惡名不顯示） =================
const RK_OPEN = { 3:'第 1 位助理、員工宿舍', 4:'跑業務商會、招待所、機密案', 6:'第 2 位助理', 8:'跑業務貴族王室、設施 4 級', 10:'第 3 位助理', 11:'設施 5 級' };
function fameView(){ const r = rankOf(), nx = RANKS[r + 1], f = Math.round(S.fame), rp = clamp(S.rep, 0, 100), seg = rp >= 75 ? 0 : rp >= 55 ? 1 : rp >= 35 ? 2 : rp >= 15 ? 3 : 4;
  const all = [{ n:agName() + '事務所', f:S.fame, me:1 }, ...S.rivals.filter(x => !x.abroad).map(x => ({ n:x.n, f:x.fame }))], mx = Math.max(1, ...all.map(x => x.f));
  const got = S.ach || {};
  return `<button class="pb ofc fmlv" data-of="ladder"><span class="pb ns fmn"><small>第</small><b>${r + 1} 級</b></span><div><b class="f18">${esc(RANKS[r][1])}</b>${nx ? `<span class="fmb"><i style="width:${clamp((f - RANKS[r][0]) / (nx[0] - RANKS[r][0]) * 100, 0, 100)}%"></i><em>名聲 ${fmt(f)}／${fmt(nx[0])}</em></span><small>下一級「${esc(nx[1])}」${RK_OPEN[r + 1] ? '：' + RK_OPEN[r + 1] : ''} ›</small>` : '<small>已經是最高等級</small>'}</div></button>
    <div class="pb ofc"><div class="f14 mu bzc">口碑</div><b class="bzc">${['良心事務所', '風評不錯', '有些負評', '血汗事務所', '沒人想來'][seg]}</b><div class="fmr">${[0, 1, 2, 3, 4].map(i => `<i class="${i === seg ? 'on' : ''}"></i>`).join('')}</div><div class="fmt"><small>良心事務所</small><small>有些負評</small><small>沒人想來</small></div><div class="f14 mu bzc">看你怎麼對勇者；${esc(H().name)}和來應徵的人都看這個</div></div>
    <div class="pb ofc"><div class="f14 mu bzc">三家名聲</div>${all.map(x => `<div class="fm3"><span>${esc(x.n)}</span><i style="width:${x.f / mx * 60}%;background:${x.me ? '#f7c94a' : /金獅/.test(x.n) ? '#c8961e' : '#bebec8'}"></i><b>${fmt(Math.round(x.f))}</b></div>`).join('')}</div>
    <div class="pb ofc"><button class="f14 mu bzc fmah" data-of="ach">事務所的成就 ${Object.keys(got).length}／${ACH.length}　全部 ›</button><div class="fmag">${ACH.slice(0, 12).map(a => `<span class="pb ns${got[a.k] ? '' : ' off'}" title="${esc(a.n)}">${IC(got[a.k] ? '金牌' : '問號', 2, !got[a.k])}</span>`).join('')}</div></div>`; }
function ladderPop(){ const r = rankOf(); ofPop(RANKS.map(([f, n], i) => `<div class="pb ns fml${i <= r ? ' on' : ''}"><span class="pb ns">${i + 1}</span><div><b>${esc(n)}（名聲 ${fmt(f)}）${i === r ? '　← 現在' : ''}</b><small>${i <= r ? '已經有了' : RK_OPEN[i] ? '開放：' + RK_OPEN[i] : '—'}</small></div></div>`).join(''), `事務所等級（共 ${RANKS.length} 級）`, '名聲'); }
function achPop(){ const got = S.ach || {}; ofPop(`<div class="pb ofc mtb">${ACH.map(a => `<div><span>${got[a.k] ? '✓' : '？'}</span><b>${esc(a.n)}${got[a.k] ? `（${esc(got[a.k].who || '')}）` : ''}</b></div>`).join('')}</div>`, '事務所的成就', '金牌'); }
// ================= 收支（K4-3e 甲） =================
function moneyView(){ const y = Math.floor(S.day / 12), H0 = (S.finH || []).filter(x => Math.floor(x.d / 12) === y), cur = S.finM || {}, net = Math.round(Object.values(cur).reduce((a, v) => a + v, 0));
  const io = c => [Object.values(c || {}).filter(v => v > 0).reduce((a, v) => a + v, 0), -Object.values(c || {}).filter(v => v < 0).reduce((a, v) => a + v, 0)];
  const bars = Array.from({ length:12 }, (_, m) => { const e = H0.find(x => x.d % 12 === m), c = e ? e.c : m === S.day % 12 ? cur : null; return c ? io(c) : null; }), mx = Math.max(1, ...bars.filter(Boolean).flat());
  const ins = Object.keys(cur).filter(k => cur[k] > 0), outs = Object.keys(cur).filter(k => cur[k] < 0);
  return `<div class="pb ofc mny"><span>${IC('金幣', 4)}</span><div><small>事務所的錢</small><b class="f22">${fmt(S.gold)} 金</b></div><div><small>這個月</small><b class="f22 ${net >= 0 ? 'cg' : 'cr'}">${net >= 0 ? '+' : ''}${fmt(net)}</b></div></div>
    <div class="pb ofc"><div class="f14 mu bzc">第 ${y + 1} 年（綠＝進來、粉紅＝出去；點一個月看月報）</div><div class="mnc">${bars.map((b, m) => `<button class="mnb${m === S.day % 12 ? ' now' : ''}" data-of="mrep_${m}" ${b ? '' : 'disabled'}><span><i class="g" style="height:${b ? b[0] / mx * 100 : 0}%"></i><i class="r" style="height:${b ? b[1] / mx * 100 : 0}%"></i></span><small>${m + 1}</small></button>`).join('')}</div></div>
    <div class="pb ofc"><div class="f14 mu bzc">這個月</div><div class="mn2"><div>${ins.map(k => `<p><span>${FIN_N[k] || k}</span><b class="cg">+${fmt(Math.round(cur[k]))}</b></p>`).join('') || '<p class="mu">還沒有</p>'}</div><div>${outs.map(k => `<p><span>${FIN_N[k] || k}</span><b class="cr">${fmt(Math.round(cur[k]))}</b></p>`).join('') || '<p class="mu">還沒有</p>'}</div></div></div>
    <div class="hf4 two"><button class="pb" data-of="mbook"><b>報告本</b><small>${asDoes('book').length ? '助理每月記' : '請了助理才有'} ›</small></button><button class="pb" data-of="ysum"><b>年度總結</b><small>${(S.yearRep || []).length ? `第 ${S.yearRep[S.yearRep.length - 1].y + 1} 年的` : '還沒有'} ›</small></button></div>`; }
function mrepPop(m){ const y = Math.floor(S.day / 12), e = (S.finH || []).find(x => Math.floor(x.d / 12) === y && x.d % 12 === m), c = e ? e.c : S.finM || {}, a = asDoes('book')[0];
  const ins = Object.keys(c).filter(k => c[k] > 0), outs = Object.keys(c).filter(k => c[k] < 0), I = ins.reduce((s, k) => s + c[k], 0), O = -outs.reduce((s, k) => s + c[k], 0);
  const tip = a ? `${a.name}：${S.gold < asFloor() * 2 ? '錢有點緊，先別蓋新設施' : (S.mat && HERBS(0).length) ? '下個月記得補藥水' : '這個月還不錯'}<br><small>預估下個月花 ${fmt(upkeep() + asWage())} 金左右</small>` : '';
  ofPop(`<div class="pb ofc mtb mrp"><div><span>進來</span><b>${fmt(Math.round(I))} 金</b></div>${ins.map(k => `<div><span>　${FIN_N[k] || k}</span><b>${fmt(Math.round(c[k]))}</b></div>`).join('')}<div><span>出去</span><b>${fmt(Math.round(O))} 金</b></div>${outs.map(k => `<div><span>　${FIN_N[k] || k}</span><b>${fmt(Math.round(-c[k]))}</b></div>`).join('')}<div><span>月底剩</span><b>${fmt(e ? e.g : S.gold)} 金</b></div></div>${tip ? `<div class="pb ns bzeye">${tip}</div>` : ''}`, `${['冬', '冬', '春', '春', '春', '夏', '夏', '夏', '秋', '秋', '秋', '冬'][m]} ${m + 1} 月的月報`, '金幣'); }
function bookPop(){ const L = (S.finH || []).slice(-12).reverse(); ofPop(L.map(x => { const c = x.c || {}, I = Object.values(c).filter(v => v > 0).reduce((a, v) => a + v, 0), O = -Object.values(c).filter(v => v < 0).reduce((a, v) => a + v, 0); return `<button class="pb ns bzpo" data-of="mrep_${x.d % 12}"><div><b>第 ${Math.floor(x.d / 12) + 1} 年 ${x.d % 12 + 1} 月</b><small>進 ${fmt(Math.round(I))}　出 ${fmt(Math.round(O))}　月底剩 ${fmt(x.g)}</small></div></button>`; }).join('') || '<div class="f14 mu bzc">還沒有紀錄</div>', '報告本', '說明書'); }
function ysumPop(){ const e = (S.yearRep || []).slice(-1)[0]; ofPop(e ? `<div class="pb ofc mtb"><div><span>進來</span><b>${fmt(e.inc)} 金</b></div><div><span>出去</span><b>${fmt(e.out)} 金</b></div><div><span>年底剩</span><b>${fmt(e.g)} 金</b></div><div><span>勇者</span><b>Lv ${e.lv}</b></div></div>` : '<div class="f14 mu bzc">年底助理會整理一年的帳</div>', e ? `第 ${e.y + 1} 年的總結` : '年度總結', '說明書'); }
// ================= 歷代（K4-3f 甲） =================
function gensView(h){ const W = [...(S.wall || [])].reverse(), yrs = Math.floor((S.day - (h.joined ?? h.born)) / 12) + 1;
  const frame = (w, cur) => `<button class="pb ns gnf${cur ? ' now' : ''}" data-of="${cur ? 'gcur' : 'gw_' + w.gen}"><span class="pb ns gnt">第 ${w.gen} 代</span><span class="gnp">${cur ? pimg(h) : w.face ? `<img class="pimg" src="${w.face}" alt="">` : IC('歷代', 3)}</span><div><b class="f18">${esc(w.name)}</b>${cur ? `<small>第 ${Math.floor((h.joined ?? h.born) / 12) + 1} 年起・現在</small><small>${Math.floor(h.age)} 歲・合作第 ${yrs} 年</small>` : `<small>第 ${Math.floor((w.from ?? 0) / 12) + 1}～${Math.floor((w.to ?? 0) / 12) + 1} 年・${esc(w.end)}</small><small>${w.age} 歲・Lv${w.lv}</small>`}</div></button>`;
  return `<div class="pb ns gnx f14 mu">下一代：還沒決定（${esc(h.name)}退休或離開後再挑）</div><div class="gnl">${frame({ gen:h.gen, name:h.name }, 1)}${W.map(w => frame(w)).join('')}</div>
    <button class="pb ofc gnm" data-of="mon"><b>村子後方的紀念碑</b><small>刻了 ${W.length} 個名字・送走 ${W.length} 位勇者</small><small>去看 ›</small></button>`; }
function lifePop(g){ const w = (S.wall || []).find(x => x.gen === +g); if (!w) return; const yrs = Math.max(1, Math.round(((w.to ?? 0) - (w.from ?? 0)) / 12));
  ofPop(`<div class="bzhd"><span class="pb ns bzic">${w.face ? `<img class="pimg" src="${w.face}" alt="">` : IC('歷代', 3)}</span><div><b class="f16">第 ${w.gen} 代・跟你合作 ${yrs} 年</b><small class="${w.happy >= 70 ? 'cg' : w.happy >= 40 ? '' : 'cr'}">${w.happy >= 70 ? '這一生過得很幸福' : w.happy >= 40 ? '這一生過得還可以' : '這一生過得不太好'}</small></div></div>
    <div class="pb ofc gnlog">${(w.log || []).map(x => `<div><i></i><span>${x.a} 歲</span><b>${esc(x.t)}</b></div>`).join('') || `<div><i></i><b>${esc(w.why || '')}</b></div>`}</div>
    <div class="pb ns bzeye">最後：${esc(w.why || w.end)}</div><div class="bzbt"><button class="pb au" data-of="visit_${w.gen}" ${(S.office.guest || 0) >= 2 && /退休/.test(w.end) && (w.visit || -99) < S.day - 12 ? '' : 'disabled'}>請他回來坐坐</button><button class="pb" data-of="no">關掉</button></div>${(S.office.guest || 0) >= 2 ? '' : '<div class="f14 mu bzc">招待所 2 級起才能請前代回來</div>'}`, `${esc(w.name)}的一生`, '歷代'); }
// ================= 按鈕、每天 =================
function ofBtn(v){ const p = v.split('_'), h = H();
  if (p[0] === 'no') { closeMission(); return; }
  if (p[0] === 'fac') { facPop(p[1]); return; } if (p[0] === 'build') { facBuild(p[1]); return; }
  if (p[0] === 'as') { asPop(p[1]); return; } if (p[0] === 'hire') { hirePop(); return; } if (p[0] === 'hireok') { hireOk(+p[1]); return; }
  if (p[0] === 'mode') { S.asMode = p[1]; renderSheet(); return; }
  if (p[0] === 'job') { const a = asList().find(x => x.id === +p[1]); if (a) { a.jobs = a.jobs.includes(p[2]) ? a.jobs.filter(j => j !== p[2]) : a.jobs.concat(p[2]); asPop(p[1]); } return; }
  if (p[0] === 'raise') { const a = asList().find(x => x.id === +p[1]); if (a) { a.wage = Math.round(a.wage * 1.1); a.raise = 0; a.sat = Math.min(100, a.sat + 15); ev('good', '助理', `${a.name}很開心：「謝謝老闆！」`); asPop(p[1]); renderAll(); } return; }
  if (p[0] === 'now') { nowPop(p[1]); return; }
  if (p[0] === 'do') { const a = asList().find(x => x.id === +p[1]); if (a) { if (p[2] === 'sell') a.force = 1; const r = asWork(a, p[2]); toast(r ? `${a.name}：好，馬上去` : `${a.name}：現在沒有可以做的`); closeMission(); renderAll(); } return; }
  if (p[0] === 'fire') { const a = asList().find(x => x.id === +p[1]); if (a) { S.gold -= a.wage; finAdd('wage', -a.wage); S.asst = asList().filter(x => x !== a); ev('warn', '助理', `你請${a.name}離開了（多付一個月 ${a.wage} 金）`); closeMission(); renderAll(); } return; }
  if (p[0] === 'safenew') { safeNewPop(); return; } if (p[0] === 'safeok') { safeOk(+p[1]); return; } if (p[0] === 'safe') { safePop(p[1]); return; }
  if (p[0] === 'sw') { const s = S.safe[p[1]]; s.w = clamp(s.w + (p[2] === '1' ? 1 : -1), 0, s.lv); safePop(p[1]); renderAll(); return; }
  if (p[0] === 'sup') { const s = S.safe[p[1]], c = Math.round(SAFE_COST[p[1]] * 1.5); if (S.gold < c || s.lv >= 3) return; S.gold -= c; finAdd('office', -c); s.lv++; safePop(p[1]); renderAll(); return; }
  if (p[0] === 'tre') { trePop(p[1]); return; } if (p[0] === 'treon') { treSet(p[1], true); return; } if (p[0] === 'treoff') { treSet(p[1], false); return; }
  if (p[0] === 'trepick') { const w = heroWant(h); if (w) trePop(w); else toast('寶物庫還沒有寶物'); return; }
  if (p[0] === 'shp') { const k = p[1], e = vault()[k]; ofPop(`<div class="pb ofc mtb"><div><span>等級</span><b>${e.lv} 級${e.lv < 5 ? `（再 ${V_NEED[e.lv] - e.dup} 個升 ${e.lv + 1} 級）` : ''}</b></div><div><span>效果</span><b>${SHOPT[k][1]}</b></div><div><span>怎麼拿到</span><b>${SHOPT[k][2]}</b></div></div>`, SHOPT[k][0], '金牌'); return; }
  if (p[0] === 'ladder') { ladderPop(); return; } if (p[0] === 'ach') { achPop(); return; }
  if (p[0] === 'mrep') { mrepPop(+p[1]); return; } if (p[0] === 'mbook') { bookPop(); return; } if (p[0] === 'ysum') { ysumPop(); return; }
  if (p[0] === 'gw') { lifePop(p[1]); return; } if (p[0] === 'gcur') { openSheet('hero', 'state'); return; }
  if (p[0] === 'mon') { closeSheet(); toast('紀念碑在村子上層的山丘'); return; }
  if (p[0] === 'visit') { const w = (S.wall || []).find(x => x.gen === +p[1]); if (w) { w.visit = S.day; adj('mood', 8); gainExp(expNeed(h.lv) * .1); ev('good', '招待所', `${w.name}回來住了一晚，跟${h.name}聊了很多以前的事`); closeMission(); renderAll(); } return; } }
function officeView(h){ if (SS('fac9')) return facView(); if (SS('asst')) return asView(); if (SS('vault')) return vaultView(h); if (SS('fame')) return fameView(); if (SS('money')) return moneyView(); if (SS('gens')) return gensView(h); return ''; }
function ofBind(B){ B.querySelectorAll('[data-of]').forEach(b => b.onclick = () => ofBtn(b.dataset.of)); }
function officeTick(){ if (!S || !H() || S.ofDay === S.day) return; S.ofDay = S.day; const h = H();
  facTick(); safeDay();
  if (S.hireAt && S.day >= S.hireAt && !S.hireC) { S.hireC = Array.from({ length:ri(2, 3) }, asCand); S.hireUntil = S.day + 3; ev('good', '徵人', `有 ${S.hireC.length} 個人來應徵助理（事務所 › 助理）`); }
  if (S.hireC && S.day >= S.hireUntil) { S.hireC = null; S.hireAt = 0; }
  asDay();
  if ((S.office.intel || 0) >= 1 && chance(.5)) ev('good', '情報', pick([`情報站：${CELL_N[Math.min(topZ(), bestSafeZone() + 1)][3]}最近有強敵出沒`, `情報站：${pick(['商會', '公會', '村民'])}那邊有大案子要出來了`]));
  if ((S.office.kitchen || 0) >= 3 && dw(h, 'eating')) adj('mood', 2);
  if ((h.charms || []).includes('harp')) adj('mood', 1); }
// ================= 事務所外觀（設-5）：蓋了哪些就加小東西 =================
function officeProps(ix, iy, w, hgt, now){ const o = S.office || {}, R = (c, x, y, a, b) => { ctx.fillStyle = c; ctx.fillRect(Math.round(ix + x), Math.round(iy + y), a, b); };
  if (o.clinic) { R('#fff', w - 14, hgt - 30, 9, 9); R('#de4646', w - 11, hgt - 29, 3, 7); R('#de4646', w - 13, hgt - 27, 7, 3); }
  if (o.gym) { R('#784e2c', -8, hgt - 14, 3, 14); R('#b07848', -11, hgt - 11, 9, 2); }
  if (o.intel) { R('#784e2c', w - 6, -8, 8, 7); R('#f5f8fc', w - 4 + Math.sin(now / 400) * 2, -12, 3, 3); }
  if (o.lounge && hourOf() >= 18) R('rgba(255,210,120,.55)', 8, hgt - 24, 10, 8);
  if (o.kitchen && ((hourOf() >= 11 && hourOf() < 13) || (hourOf() >= 17 && hourOf() < 19))) for (let i = 0; i < 3; i++) { const q = (now / 1000 + i / 3) % 1; ctx.fillStyle = `rgba(220,220,220,${.5 - q * .5})`; ctx.fillRect(ix + 10 + Math.sin(q * 6) * 2, iy - 2 - q * 16, 3, 3); }
  if (o.guest) { R('#3f2631', w, hgt - 26, 16, 26); R('#dea070', w + 2, hgt - 24, 12, 22); R(hourOf() >= 18 ? '#ffd27a' : '#5ca0e8', w + 5, hgt - 20, 6, 5); }
  if (o.dorm) { R('#3f2631', -26, hgt - 18, 16, 18); R('#b07848', -24, hgt - 16, 12, 16); R('#784e2c', -21, hgt - 9, 5, 7); } }
