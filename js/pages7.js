// §K4-1 §K4-2 §F3　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · pages7.js：v19.8 勇者 5 頁、案子的委託和排程（K4-1b 第三版、K4-1c、K4-1d 甲、K4-1e 甲、K4-2a 甲、K4-2b 甲）
'use strict';
const sq10 = (v, c) => `<span class="sq10">${Array.from({ length:10 }, (_, i) => `<i class="${i < Math.round(v / 10) ? 'on' : ''}" style="${i < Math.round(v / 10) ? `background:${c}` : ''}"></i>`).join('')}</span>`;
// ---------- 勇者 → 檔案：一個畫面放完，細節點了跳小卡；框裡的字置中 ----------
function heroFileView(h){ if (hfOn()) return hfInView(h); const need = typeof expNeed === 'function' ? expNeed(h.lv) : 100, yrs = Math.floor((S.day - (h.joined ?? h.born)) / 12) + 1, km = S.day - h.born;
  const okHex = k => km >= HEX_REVEAL[k] || (k === 'H' && h.revealed) || (h.hexEarly || []).includes(k), seen = Object.keys(HEX).filter(okHex).length;
  const titles = Object.keys(S.ach || {}).length, hurt = h.bedDays > 0 ? `養傷中（還要 ${h.bedDays} 週）` : h.health < 50 ? '身體不太好' : '沒事', scar = (h.perks || []).filter(p => PERKS[p] && PERKS[p].bad).map(p => PERKS[p].n);
  const w = h.wish ? `${h.wish.n}${typeof h.wish.t === 'number' ? `（${Math.min(h.wish.p || 0, h.wish.t)}／${h.wish.t}）` : ''}` : '還沒有';
  const goal = h.revealed ? `其實是：${GOALS[h.goal].n}` : `${h.name}說：${GOALS[h.said || h.goal].n}`;
  const wy = whyRow(h);   // §B5-3-1：心情原因那一行
  return `<div class="pb ns ofc hf1"><span class="hfav">${pimg(h)}</span><div class="hfm"><div class="hfn"><b class="f22">${esc(h.name)}</b><button class="num s hfwl" data-b="hf_wl">${IC('金幣', 1)}<b>${fmt(h.wallet)}</b> ›</button></div>${h.title ? `<span class="pb ns hft">${esc(h.title)}</span>` : ''}<small>人類・${esc(jobName(h))}・Lv ${h.lv}・第 ${yrs} 年</small><small class="hfxl">升級進度 ${Math.round(clamp(h.exp / need * 100, 0, 100))}%</small>${sq10(clamp(h.exp / need * 100, 0, 100), '#4a78c0').replace('sq10', 'sq10 hfx')}</div></div>
    <div class="pb ns ofc hf2${wy ? ' wy' : ''}"><div><button class="pb ns hfgo" data-b="jp_gear_pot"><div class="hfr"><span>體力</span>${sq10(h.sta, '#3c8c46')}</div><div class="hfr"><span>健康</span>${sq10(h.health, '#4a6a8a')}</div></button><div class="hfr" data-tipup="1"${TIPA('信任', `信任 ${Math.round(h.trust)}`, trustTxt(h))}><span>信任</span>${sq10(h.trust, '#2f6fa8')}<b hidden>${Math.round(h.trust)}</b></div><div class="hfr"><span>傷病</span><b>${hurt}${scar.length ? `（${scar.join('、')}）` : ''}</b></div></div>${wy ? `<div class="wyp">${moodNow(h)}</div>${wy}` : `<div class="hfl"><small>最近</small><b>${moodNow(h)}</b></div>`}</div>
    <div class="pb ns ofc hf3">${[[`${h.name}怎麼看你`, trustTxt(h).replace(h.name, '')], ['心願', w], ['個性', `${TRAITS[h.trait].n}（主）・${TRAITS[h.trait2].n}（副）`], ['人生目標', goal], ['特點', (h.perks || []).filter(p => PERKS[p] && !PERKS[p].bad).map(p => PERKS[p].n).join('・') || '沒有']].map(([a, b]) => `<div><span>${esc(a)}</span><b>${esc(b)}</b></div>`).join('')}</div>
    <div class="hf4 hf4q"><button class="pb ns" data-b="hf_pw"><b>戰力 ${pwN(power(h), 1)}</b><small>九種能力 ›</small></button><button class="pb ns" data-b="hf_hex"><b>內在 ${seen}/6</b><small>看出來的 ›</small></button><button class="pb ns" data-b="hf_heart"><b>心裡話 ${hlKnown(h)}/5</b><small>他說過的 ›</small></button><button class="pb ns" data-b="hf_ttl"><b>稱號 ${titles}</b><small>全部稱號 ›</small></button></div>`; }   // v19.87：照定案草圖 03-01，拿掉下面照顧／生平／寶物一排（寶物在「裝備與寶物」、生平從「稱號」進、照顧在神殿診所）
// v20.44（開發者 12/7 選甲）：九種能力、內在改在勇者頁裡面打開（不另外跳視窗），上面「‹ 返回」回原本那頁；換分頁或關掉選單就收起來
let hfIn = null;
const hfOn = () => !!hfIn && hfIn.tab === sub.hero;
function hfInView(h){ const back = `<button class="pb ns" data-b="hf_back" style="align-self:flex-start;margin-bottom:10px;padding:4px 14px">‹ 返回${hfIn.tab === 'gear' ? '裝備' : '檔案'}</button>`, row = L => `<div class="pb ns ofc hf3">${L.map(([a, b]) => `<div><span>${esc(a)}</span><b>${b}</b></div>`).join('')}</div>`;
  if (hfIn.k === 'heart') return `<div style="display:flex;flex-direction:column">${back}${hlFileRows(h, row)}</div>`;   // v21.02（I2-互，開發者 12/9 選乙）：心裡話一頁
  if (hfIn.k === 'pw') { const s = hStats(h), z = h.zone >= 0 ? h.zone : bestSafeZone(), col = (t, L) => `<div class="pb ns ofc pw2c"><b class="pw2h">${t}</b>${L.map(([a, b]) => `<div class="pw2r"><span>${a}</span><b>${b}</b></div>`).join('')}</div>`;   // v21.01（開發者 12/8 選甲）：返回和戰力同一排；進攻、防守左右兩欄
    return `<div style="display:flex;flex-direction:column"><div class="pb ns ofc pw2t"><button class="pb ns" data-b="hf_back">‹ 返回</button><b class="f22">戰力 ${pwN(power(h), 1)}</b><small class="mu">在 ${CELL_N[z][cellOf(z)]} ${pwN(zD(z))}</small></div>
      <div class="pw2">${col('進攻', [['攻擊', Math.round(s.atk)], ['速度', Math.round(s.aspd) + '%'], ['爆擊', Math.round(s.cri) + '%'], ['連擊', Math.round(s.cmb) + '%']])}${col('防守', [['血量', Math.round(s.hp)], ['防禦', Math.round(s.df) + '%'], ['閃避', Math.round(s.eva) + '%'], ['格擋', Math.round(s.blk) + '%'], ['回復', Math.round(s.reg) + '%']])}</div>
      <div class="f14 mu" style="text-align:center">裝備、寶物、等級、年紀都會影響</div></div>`; }
  const km = S.day - h.born, ok = k => km >= HEX_REVEAL[k] || (k === 'H' && h.revealed) || (h.hexEarly || []).includes(k);
  return `<div style="display:flex;flex-direction:column">${back}<b class="f14" style="margin:0 2px 4px">看出來的</b>${row(Object.keys(HEX).map(k => [HEX[k].n, esc(ok(k) ? `${hexWord(k, h.hex[k])}：${h.hex[k] >= 60 ? HEX_TXT[k].hiE : h.hex[k] <= 40 ? HEX_TXT[k].loE : '兩種情況都可能'}` : `？（再相處 ${Math.max(1, HEX_REVEAL[k] - km)} 個月看得出來）`)]))}
    <b class="f14" style="margin:0 2px 4px">在乎的事</b>${row((h.des || []).map((k, i) => [`在乎的事 ${i + 1}`, esc(desKn(h, i) ? `${DESIRES[k].n}：${DES_FX[k] || DESIRES[k].d}` : i === 0 ? '？（許心願時會知道）' : '？（聊心事時會知道）')]))}</div>`; }
// v21.02（I2-互 ④）：檔案「他跟你說過的事」——聊心事第 2～5 層聊到的，一條一條記；還沒聊到寫「？」
const hlKnown = h => { const F = h.heartF || {}; return ['recent', 'worry', 'care', 'goal'].filter(k => F[k]).length + ((F.pastL || []).length ? 1 : 0); };
function hlFileRows(h, row){ const F = h.heartF || {}, q = n => h.trust >= HL_TR[n] ? `？（傳訊息、約${pron(h)}出去時，${pron(h)}可能會說）` : `？（信任 ${HL_TR[n]} 以後，傳訊息、約${pron(h)}出去時可能會說）`;
  const L = [['最近的事', F.recent ? esc(F.recent.t) : `？（傳訊息時，${pron(h)}可能會說）`], ['最近在煩', F.worry ? esc(F.worry.t) : q(2)], ['在乎的事', F.care ? esc(F.care.t.replace(/^在乎的事：/, '')) : q(3)], ['真正想過的', F.goal ? esc(F.goal.t.replace(/^真正想過的人生：/, '')) : q(4)], ['往事', (F.pastL || []).length ? F.pastL.map(esc).join('<br>') : q(5)]];
  return `<b class="f14" style="margin:0 2px 4px">他跟你說過的事</b>${row(L)}`; }
function statsPop(h){ const s = hStats(h), z = h.zone >= 0 ? h.zone : bestSafeZone();
  const L = [['攻擊', Math.round(s.atk)], ['血量', Math.round(s.hp)], ['防禦', Math.round(s.df) + '%'], ['速度', Math.round(s.aspd) + '%'], ['爆擊', Math.round(s.cri) + '%'], ['閃避', Math.round(s.eva) + '%'], ['連擊', Math.round(s.cmb) + '%'], ['回復', Math.round(s.reg) + '%'], ['格擋', Math.round(s.blk) + '%']];
  openPop(`<div class="f16" style="text-align:center;margin-bottom:8px">戰力 ${pwN(power(h), 1)}（建議：${CELL_N[z][cellOf(z)]} ${pwN(zD(z))}）</div><div class="st9">${L.map(([a, b]) => `<span class="pb ns"><small>${a}</small><b>${b}</b></span>`).join('')}</div><div class="f14 mu" style="text-align:center;margin-top:8px">裝備、寶物、等級、年紀都會影響</div>`, '九種能力', '戰力'); }
function hexPop(h){ const km = S.day - h.born, ok = k => km >= HEX_REVEAL[k] || (k === 'H' && h.revealed) || (h.hexEarly || []).includes(k);
  openPop(`<div class="pb ofc mtb">${Object.keys(HEX).map(k => `<div><span>${HEX[k].n}</span><b>${ok(k) ? `${hexWord(k, h.hex[k])}：${h.hex[k] >= 60 ? HEX_TXT[k].hiE : h.hex[k] <= 40 ? HEX_TXT[k].loE : '兩種情況都可能'}` : `？（再相處 ${Math.max(1, HEX_REVEAL[k] - km)} 個月看得出來）`}</b></div>`).join('')}</div>
    <div class="pb ofc mtb">${(h.des || []).map((k, i) => `<div><span>在乎的事 ${i + 1}</span><b>${desKn(h, i) ? `${DESIRES[k].n}：${DES_FX[k] || DESIRES[k].d}` : i === 0 ? '？（許心願時會知道）' : '？（聊心事時會知道）'}</b></div>`).join('')}</div>`, '內在', '個性'); }
// ---------- 勇者 → 裝備與寶物：8 格只放圖示（外框照稀有度、強化等級＝外側下角金色小牌）；帶著的寶物 3 格；下面能力（v22.13 開發者 12/15「重複的拿掉」：鐵匠、寶物庫在上面「相關」那排） ----------
// v22.29（開發者 12/16「空的裝備點下去，卻發現無法打造，材料不夠」）：空格只有零件夠做時才寫「打造 ›」，回傳做得出來的那一區（先看打造頁預設那區，再從高往低找）；做不出來寫「缺零件」，點了照樣打開打造頁看還差什麼
function hgZ(h, s){ try { const sl = s === 'acc2' ? 'acc' : s; if (typeof CRAFT_SLOTS === 'undefined' || !CRAFT_SLOTS.includes(sl) || (sl === 'sub' && !subOf(h))) return -1;
  const top = Math.min(6, topZ()), d = Math.max(0, Math.min(top, bestSafeZone())), L = [d, ...[...Array(top + 1).keys()].reverse().filter(z => z !== d)];
  for (const z of L) if (!smLack(sl, z)) return z; } catch (e) {} return -1; }
function heroGearView(h){ if (hfOn()) return hfInView(h); const g = gearOf(h), slot = (s, side) => { const it = g[s]; return `<button class="pb ns ges ${side}" data-b="hg_s_${s}" style="${it ? `box-shadow:inset 0 0 0 3px ${ICOL[it.c].c}` : 'opacity:.55'}">${it ? gearImg(h, s, it, 40) : `<img src="${gearURL(icKey(h, s), null)}" width="40" height="40" style="image-rendering:pixelated;opacity:.35" alt="">${hgZ(h, s) >= 0 ? '<small class="gem">打造 ›</small>' : '<small class="gem" style="color:#9a8a7a">缺零件</small>'}`}${it && it.f ? `<b class="gef">+${it.f}</b>` : ''}</button>`; };
  const L = ['head', 'body', 'hand', 'foot'], R = ['w', 'sub', 'acc', 'acc2'].filter(s => s !== 'sub' || subOf(h));
  const ch = (h.charms || []).slice(0, CHARM_MAX);
  return `<div class="pb ns ofc gdoll"><div class="gcol">${L.map(s => slot(s, 'l')).join('')}</div><div class="gmid"><span class="gbig">${pimg(h)}</span><button class="pb ns gpw" data-b="hf_pw"><b>戰力 ${pwN(power(h), 1)}</b></button></div><div class="gcol">${R.map(s => slot(s, 'r')).join('')}</div></div>
    <div class="pb ns ofc gtrc"><div class="gtrh">帶著的寶物</div><div class="gtr">${[0, 1, 2].map(i => { const k = ch[i], T0 = k && TREASURES[k], lv = k && vault()[k] ? vault()[k].lv : 1; return T0 ? `<button class="pb ns gtc" data-b="hg_t_${k}" title="${esc(T0.n)}">${treIc(k, 2)}<b class="gtl">${lv} 級</b></button>` : `<button class="pb ns gtc e" data-b="hg_vault">＋</button>`; }).join('')}${(() => { const wk = typeof heroWant === 'function' ? heroWant(h) : null; return wk && TREASURES[wk] ? `<button class="pb ns gtw" data-b="hg_vault"><small>${esc(h.name)}想帶</small><span>${treIc(wk, 1)}<b>${esc(TREASURES[wk].n)}</b></span></button>` : ''; })()}</div></div>
    <div class="hf4 one"><button class="pb" data-b="hf_pw"><b>能力</b><small>九種能力 ›</small></button></div>`; }
// v19.91 定案草圖 03-02 右：點帶著的寶物跳小卡（等級、效果、帶了多久、勇者覺得；換一個、放回寶物庫）
function charmPop(h, k){ const T0 = TREASURES[k]; if (!T0) return; const e = vault()[k] || { lv:1, dup:0 }, at = (h.charmAt || {})[k], mo = at == null ? null : Math.max(0, S.day - at), inVil = !['mission', 'dying', 'camp'].includes(h.act) && heroMapRaw(h) === 'vil';   /* 12/16 開發者截圖「在家看書，卻沒辦法給勇者寶物」：打完怪回家 h.zone 有時還留著上次那區，改看他現在實際在不在村子 */
  const long = mo == null ? '之前就帶著了' : mo < 1 ? '還不到 1 個月' : `${mo >= 12 ? `${Math.floor(mo / 12)} 年 ` : ''}${mo % 12 ? `${mo % 12} 個月` : ''}`.trim(), feel = mo == null || mo >= 12 ? '用習慣了' : mo >= 3 ? '還不錯' : '還在習慣';
  ofPop(`<div class="chp"><span class="chpi">${treIc(k, 3)}</span><div class="mtb chpt">${[['等級', `${e.lv} 級${e.lv < 5 ? `（再 ${V_NEED[e.lv] - e.dup} 個升 ${e.lv + 1} 級）` : '（滿級）'}`], ['效果', `${T0.d}${e.lv > 1 ? `（+${(e.lv - 1) * 20}%）` : ''}`], ['帶了多久', long], [`${h.name}覺得`, feel]].map(([a, b]) => `<div><span>${esc(a)}</span><b>${esc(b)}</b></div>`).join('')}</div></div>
    <div class="f14 chpn">寶物是事務所的，借${esc(h.name)}帶；<br>拿走用很久的，${esc(h.name)}會有點不滿</div>
    <div class="bzbt chpb"><button class="pb au" data-of="treswap_${k}">換一個</button><button class="pb" data-of="treoff_${k}" ${inVil ? '' : 'disabled'}>放回寶物庫</button></div>${inVil ? '' : `<div class="f14 mu bzc">${esc(h.name)}在外面，回村子才能換</div>`}`, `寶物：${T0.n}`, '寶物'); }
// ---------- 勇者 → 人際：上面家人戀人、馬；下面認識的人 ----------
const affWord = n => n.role === 'rival' ? ['cr', '勁敵'] : n.aff >= 85 ? ['cp', '摯友'] : n.aff >= 65 ? ['cg', '好朋友'] : n.aff >= 40 ? ['cb', '朋友'] : ['mu', '認識'];
function heroPplView(h){ const mate = h.partner ? npc(h.partner) : null, hs = h.horse;
  const ppl = S.npcs.filter(n => n.alive && !n.gone && n.id !== h.partner && n.role !== 'fan2').sort((a, b) => b.aff - a.aff), top = ppl.slice(0, 7);
  return `<div class="hp2"><div class="pb ns ofc hpc"><small class="hph">家人・戀人</small>${mate ? `<div class="hpcr"><span class="hpa hpbig">${pimg(mate)}</span><div class="hpci"><b>${esc(mate.name)}</b><span class="pb ns etag ${h.married ? 'p' : 'r'}">${h.married ? '結婚了' : '交往中'}</span><small>${esc(mate.title || '')}</small></div></div>` : `<b class="hpno">還沒有</b>`}</div>
    <div class="pb ns ofc hpc"><small class="hph">${esc(h.name)}的馬</small>${hs ? `<div class="hpcr"><span class="hpa hpbig hph2">${IC('馬', 3)}</span><div class="hpci"><b>${esc(hs.name || '馬')}</b><span class="pb ns etag cb">${(hs.bond || 0) >= 100 ? '心意相通' : (hs.bond || 0) >= 50 ? '默契' : '還在熟悉'}</span><small>${hs.by === 'you' ? '你送的' : '自己買的'}</small></div></div>` : `<b class="hpno">還沒有馬</b>`}</div></div>
    <div class="pb ns ofc hpw"><div class="hph">認識的人</div><div class="hpg">${top.map(n => { const [c, t] = affWord(n); return `<button class="pb ns hpp" data-b="hp_n_${n.id}">${(n.sick || 0) > dk() ? '<i class="hpst">生病</i>' : ''}<span class="hpa">${pimg(n)}</span><small>${esc(n.name)}</small><span class="pb ns etag ${c}">${t}</span></button>`; }).join('')}${ppl.length > 7 ? `<button class="pb ns hpp more" data-b="hp_all"><small>還有</small><b>${ppl.length - 7} 人 ›</b></button>` : ''}</div></div>
    <div class="hf4 one"><button class="pb ns" data-b="hp_all"><b>全部 ${ppl.length} 人</b><small>照交情排 ›</small></button></div>`; }
// v19.93 定案草圖 03-03 中：點一個人跳小卡（交情四段、怎麼認識、最近、一起出任務、現在；約來交誼廳、看一起的照片）
const MET_TXT = { pupil:'事務所的徒弟', guild:'在公會接案時認識', mayor:'村長，一進村就認識了', merc:'在野外碰到的傭兵', merchant:'來村子做生意時認識', priest:'在神殿認識', reporter:'來採訪時認識', rival:'對手事務所的勇者', rival2:'對手事務所的勇者', smith:'常去鐵匠鋪認識的', tavern:'在酒館認識', villager:'村子裡的鄰居', fan:'崇拜勇者的小孩' };
function pplPop(h, id){ const n = npc(id); if (!n || !n.alive) return; const [c] = affWord(n), lv = [['mu', '認識'], ['cb', '朋友'], ['cg', '好朋友'], ['cp', '摯友']], sick = (n.sick || 0) > dk();
  const fc = typeof compFights === 'function' && compFights(n), team = n.dark || n.role === 'rival' || n.role === 'rival2' ? '不會一起去' : fc ? `會幫打（+${Math.round((n.pw || 0) * 100)}%）` : '會幫忙（照職業加一項能力）';
  const rec = sick ? '生病了' : n.treat != null ? `${Math.max(0, S.day - n.treat) < 1 ? '這個月' : `${S.day - n.treat} 個月前`}和${h.name}吃過飯` : '最近沒什麼往來';
  openPop(`<div class="pph"><span class="ppa">${pimg(n)}</span><div class="ppi"><small>${esc([n.title].filter(Boolean).join('・'))}</small><div class="ppl4">${c === 'cr' ? '<span class="pb ns etag cr on">勁敵</span>' : lv.map(([k, t]) => `<span class="pb ns etag ${k}${k === c ? ' on' : ''}">${t}</span>`).join('')}</div></div></div>
    <div class="mtb ppm">${[['怎麼認識', MET_TXT[n.role] || '在村子裡認識'], ['最近', rec], ['一起出任務', team], ['現在', sick ? `生病中，再 ${n.sick - dk()} 週` : '在村子裡']].map(([a, b]) => `<div><span>${a}</span><b>${esc(b)}</b></div>`).join('')}</div>
    <div class="bzbt ppb" style="grid-template-columns:1fr"><button class="pb" id="ppAlb">看一起的照片</button></div>`, n.name, '人際');
  { const ok = $('popOk'); if (ok) ok.remove(); } const ab = $('ppAlb'); if (ab) ab.onclick = () => { closeMission(); openSheet('hero', 'album'); }; }
// ---------- 勇者 → 相簿：像翻真的相簿，一頁 6 張 ----------
let ALBP = null;
const albWhen = d => `第 ${Math.floor(d / 12) + 1} 年 ${['冬', '冬', '春', '春', '春', '夏', '夏', '夏', '秋', '秋', '秋', '冬'][d % 12]}`;
const albList = h => (typeof albLoad === 'function' ? albLoad() : []).filter(p => (p.g === (h.gen || S.gen) || p.g2 === (h.gen || S.gen)) && (p.sc == null ? !(typeof DAILY_SHOT !== 'undefined' && DAILY_SHOT.includes(p.t)) : p.sc >= 3));   // v19.96：只顯示大事；舊照片沒記分數的，把日常照（DAILY_SHOT）藏起來
function albumView(h){ const L = albList(h), pages = Math.max(1, Math.ceil(L.length / 6)); if (ALBP == null || ALBP >= pages) ALBP = pages - 1;
  const pg = L.slice(ALBP * 6, ALBP * 6 + 6);
  return `<div class="pb ns ofc albg">${pg.map((p, i) => `<button class="pb ns alc" data-b="al_v_${ALBP * 6 + i}">${p.img ? `<img src="${p.img}" alt="">` : `<span class="alph">${pimg(h)}</span>`}<b>${esc(p.t || '')}</b><small>${albWhen(p.d || 0)}</small></button>`).join('') || `<div class="alnone">還沒有照片。重要的時刻會自己記下來</div>`}</div>
    <div class="alnav"><button class="pb ns" data-b="al_p" ${ALBP > 0 ? '' : 'disabled'}>‹</button><div><b>第 ${ALBP + 1} 頁 / 共 ${pages} 頁</b><small>共 ${L.length} 張・最新的在最後一頁</small></div><button class="pb ns" data-b="al_n" ${ALBP < pages - 1 ? '' : 'disabled'}>›</button></div>`; }
// v19.94 定案草圖 03-04 中：點一張放大（什麼時候、在哪、那時幾歲；跟勇者聊這件事、下一張）
function albPop(h, i){ const L = albList(h), p = L[i]; if (!p) return; const d = p.d || 0;
  openPop(`<div class="alpi">${p.img ? `<img src="${p.img}" alt="">` : pimg(h)}</div>
    <div class="mtb alpm">${[['什麼時候', `${albWhen(d)} ${d % 12 + 1} 月`], p.z ? ['在哪', p.z] : null, p.talk ? ['後來', `${h.name}跟你聊過這件事`] : null].filter(Boolean).map(([a, b]) => `<div><span>${esc(a)}</span><b>${esc(b)}</b></div>`).join('')}</div>
    <div class="bzbt alpb"><button class="pb au" id="alTalk" ${p.talk ? 'disabled' : ''}>跟${esc(h.name)}聊這件事</button><button class="pb" id="alNext">${i < L.length - 1 ? '下一張 ›' : '回第一張 ›'}</button></div>`, p.t || '照片', '相簿');
  { const ok = $('popOk'); if (ok) ok.remove(); }
  $('alNext').onclick = () => albPop(h, i < L.length - 1 ? i + 1 : 0);
  const tk = $('alTalk'); if (tk) tk.onclick = () => { p.talk = S.day; if (typeof albSave === 'function') albSave(); if (typeof adj === 'function') adj('mood', 2); if (typeof say === 'function') say(pickS([`「${p.t || '那時候'}」啊……好懷念`, '那時候真的好拚', '你還記得喔？我也記得', '下次也要一起拍'])); albPop(h, i); }; }
// ---------- 案子 → 委託：難度簡單綠、普通金、困難紅；強敵委託金框 ----------
// v20.07（定案草圖 04-01 甲）：委託小卡左上的圖：名字裡有那區的怪就畫那隻怪，沒有就用任務圖示
function qIcon(o, ag){ try { if (!ag && o.z >= 0 && typeof monPic === 'function' && MON_NAMES[o.z]) { const j = MON_NAMES[o.z].findIndex(m => (o.n || '').includes(m)); if (j >= 0) return monPic(o.z, j, /精英/.test(o.n || ''), 32); } } catch (e) {} return IC(ag ? '事務所' : '任務', 2); }
// v22.14（開發者 12/15「委託改的跟談案子一樣，多張小卡顯示」草圖甲＋「不用顯示你拿，顯示總金額」）：跟帶回來的案子同一個樣子：圖示＋名字一行，下面三格 難不難／要多久／報酬（總額）；（12/15「不用顯示難不難、要多久、報酬的小字」）格子上的小標題拿掉，只留內容
function q4Body(ic, n, sub, d, tt, timed, rw){ const di = d ? Math.min(2, d.i) : -1;   // v22.15（12/15「能更精簡嗎」→ 草圖 選單排版/草圖_委託小卡再精簡.png 選乙）：一行就好：圖示、名字、難不難、錢；要多久、地點點開才看（限時的多一個紅色「限時」）
  return `<div class="q4h" title="${esc(sub)}・${esc(tt)}"><span class="qsi">${ic}</span><div><b>${esc(n)}</b></div>${timed ? '<b class="q4t">限時</b>' : ''}<b class="q4d ${di < 0 ? 'q4n' : ['cg', '', 'cr'][di]}">${di < 0 ? '不用打' : ['簡單', '普通', '困難'][di]}</b><b class="q4r">${gIC(rw)}</b></div>`; }
function questListView(h){ if (typeof tmSweep === 'function') tmSweep(); cellTagAll();
  const all = QPZ ? S.offers.filter(o => o.post === QPZ).map(o => [o, false]) : [...S.offers.filter(o => !o.post).map(o => [o, false]), ...S.agTasks.map(o => [o, true])], want = (S.wantQ || []).map(x => x.o.id);
  const card = ([o, ag]) => { const d = o.D ? danger(ratio(h, o.D)) : null, tk = typeof tmKind === 'function' ? tmKind(o) : null, Z = o.z >= 0 ? ZONES[o.z] : null, hard = o.boss || o.boss2 || o.hard || (o.cell === 3 && /精英|強敵/.test(o.n));
    const src = ag ? ['事務所', 'qtg'] : o.post ? ['據點', 'qtp'] : hard ? ['強敵', 'qtr'] : ['公會', 'qtb'], rw = fmt(ag ? o.gold || 0 : o.reward ? earnG(o.reward) : o.gold || 0);   /* v22.83：照加成後的寫 */   // v19.27（K4-2a）：一張一行的長卡
    const loc = (ag ? '事務所・' : '') + (Z ? (o.cell != null ? CELL_N[o.z][o.cell] : Z.n) : '村子'), tt = misLen(h, o);   /* §F1-10 v23.07：原本寫「月」，單位其實是週 */
    return `<button class="pb ns qk qs4${hard ? ' hard' : ''}" ${ag ? `data-ag="${o.id}"` : `data-o="${o.id}"`}>${want.includes(o.id) ? `<span class="qkw">${esc(h.name)}想接</span>` : ''}${q4Body(qIcon(o, ag), (o.n || '').replace(/^[^：]*：/, hard && !/^強敵/.test(o.n || '') ? '強敵：' : ''), (ag ? '' : o.biz && o.bizK && BIZ[o.bizK] ? `${BIZ[o.bizK].n}給的・` /* v23.07（89-31）：跑業務帶回來的不寫公會板 */ : '公會板・') + loc, d, tt, tk === 'timed', rw)}</button>`; };   // v21.10（開發者 12/9「委託頁的任務文字介紹太多了」，草圖 H 甲）：兩行就好，細節點開看；限時才多一個紅牌子   // v21.07（評語 12，草圖 B）：第一行先講安不安全、你拿多少，細節放第二行
  if (QPZ && !S.offers.some(o => o.post === QPZ)) QPZ = 0;
  // v21.24（節-6，開發者 12/10「工作選單裡找不到跑業務帶回來的案子」，草圖 草圖_跑業務的案子放在可接的.png）：帶回來還沒決定的放最上面，金框＋誰給的、剩幾個月
  const bb = S.bizBack || [], bzCard = (e, i) => { const c = e.c, d = c.D ? danger(ratio(h, c.D)) : null, Z = c.z >= 0 ? ZONES[c.z] : null, loc = Z ? (c.cell != null ? CELL_N[c.z][c.cell] : Z.n) : '村子';
    return `<button class="pb ns qk qs4 qbz" data-bz="case_${i}">${q4Body(qIcon(c, !!c.ag), (c.n || '').replace(/^[^：]*：/, ''), `${BIZ[e.k].n}給的・剩 ${Math.max(0, e.until - S.day)} 個月決定`, d, misLen(h, c), false, fmt(c.ag ? c.gold || 0 : c.reward ? earnG(c.reward) : c.gold || 0))}</button>`; };
  const bzSec0 = !QPZ && bb.length ? `<div class="sec2 f16 qbzh">跑業務帶回來的・${bb.length} 件</div><div class="qkg qkg3">${bb.map(bzCard).join('')}</div>` : '';
  // v21.99（任務重排 編-4b 甲，開發者 12/15）：退休村民託付的事也當成一件委託列出來（不用打、不給錢、沒做不扣分；怎麼做照 bye.js 那套，點了告訴你去哪）
  const bt = !QPZ ? (S.byeT || []).filter(T => typeof byeTaskOn === 'function' ? byeTaskOn(T) : !T.ok) : [], byeCard = T => `<button class="pb ns qk qs2 qs3 qbz" data-bye="${esc(T.id + '|' + (T.rid || ''))}"><div class="qsh2"><span class="qsi">${IC('心願', 2)}</span><div><b>${esc(byeTaskN(T))}</b><small>${esc(byeTaskAt(T))}</small></div></div>
      <div class="qsf qsf2"><b class="qkw2 dn">不用打</b><span class="qmy">・${esc(T.n || '')}託付的</span></div></button>`;
  const bzSec = bzSec0 + (bt.length ? `<div class="sec2 f16 qbzh">答應別人的事・${bt.length} 件</div><div class="qkg qkg3">${bt.map(byeCard).join('')}</div>` : '') + (bzSec0 || bt.length ? '<div class="sec2 f16 qbzh">公會板</div>' : '');
  // v22.71（AI 試跑 v22.70 第 1 條，開發者 12/19「修」）：排進排程的委託從公會板拿掉後，委託頁只寫「目前沒有委託」，新手搞不清楚接成功了沒 → 公會板上面列「接好的」：他正在做的、排進排程還沒輪到的
  const mine = !QPZ ? [...((h.act === 'mission' || h.dayOut) /* v23.04（Duet v23.03 第 3 局）：晚上的工作、白天先去打怪時也列 */ && h.mission && !h.mission.rescue && !h.mission.favor ? [[h.mission, h.dayOut ? `晚上上工・白天先打怪` : typeof mPhase === 'function' && mPhase(h) === 'prep' && mKind(h.mission) !== 'night' ? `${h.name}今天要做・07:00 出發` : `${h.name}正在做`]] /* v22.83（AI 試跑 v22.80 第 44 步：在吃早餐卻寫正在做） */ : h.offMis && !h.mission ? [[h.offMis.o, h.visit > 0 ? '先放著，回來接著做' : h.bedDays > 0 ? '先放著，好了接著做' : '下週接著做']] : []), ...S.queue.filter(x => x.kind === 'offer' || x.kind === 'ag').map(x => [x, '排好了，輪到就去'])] : [],
    okCard = ([o, t]) => `<div class="pb ns qk qs4 qok"><div class="q4h"><span class="qsi">${qIcon(o, o.kind === 'ag')}</span><div><b>${esc((o.n || '').replace(/^[^：]*：/, ''))}</b></div><b class="q4ok">${esc(t)}</b></div></div>`,
    okSec = mine.length ? `<div class="sec2 f16 qbzh">接好的・${mine.length} 件</div><div class="qkg qkg3">${mine.slice(0, 2).map(okCard).join('')}${mine.length > 2 ? `<div class="f14 mu qokm">還有 ${mine.length - 2} 件${typeof featOn !== 'function' || featOn('sch') ? '，排程裡看得到' : ''}</div>` : ''}</div>${bzSec0 || bt.length ? '' : '<div class="sec2 f16 qbzh">公會板</div>'}` : '';
  const [pg, bar] = pager('qlist', all, 5);   /* v22.15（12/15 選乙）：一行一張，一頁 5 張 */   /* v21.10（12/9 依建議）：一頁 4 張，下面的素材收購才看得到 */   // v21.02（開發者 12/9 選甲）：一張一行、一頁 5 張翻頁
  return `<div class="smz qpz"><button class="pb ns${QPZ ? '' : ' g'}" data-pz="0">公會</button>${[...Array(zgOn('case') ? Math.min(6, topZ()) + 1 : 1).keys()].slice(1).map(z => { const on = S.offers.some(o => o.post === z); return `<button class="pb ns${QPZ === z ? ' g' : ''}" data-pz="${z}"${on ? '' : ' disabled'}>${OUTPOST_N[z]}</button>`; }).join('')}</div>
    ${okSec}${bzSec}<div class="qkg qkg3">${pg.map(card).join('') || `<div class="pb ofc f14 mu" style="text-align:center">${mine.length ? '公會板上的都接完了，有新的會再貼出來' : '目前沒有委託'}</div>`}</div>${bar}${typeof matReqView === 'function' && (typeof featOn !== 'function' || featOn('mreq')) /* v22.70：交出素材教學期間不列，開了才列（翻頁卡） */ ? matReqView(h, 1) : ''}`; }
let QPZ = 0;   // v19.16：委託頁看哪塊板（0＝公會）
const OUTPOST_N = ['', '獵人小屋', '綠洲營地', '礦工營地', '小漁港', '山屋', '前線堡壘'];
// ---------- 案子 → 排程：上面三種模式；一格＝一個月，條＝那段在做什麼（藍＝工作、綠＝休假、紫＝約定） ----------
// v21.10（開發者 12/9「本月排程跟方針有功能重複…要往下滑才看見」→ 甲 合成一頁；「只顯示那個任務的圖示就好，詳細內容展開才看的到」；草圖 G）
const SCH_IC = { slay:'戰力', escort:'商隊', rescue:'心願', probe:'問號', search:'素材', guard:'防具', boss:'危險' };
// v22.35（排程放到 10 件）：12 週放不下就左右翻頁，p＝第幾頁（0＝接下來 12 週、1＝第 13～24 週…），格子 c 是這頁的第幾格
function schedPages(h){ const eta = etaList(); let n = h.act === 'mission' ? Math.max(0, actWk(h)) : (h.bedDays || 0); S.queue.forEach((it, i) => { n = Math.max(n, eta[i] - dk() + Math.max(1, estDays(h, it))); }); return clamp(Math.ceil(n / 12), 1, 10); }
let SCHP = 0;
function schedCells(h, p = 0){ const eta = etaList(), mo0 = S.day % 12, w0 = wkOf(), o = p * 12,   /* v21.28：一格＝一週，一次看 12 週（三個月） */ cells = Array.from({ length:12 }, () => ({ t:'', c:'', i:null, ic:'', e:'', eic:'' }));
  const busy = h.act === 'mission' ? Math.max(0, actWk(h)) : (h.bedDays || 0);
  for (let c = o; c < Math.min(o + 12, busy); c++) Object.assign(cells[c - o], h.act === 'mission' && h.mission ? { t:h.mission.n.replace(/^[^：]*：/, ''), c:'w', ic:SCH_IC[typeof scnType === 'function' ? scnType(h.mission) : 'slay'] || '任務', now:1 } : { t:'養傷', c:'g', ic:'生病', now:1 });
  { const pl = parkLen(h), pa = parkAt(h); for (let c = Math.max(o, pa); c < Math.min(o + 12, pa + pl); c++) Object.assign(cells[c - o], { t:h.offMis.o.n.replace(/^[^：]*：/, ''), c:'w', ic:SCH_IC[scnType(h.offMis.o)] || '任務', now:1, park:1 }); }   // 先放著的那件
  S.queue.forEach((it, i) => { const st = eta[i] - dk(), en = st + Math.max(1, estDays(h, it)) - 1; for (let c = Math.max(o, st); c <= Math.min(o + 11, en); c++) Object.assign(cells[c - o], { t:it.kind === 'rest' ? '休假' : it.n.replace(/^[^：]*：/, ''), c:it.kind === 'rest' ? 'g' : 'w', i, ic:it.kind === 'rest' ? '休息' : it.kind === 'gate' ? '危險' /* v22.44 守門 */ : it.kind === 'ag' && !it.z && it.z !== 0 ? '事務所' : SCH_IC[typeof scnType === 'function' ? scnType(it) : 'slay'] || '任務' }); });
  const ev = (m, t, ic, y1) => { let c = ((m - mo0 + 12) % 12) * WK - w0; if (c < 0) { if (y1) return; c += 12 * WK; }   /* y1：只有今年有的（武鬥大會） */ c -= o; if (c < 0 || c > 11) return; if (!cells[c].e) Object.assign(cells[c], { e:t, eic:ic }); };
  ev(h.born % 12, `${h.name}的生日`, '心願'); ev(4, '賽馬大會', '馬'); ev(10, '拍賣會', '金幣'); if (S.tour && S.tour.y === curY()) { ev(6, '武鬥大會報名', '對手', 1); ev(8, '武鬥大會', '對手', 1); }
  (S.prom || []).filter(q => !q.st && (q.until - S.day) * WK - w0 < o + 12 && (o === 0 || (q.until - S.day) * WK - w0 >= o)).forEach(q => { const c = clamp((q.until - S.day) * WK - w0 - o, 0, 11); if (!cells[c].e) Object.assign(cells[c], { e:'約定：' + q.t, eic:'心願' }); if (!cells[c].c) cells[c].c = 'p'; });
  return cells; }
function schedView(h){ const np = schedPages(h); SCHP = clamp(SCHP, 0, np - 1); const p = SCHP, o = p * 12, cells = schedCells(h, p), mo0 = S.day % 12, pol = S.autonomy || 'ask', PN = { mine:'由我安排', ask:'先問我', free:'放手' }, PIC = { mine:'鎖', ask:'問號', free:'放手' };
  const zIc = i => i === 0 ? '休息' : ['草原', '森林', '荒地'][i - 1] || '危險', tz = topZ();
  const cal = cells.map((x, c0) => { const c = c0 + o, m = (mo0 + Math.floor((wkOf() + c) / WK)) % 12, wn = (wkOf() + c) % WK + 1, qi = x.i != null ? S.queue[x.i] : null, wait = qi && qi.by === 'hero' && !qi.agreed, pin = qi && qi.pin && (c0 === 0 || cells[c0 - 1].i !== x.i), ic = x.ic || x.eic;
    return `<button class="pb ns scl2${c === 0 ? ' now' : ''}${x.c ? ' ' + x.c : ''}${wait ? ' wt' : ''}" data-sc="${c}" aria-label="${m + 1} 月第 ${wn} 週${x.t ? '：' + esc(x.t) : ''}${pin ? '（你排到最前面的）' : ''}${x.e ? '：' + esc(x.e) : ''}"><small>${wn === 1 || c0 === 0 ? (m + 1) + '月' : ''}${wn}週</small>${ic ? IC(ic, 2) : ''}${wait ? '<i class="scw2">?</i>' : ''}${pin ? '<i class="scp2">先</i>' : ''}${whyArw(c)}</button>`; }).join('')
    + (np > 1 ? `<div class="pgbar scpg"><button class="pb ns" data-scp="-1" ${p <= 0 ? 'disabled' : ''}>‹</button><b>${p + 1} ／ ${np}</b><button class="pb ns" data-scp="1" ${p >= np - 1 ? 'disabled' : ''}>›</button></div>` : '');   /* v22.35：排到 10 件，12 週放不下就翻頁 */
  const zs = [-1, ...ZONES.slice(0, tz + 1).map((_, i) => i)];
  return `<div class="sch2"><div class="sec3">${p ? `第 ${o + 1}～${o + 12} 週` : '接下來 12 週'}・點一格看詳細、排休息或挑委託</div><div class="scal2">${cal}</div>
    <div class="sec3">方針</div><div class="prow"><b>自己接案</b><div class="pbs">${Object.keys(PN).map(k => `<button class="pb ns${pol === k ? ' g' : ''}" data-auto="${k}">${IC(PIC[k], 1)}${PN[k]}</button>`).join('')}</div></div>
    <div class="prow"><b>沒排程時</b><div class="pbs${zs.length > 3 ? ' one' : ''}">${zs.length > 3 ? `<button class="pb ns g" data-pzp="1">${IC(zIc(S.plan || 0), 1)}${(S.plan || 0) ? ZONES[S.plan - 1].n : '休息'}<small class="mu">　換地方 ›</small></button>` : zs.map(z => { const i = z + 1; return `<button class="pb ns${(S.plan || 0) === i ? ' g' : ''}" data-p="${i}">${IC(zIc(i), 1)}${z >= 0 ? ZONES[z].n : '休息'}</button>`; }).join('')}</div></div>${typeof otAllOn === 'function' && featOn('otx') ? (on => `<div class="prow"><b data-tipup="1"${TIPA('問號', '加班', '開著時，委託到傍晚還沒打完，他會留在野外吃晚餐、打到半夜，做完接著做下一件。體力不夠會喝體力藥水，喝多了會傷身。')}>加班${IC('問號', 2)}</b><div class="pbs two"><button class="pb ns${on ? '' : ' g'}" data-ota="0">${IC('休息', 1)}不加班</button><button class="pb ns${on ? ' g' : ''}" data-ota="1">${IC('月亮', 1)}要加班</button></div></div>`)(otAllOn()) : ''}</div>`; }   /* §夜-3 v23.07（方絢 12/21）：加班改成一個開關 */
// 地區多了（4 個以上），「沒排程時去哪」改成點了跳小窗選，排程頁才不會變長
function planPop(){ const h = H(), tz = topZ(), zIc = i => i === 0 ? '休息' : ['草原', '森林', '荒地'][i - 1] || '危險';
  openPop(`<div class="f14 mu" style="text-align:center;margin-bottom:8px">沒排程時，${esc(h.name)}每天去哪（${pron(h)}不一定會照做）</div><div class="qzs">${[-1, ...ZONES.slice(0, tz + 1).map((_, i) => i)].map(z => { const i = z + 1, d = z >= 0 ? danger(ratio(h, zD(z))) : null;
    return `<button class="pb qz${(S.plan || 0) === i ? ' g' : ''}" data-pp="${i}">${IC(zIc(i), 2)}<b>${z >= 0 ? ZONES[z].n : '休息'}</b><span>${d ? Array.from({ length:d.i + 1 }, () => IC('危險', 1)).join('') : IC('體力', 1)}</span></button>`; }).join('')}</div>`, '排程・沒排程時去哪', '排程', 0, 1);
  document.querySelectorAll('#mBox [data-pp]').forEach(b => b.onclick = () => { closeMission(); setPlan(+b.dataset.pp); }); }
function schedPop(c){ WHY_ARW = null; const h = H(), x = schedCells(h, Math.floor(c / 12))[c % 12], m = (S.day + Math.floor((wkOf() + c) / WK)) % 12 + 1, wn = (wkOf() + c) % WK + 1, it = x.i != null ? S.queue[x.i] : null, eta = etaList();
  let o = `<div style="text-align:center"><b class="f22">${m} 月第 ${wn} 週${c === 0 ? '（這週）' : ''}</b>`;
  if (it) { const late = !!(it.until && dkMo(eta[x.i]) > it.until), wait = it.by === 'hero' && !it.agreed;
    o += `<div class="f16" style="margin:6px 0 2px">${IC(x.ic, 2)} ${esc(it.n)}</div><div class="f14 mu">${it.kind === 'rest' ? '休假' : (it.z >= 0 && ZONES[it.z] ? ZONES[it.z].n + '・' : '') + '大約 ' + Math.max(1, estDays(h, it)) + ' 週'}${it.kind === 'rest' && it.wk != null ? '' : `・排在第 ${x.i + 1} 個`}${it.by === 'hero' ? `・${pron(h)}自己排的` : ''}</div>`
      + (it.kind === 'rest' && it.wk != null ? (() => { const c1 = Math.max(0, it.wk - dk()), m1 = (S.day + Math.floor((wkOf() + c1) / WK)) % 12 + 1, w1 = (wkOf() + c1) % WK + 1; return `<div class="f14 mu">你排在 ${m1} 月第 ${w1} 週${eta[x.i] > it.wk ? '，前面的還沒做完，會晚一點' : ''}</div>`; })()   /* §K5 v22.90（五局試玩：小窗寫「排在第 1 個／打算下一個做這件」，跟格子對不上） */
      : `<div class="f14 ${it.pin ? 'co' : 'mu'}">${it.pin ? '你排到最前面的，' + esc(h.name) + '會先做' : x.i === 0 ? esc(h.name) + '打算下一個做這件' : esc(h.name) + '照期限和接案先後自己排的順序'}</div>`)
      + (it.kind === 'gate' && typeof gateD === 'function' ? (P => `<div class="f14 ${P >= gateD(it.z) ? 'mu' : 'cr'}">建議戰力 ${pwN(gateD(it.z))}・${esc(h.name)}現在 ${pwN(P)}</div>`)(power(h)) + (h.hp < .7 || h.sta < 40 ? `<div class="f14 co">${pron(h)}要血量和體力夠了才會去，不夠先做下一件</div>` : '') : '')   /* v22.44 */
      + (late ? '<div class="f14 cr">會趕不上期限</div>' : it.until ? `<div class="f14 mu">${dueTxt(it.until)}</div>` : '') + (wait ? `<div class="f14 co">${esc(h.name)}在等你點頭</div>` : '')
      + `<div class="scpb">${it.kind === 'rest' && it.wk != null ? '' /* v22.88：指定週的休假不能插隊 */ : it.pin ? `<button class="pb qbtn" data-sq="unpin">${IC('放手', 2)}不用先做</button>` : `<button class="pb qbtn" data-sq="pin">${IC('往上', 2)}排到最前面</button>`}<button class="pb qbtn" data-sq="del">${IC('刪除', 2)}拿掉</button></div>`; }
  else if (x.t) o += `<div class="f16" style="margin:6px 0 2px">${IC(x.ic, 2)} ${esc(x.t)}</div><div class="f14 mu">${x.park ? '先放著，' + (h.visit > 0 ? pron(h) + '回來接著做' : h.bedDays > 0 ? pron(h) + '好了接著做' : '下週接著做') : x.c === 'w' ? `${esc(h.name)}正在做` : `${esc(h.name)}在休養`}</div>`;
  else o += `<div class="f16" style="margin:6px 0 2px">還空著</div><div class="scpb"><button class="pb qbtn" data-sq="rest" ${S.queue.length >= Q_MAX ? 'disabled' : ''}>${IC('休息', 2)}排休息</button><button class="pb qbtn" data-sq="pick">${IC('任務', 2)}挑委託</button></div>`;
  if (x.e) o += `<div class="f14" style="margin-top:8px">${IC(x.eic, 1)} ${esc(x.e)}</div>`;
  openPop(o + '</div>', '排程', '排程', 0, 1);
  document.querySelectorAll('#mBox [data-sq]').forEach(b => b.onclick = () => { const k = b.dataset.sq; closeMission();
    if (k === 'pick') { openSheet('quest', 'q'); return; }
    if (k === 'rest') { if (S.queue.length < Q_MAX) { S.queue.push({ id:Date.now(), kind:'rest', n:'休息', days:1, wk:dk() + c }); queueComment(); } renderAll(); return; }   // §K5 v22.88（Duet 薪酬試玩：點 3 月第 1 週排休息，卻排到 2 月第 3 週）：記住點的是哪一週，到那週才休
    if (it && S.queue.indexOf(it) >= 0) qDo(k, S.queue.indexOf(it)); }); }   // v22.35：排程會換順序，照點的那件找
// v21.01（開發者 12/8 一頁放完 ② 甲）：會越來越長的清單改左右翻頁，不上下滑。pager(名字, 清單, 一頁幾個) → [這頁的, 翻頁列]
const PG = {};
function pager(k, L, per){ const n = Math.max(1, Math.ceil(L.length / per)), p = PG[k] = Math.min(Math.max(0, PG[k] || 0), n - 1);
  return [L.slice(p * per, p * per + per), n > 1 ? `<div class="pgbar"><button class="pb ns" data-b="pg_${k}_-1" ${p <= 0 ? 'disabled' : ''}>‹</button><b>${p + 1} ／ ${n}</b><button class="pb ns" data-b="pg_${k}_1" ${p >= n - 1 ? 'disabled' : ''}>›</button></div>` : '']; }
function pageBtn(k){ const h = H(), p = k.split('_'), [a, b, c] = p;
  if (a === 'pg') { PG[b] = (PG[b] || 0) + (+c || 0); renderSheet(); return true; }
  if (k === 'jp_potcraft') { potCraftPop(); return true; }
  if (k === 'hf_wl') { WL_TAB = 0; wlPop(); return true; }   // v21.21（錢-4 甲）：錢包點進去看他的帳本   // v21.02：照顧用品的診所做藥水改跳小框
  if (a === 'jp') { openSheet(b, c); return true; }   // v21.01（開發者 12/8「若有相關則跳轉到那一個頁面」）：jp_面板_頁
  if (a === 'hf') { if (b === 'pw' || b === 'hex' || b === 'heart') { hfIn = { k:b, tab:sub.hero }; $('sheet').querySelector('.sb') && ($('sheet').querySelector('.sb').scrollTop = 0); renderSheet(); return true; } if (b === 'why') { whyGo(); return true; } if (b === 'back') { hfIn = null; renderSheet(); return true; } if (b === 'ttl') { sub.hero = 'life'; S.lifeT = 'ach'; renderSheet(); return true; } sub.hero = b; renderSheet(); return true; }
  if (a === 'hg') { if (b === 's') { if (!gearOf(h)[c] && typeof CRAFT_SLOTS !== 'undefined') { const sl = c === 'acc2' ? 'acc' : c; if (CRAFT_SLOTS.includes(sl) && (sl !== 'sub' || subOf(h))) { SM.tab = 'make'; SM.sl = sl; SM.add = null; { const z = hgZ(h, c); if (z >= 0) SM.z = z; } SM.ao = SM.od = false; openSheet('gear', 'smith'); smithMakePop(); } return true; } gearPop(c); return true; }   /* v22.11（快速跳轉 ⑤）：空格子直接去打造那一件 */ if (b === 'vault') { openSheet('office', 'vault'); return true; } if (b === 't') { charmPop(h, p.slice(2).join('_')); return true; } if (b === 'smith') { openSheet('gear', 'smith'); return true; } }
  if (a === 'hp') { if (b === 'n') { pplPop(h, k.slice(5)); return true; } if (b === 'all') { sub.hero = 'pplall'; renderSheet(); return true; } }
  if (a === 'pm') { if (b === 'all') { PROMALL = !PROMALL; renderSheet(); return true; } if (b === 'v') { promPop(+c); return true; } }
  if (a === 'al') { if (b === 'v') { albPop(h, +c); return true; } ALBP += b === 'n' ? 1 : -1; renderSheet(); return true; }
  return false; }
