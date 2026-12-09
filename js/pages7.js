// 勇者經紀人 · pages7.js：v19.8 勇者 5 頁、案子的委託和排程（K4-1b 第三版、K4-1c、K4-1d 甲、K4-1e 甲、K4-2a 甲、K4-2b 甲）
'use strict';
const sq10 = (v, c) => `<span class="sq10">${Array.from({ length:10 }, (_, i) => `<i class="${i < Math.round(v / 10) ? 'on' : ''}" style="${i < Math.round(v / 10) ? `background:${c}` : ''}"></i>`).join('')}</span>`;
// ---------- 勇者 → 檔案：一個畫面放完，細節點了跳小卡；框裡的字置中 ----------
function heroFileView(h){ if (hfOn()) return hfInView(h); const need = typeof expNeed === 'function' ? expNeed(h.lv) : 100, yrs = Math.floor((S.day - (h.joined ?? h.born)) / 12) + 1, km = S.day - h.born;
  const okHex = k => km >= HEX_REVEAL[k] || (k === 'H' && h.revealed) || (h.hexEarly || []).includes(k), seen = Object.keys(HEX).filter(okHex).length;
  const titles = Object.keys(S.ach || {}).length, hurt = h.bedDays > 0 ? `養傷中（還要 ${h.bedDays} 個月）` : h.health < 50 ? '身體不太好' : '沒事', scar = (h.perks || []).filter(p => PERKS[p] && PERKS[p].bad).map(p => PERKS[p].n);
  const w = h.wish ? `${h.wish.n}${typeof h.wish.t === 'number' ? `（${Math.min(h.wish.p || 0, h.wish.t)}／${h.wish.t}）` : ''}` : '還沒有';
  const goal = h.revealed ? `其實是：${GOALS[h.goal].n}` : `${h.name}說：${GOALS[h.said || h.goal].n}`;
  return `<div class="pb ns ofc hf1"><span class="hfav">${pimg(h)}</span><div class="hfm"><div class="hfn"><b class="f22">${esc(h.name)}</b><span class="num s">${IC('金幣', 1)}<b>${fmt(h.wallet)}</b></span></div>${h.title ? `<span class="pb ns hft">${esc(h.title)}</span>` : ''}<small>人類・${esc(jobName(h))}・Lv ${h.lv}・${Math.floor(h.age)} 歲・第 ${yrs} 年</small>${sq10(clamp(h.exp / need * 100, 0, 100), '#4a78c0').replace('sq10', 'sq10 hfx')}</div></div>
    <div class="pb ns ofc hf2"><div><button class="pb ns hfgo" data-b="jp_gear_pot"><div class="hfr"><span>體力</span>${sq10(h.sta, '#3c8c46')}</div><div class="hfr"><span>健康</span>${sq10(h.health, '#4a6a8a')}</div></button><div class="hfr"><span>傷病</span><b>${hurt}${scar.length ? `（舊傷：${scar.join('、')}）` : ''}</b></div></div><div class="hfl"><small>最近</small><b>${h.stress >= 40 ? stressTxt(h) : moodTxt(h)}</b></div></div>
    <div class="pb ns ofc hf3">${[[`${h.name}怎麼看你`, trustTxt(h).replace(h.name, '')], ['心願', w], ['個性', `${TRAITS[h.trait].n}（主）・${TRAITS[h.trait2].n}（副）`], ['人生目標', goal], ['特點', (h.perks || []).filter(p => PERKS[p] && !PERKS[p].bad).map(p => PERKS[p].n).join('・') || '沒有']].map(([a, b]) => `<div><span>${esc(a)}</span><b>${esc(b)}</b></div>`).join('')}</div>
    <div class="hf4 hf4q"><button class="pb ns" data-b="hf_pw"><b>戰力 ${fmt(Math.round(power(h)))}</b><small>九種能力 ›</small></button><button class="pb ns" data-b="hf_hex"><b>內在 ${seen}/6</b><small>看出來的 ›</small></button><button class="pb ns" data-b="hf_heart"><b>心裡話 ${hlKnown(h)}/4</b><small>他說過的 ›</small></button><button class="pb ns" data-b="hf_ttl"><b>稱號 ${titles}</b><small>全部稱號 ›</small></button></div>`; }   // v19.87：照定案草圖 03-01，拿掉下面照顧／生平／寶物一排（寶物在「裝備與寶物」、生平從「稱號」進、照顧在神殿診所）
// v20.44（開發者 12/7 選甲）：九種能力、內在改在勇者頁裡面打開（不另外跳視窗），上面「‹ 返回」回原本那頁；換分頁或關掉選單就收起來
let hfIn = null;
const hfOn = () => !!hfIn && hfIn.tab === sub.hero;
function hfInView(h){ const back = `<button class="pb ns" data-b="hf_back" style="align-self:flex-start;margin-bottom:10px;padding:4px 14px">‹ 返回${hfIn.tab === 'gear' ? '裝備' : '檔案'}</button>`, row = L => `<div class="pb ns ofc hf3">${L.map(([a, b]) => `<div><span>${esc(a)}</span><b>${b}</b></div>`).join('')}</div>`;
  if (hfIn.k === 'heart') return `<div style="display:flex;flex-direction:column">${back}${hlFileRows(h, row)}</div>`;   // v21.02（I2-互，開發者 12/9 選乙）：心裡話一頁
  if (hfIn.k === 'pw') { const s = hStats(h), z = h.zone >= 0 ? h.zone : bestSafeZone(), col = (t, L) => `<div class="pb ns ofc pw2c"><b class="pw2h">${t}</b>${L.map(([a, b]) => `<div class="pw2r"><span>${a}</span><b>${b}</b></div>`).join('')}</div>`;   // v21.01（開發者 12/8 選甲）：返回和戰力同一排；進攻、防守左右兩欄
    return `<div style="display:flex;flex-direction:column"><div class="pb ns ofc pw2t"><button class="pb ns" data-b="hf_back">‹ 返回</button><b class="f22">戰力 ${fmt(Math.round(power(h)))}</b><small class="mu">在 ${CELL_N[z][cellOf(z)]} ${fmt(Math.round(zD(z)))}</small></div>
      <div class="pw2">${col('進攻', [['攻擊', Math.round(s.atk)], ['速度', Math.round(s.aspd) + '%'], ['爆擊', Math.round(s.cri) + '%'], ['連擊', Math.round(s.cmb) + '%']])}${col('防守', [['血量', Math.round(s.hp)], ['防禦', Math.round(s.df) + '%'], ['閃避', Math.round(s.eva) + '%'], ['格擋', Math.round(s.blk) + '%'], ['回復', Math.round(s.reg) + '%']])}</div>
      <div class="f14 mu" style="text-align:center">裝備、寶物、等級、年紀都會影響</div></div>`; }
  const km = S.day - h.born, ok = k => km >= HEX_REVEAL[k] || (k === 'H' && h.revealed) || (h.hexEarly || []).includes(k);
  return `<div style="display:flex;flex-direction:column">${back}<b class="f14" style="margin:0 2px 4px">看出來的</b>${row(Object.keys(HEX).map(k => [HEX[k].n, esc(ok(k) ? `${hexWord(k, h.hex[k])}：${h.hex[k] >= 60 ? HEX_TXT[k].hiE : h.hex[k] <= 40 ? HEX_TXT[k].loE : '兩種情況都可能'}` : `？（再相處 ${Math.max(1, HEX_REVEAL[k] - km)} 個月看得出來）`)]))}
    <b class="f14" style="margin:0 2px 4px">在乎的事</b>${row((h.des || []).map((k, i) => [`在乎的事 ${i + 1}`, esc(desKn(h, i) ? `${DESIRES[k].n}：${DES_FX[k] || DESIRES[k].d}` : i === 0 ? '？（許心願時會知道）' : '？（聊心事時會知道）')]))}</div>`; }
// v21.02（I2-互 ④）：檔案「他跟你說過的事」——聊心事第 2～5 層聊到的，一條一條記；還沒聊到寫「？」
const hlKnown = h => { const F = h.heartF || {}; return ['worry', 'care', 'goal'].filter(k => F[k]).length + ((F.pastL || []).length ? 1 : 0); };
function hlFileRows(h, row){ const F = h.heartF || {}, q = n => `？（信任 ${HL_TR[n]} 以後，聊心事聊得到）`;
  const L = [['最近在煩', F.worry ? esc(F.worry.t) : q(2)], ['在乎的事', F.care ? esc(F.care.t.replace(/^在乎的事：/, '')) : q(3)], ['真正想過的', F.goal ? esc(F.goal.t.replace(/^真正想過的人生：/, '')) : q(4)], ['往事', (F.pastL || []).length ? F.pastL.map(esc).join('<br>') : q(5)]];
  return `<b class="f14" style="margin:0 2px 4px">他跟你說過的事（聊心事時記下來）</b>${row(L)}`; }
function statsPop(h){ const s = hStats(h), z = h.zone >= 0 ? h.zone : bestSafeZone();
  const L = [['攻擊', Math.round(s.atk)], ['血量', Math.round(s.hp)], ['防禦', Math.round(s.df) + '%'], ['速度', Math.round(s.aspd) + '%'], ['爆擊', Math.round(s.cri) + '%'], ['閃避', Math.round(s.eva) + '%'], ['連擊', Math.round(s.cmb) + '%'], ['回復', Math.round(s.reg) + '%'], ['格擋', Math.round(s.blk) + '%']];
  openPop(`<div class="f16" style="text-align:center;margin-bottom:8px">戰力 ${fmt(Math.round(power(h)))}（建議：${CELL_N[z][cellOf(z)]} ${fmt(Math.round(zD(z)))}）</div><div class="st9">${L.map(([a, b]) => `<span class="pb ns"><small>${a}</small><b>${b}</b></span>`).join('')}</div><div class="f14 mu" style="text-align:center;margin-top:8px">裝備、寶物、等級、年紀都會影響</div>`, '九種能力', '戰力'); }
function hexPop(h){ const km = S.day - h.born, ok = k => km >= HEX_REVEAL[k] || (k === 'H' && h.revealed) || (h.hexEarly || []).includes(k);
  openPop(`<div class="pb ofc mtb">${Object.keys(HEX).map(k => `<div><span>${HEX[k].n}</span><b>${ok(k) ? `${hexWord(k, h.hex[k])}：${h.hex[k] >= 60 ? HEX_TXT[k].hiE : h.hex[k] <= 40 ? HEX_TXT[k].loE : '兩種情況都可能'}` : `？（再相處 ${Math.max(1, HEX_REVEAL[k] - km)} 個月看得出來）`}</b></div>`).join('')}</div>
    <div class="pb ofc mtb">${(h.des || []).map((k, i) => `<div><span>在乎的事 ${i + 1}</span><b>${desKn(h, i) ? `${DESIRES[k].n}：${DES_FX[k] || DESIRES[k].d}` : i === 0 ? '？（許心願時會知道）' : '？（聊心事時會知道）'}</b></div>`).join('')}</div>`, '內在', '個性'); }
// ---------- 勇者 → 裝備與寶物：8 格只放圖示（外框照稀有度、強化等級＝外側下角金色小牌）；帶著的寶物 3 格；下面鐵匠、寶物庫、能力 ----------
function heroGearView(h){ if (hfOn()) return hfInView(h); const g = gearOf(h), slot = (s, side) => { const it = g[s]; return `<button class="pb ns ges ${side}" data-b="hg_s_${s}" style="${it ? `box-shadow:inset 0 0 0 3px ${ICOL[it.c].c}` : 'opacity:.55'}">${it ? gearImg(h, s, it, 40) : `<img src="${gearURL(icKey(h, s), null)}" width="40" height="40" style="image-rendering:pixelated;opacity:.35" alt="">`}${it && it.f ? `<b class="gef">+${it.f}</b>` : ''}</button>`; };
  const L = ['head', 'body', 'hand', 'foot'], R = ['w', 'sub', 'acc', 'acc2'].filter(s => s !== 'sub' || subOf(h));
  const ch = (h.charms || []).slice(0, CHARM_MAX);
  return `<div class="pb ns ofc gdoll"><div class="gcol">${L.map(s => slot(s, 'l')).join('')}</div><div class="gmid"><span class="gbig">${pimg(h)}</span><button class="pb ns gpw" data-b="hf_pw"><b>戰力 ${fmt(Math.round(power(h)))}</b></button></div><div class="gcol">${R.map(s => slot(s, 'r')).join('')}</div></div>
    <div class="pb ns ofc gtrc"><div class="gtrh">帶著的寶物</div><div class="gtr">${[0, 1, 2].map(i => { const k = ch[i], T0 = k && TREASURES[k], lv = k && vault()[k] ? vault()[k].lv : 1; return T0 ? `<button class="pb ns gtc" data-b="hg_t_${k}" title="${esc(T0.n)}">${treIc(k, 2)}<b class="gtl">${lv} 級</b></button>` : `<button class="pb ns gtc e" data-b="hg_vault">＋</button>`; }).join('')}${(() => { const wk = typeof heroWant === 'function' ? heroWant(h) : null; return wk && TREASURES[wk] ? `<button class="pb ns gtw" data-b="hg_vault"><small>${esc(h.name)}想帶</small><span>${treIc(wk, 1)}<b>${esc(TREASURES[wk].n)}</b></span></button>` : ''; })()}</div></div>
    <div class="hf4"><button class="pb" data-b="hg_smith"><b>鐵匠</b><small>強化・打造 ›</small></button><button class="pb" data-b="hg_vault"><b>寶物庫</b><small>換寶物 ›</small></button><button class="pb" data-b="hf_pw"><b>能力</b><small>九種能力 ›</small></button></div>`; }
// v19.91 定案草圖 03-02 右：點帶著的寶物跳小卡（等級、效果、帶了多久、勇者覺得；換一個、放回寶物庫）
function charmPop(h, k){ const T0 = TREASURES[k]; if (!T0) return; const e = vault()[k] || { lv:1, dup:0 }, at = (h.charmAt || {})[k], mo = at == null ? null : Math.max(0, S.day - at), inVil = !['mission', 'dying'].includes(h.act) && !(h.zone >= 0);
  const long = mo == null ? '之前就帶著了' : mo < 1 ? '還不到 1 個月' : `${mo >= 12 ? `${Math.floor(mo / 12)} 年 ` : ''}${mo % 12 ? `${mo % 12} 個月` : ''}`.trim(), feel = mo == null || mo >= 12 ? '用習慣了' : mo >= 3 ? '還不錯' : '還在習慣';
  ofPop(`<div class="chp"><span class="chpi">${treIc(k, 3)}</span><div class="mtb chpt">${[['等級', `${e.lv} 級${e.lv < 5 ? `（再 ${V_NEED[e.lv] - e.dup} 個升 ${e.lv + 1} 級）` : '（滿級）'}`], ['效果', `${T0.d}${e.lv > 1 ? `（+${(e.lv - 1) * 20}%）` : ''}`], ['帶了多久', long], [`${h.name}覺得`, feel]].map(([a, b]) => `<div><span>${esc(a)}</span><b>${esc(b)}</b></div>`).join('')}</div></div>
    <div class="f14 chpn">寶物是事務所的，借${esc(h.name)}帶；<br>拿走用很久的，${esc(h.name)}會有點不滿</div>
    <div class="bzbt chpb"><button class="pb au" data-of="treswap_${k}">換一個</button><button class="pb" data-of="treoff_${k}" ${inVil ? '' : 'disabled'}>放回寶物庫</button></div>${inVil ? '' : `<div class="f14 mu bzc">${esc(h.name)}在外面，回村子才能換</div>`}`, `寶物：${T0.n}`, '寶物'); }
// ---------- 勇者 → 人際：上面家人戀人、馬；下面認識的人 ----------
const affWord = n => n.role === 'rival' ? ['cr', '勁敵'] : n.aff >= 85 ? ['cp', '摯友'] : n.aff >= 65 ? ['cg', '好朋友'] : n.aff >= 40 ? ['cb', '朋友'] : ['mu', '認識'];
function heroPplView(h){ const mate = h.partner ? npc(h.partner) : null, hs = h.horse;
  const ppl = S.npcs.filter(n => n.alive && !n.gone && n.id !== h.partner && n.role !== 'fan2').sort((a, b) => b.aff - a.aff), top = ppl.slice(0, 7);
  return `<div class="hp2"><div class="pb ns ofc hpc"><small class="hph">家人・戀人</small>${mate ? `<div class="hpcr"><span class="hpa hpbig">${pimg(mate)}</span><div class="hpci"><b>${esc(mate.name)}</b><span class="pb ns etag ${h.married ? 'p' : 'r'}">${h.married ? '結婚了' : '交往中'}</span><small>${esc(mate.title || '')}</small></div></div>` : `<b class="hpno">還沒有</b>`}</div>
    <div class="pb ns ofc hpc"><small class="hph">${esc(h.name)}的馬</small>${hs ? `<div class="hpcr"><span class="hpa hpbig hph2">${IC('商隊', 3)}</span><div class="hpci"><b>${esc(hs.name || '馬')}</b><span class="pb ns etag cb">${(hs.bond || 0) >= 100 ? '心意相通' : (hs.bond || 0) >= 50 ? '默契' : '還在熟悉'}</span><small>${hs.age != null ? `${Math.floor(hs.age)} 歲・` : ''}${hs.by === 'you' ? '你送的' : '自己買的'}</small></div></div>` : `<b class="hpno">還沒有馬</b>`}</div></div>
    <div class="pb ns ofc hpw"><div class="hph">認識的人</div><div class="hpg">${top.map(n => { const [c, t] = affWord(n); return `<button class="pb ns hpp" data-b="hp_n_${n.id}">${(n.sick || 0) > S.day ? '<i class="hpst">生病</i>' : ''}<span class="hpa">${pimg(n)}</span><small>${esc(n.name)}</small><span class="pb ns etag ${c}">${t}</span></button>`; }).join('')}${ppl.length > 7 ? `<button class="pb ns hpp more" data-b="hp_all"><small>還有</small><b>${ppl.length - 7} 人 ›</b></button>` : ''}</div></div>
    <div class="hf4 two"><button class="pb ns" data-b="hp_all"><b>全部 ${ppl.length} 人</b><small>照交情排 ›</small></button><button class="pb ns" disabled><b>約朋友來</b><small>交誼廳 2 級起 ›</small></button></div>`; }
// v19.93 定案草圖 03-03 中：點一個人跳小卡（交情四段、怎麼認識、最近、一起出任務、現在；約來交誼廳、看一起的照片）
const MET_TXT = { guild:'在公會接案時認識', mayor:'村長，一進村就認識了', merc:'在野外碰到的傭兵', merchant:'來村子做生意時認識', priest:'在神殿認識', reporter:'來採訪時認識', rival:'對手事務所的勇者', rival2:'對手事務所的勇者', smith:'常去鐵匠鋪認識的', tavern:'在酒館認識', villager:'村子裡的鄰居', fan:'崇拜勇者的小孩' };
function pplPop(h, id){ const n = npc(id); if (!n || !n.alive) return; const [c] = affWord(n), lv = [['mu', '認識'], ['cb', '朋友'], ['cg', '好朋友'], ['cp', '摯友']], sick = (n.sick || 0) > S.day;
  const fc = typeof compFights === 'function' && compFights(n), team = n.dark || n.role === 'rival' || n.role === 'rival2' ? '不會一起去' : fc ? `會幫打（+${Math.round((n.pw || 0) * 100)}%）` : '會幫忙（照職業加一項能力）';
  const rec = sick ? '生病了' : n.treat != null ? `${Math.max(0, S.day - n.treat) < 1 ? '這個月' : `${S.day - n.treat} 個月前`}和${h.name}吃過飯` : '最近沒什麼往來';
  openPop(`<div class="pph"><span class="ppa">${pimg(n)}</span><div class="ppi"><small>${esc([n.title, `${Math.floor(n.age || 30)} 歲`].filter(Boolean).join('・'))}</small><div class="ppl4">${c === 'cr' ? '<span class="pb ns etag cr on">勁敵</span>' : lv.map(([k, t]) => `<span class="pb ns etag ${k}${k === c ? ' on' : ''}">${t}</span>`).join('')}</div></div></div>
    <div class="mtb ppm">${[['怎麼認識', MET_TXT[n.role] || '在村子裡認識'], ['最近', rec], ['一起出任務', team], ['現在', sick ? `生病中，再 ${n.sick - S.day} 天` : '在村子裡']].map(([a, b]) => `<div><span>${a}</span><b>${esc(b)}</b></div>`).join('')}</div>
    <div class="bzbt ppb"><button class="pb au" disabled>約來交誼廳</button><button class="pb" id="ppAlb">看一起的照片</button></div><div class="f14 mu bzc">交誼廳 2 級起才能約</div>`, n.name, '人際');
  { const ok = $('popOk'); if (ok) ok.remove(); } const ab = $('ppAlb'); if (ab) ab.onclick = () => { closeMission(); openSheet('hero', 'album'); }; }
// ---------- 勇者 → 相簿：像翻真的相簿，一頁 6 張 ----------
let ALBP = null;
const albWhen = d => `第 ${Math.floor(d / 12) + 1} 年 ${['冬', '冬', '春', '春', '春', '夏', '夏', '夏', '秋', '秋', '秋', '冬'][d % 12]}`;
const albList = h => (typeof albLoad === 'function' ? albLoad() : []).filter(p => p.g === (h.gen || S.gen) && (p.sc == null ? !(typeof DAILY_SHOT !== 'undefined' && DAILY_SHOT.includes(p.t)) : p.sc >= 3));   // v19.96：只顯示大事；舊照片沒記分數的，把日常照（DAILY_SHOT）藏起來
function albumView(h){ const L = albList(h), pages = Math.max(1, Math.ceil(L.length / 6)); if (ALBP == null || ALBP >= pages) ALBP = pages - 1;
  const pg = L.slice(ALBP * 6, ALBP * 6 + 6);
  return `<div class="pb ns ofc albg">${pg.map((p, i) => `<button class="pb ns alc" data-b="al_v_${ALBP * 6 + i}">${p.img ? `<img src="${p.img}" alt="">` : `<span class="alph">${pimg(h)}</span>`}<b>${esc(p.t || '')}</b><small>${albWhen(p.d || 0)}</small></button>`).join('') || `<div class="alnone">還沒有照片。重要的時刻會自己記下來</div>`}</div>
    <div class="alnav"><button class="pb ns" data-b="al_p" ${ALBP > 0 ? '' : 'disabled'}>‹</button><div><b>第 ${ALBP + 1} 頁 / 共 ${pages} 頁</b><small>共 ${L.length} 張・最新的在最後一頁</small></div><button class="pb ns" data-b="al_n" ${ALBP < pages - 1 ? '' : 'disabled'}>›</button></div>`; }
// v19.94 定案草圖 03-04 中：點一張放大（什麼時候、在哪、那時幾歲；跟勇者聊這件事、下一張）
function albPop(h, i){ const L = albList(h), p = L[i]; if (!p) return; const d = p.d || 0;
  openPop(`<div class="alpi">${p.img ? `<img src="${p.img}" alt="">` : pimg(h)}</div>
    <div class="mtb alpm">${[['什麼時候', `${albWhen(d)} ${d % 12 + 1} 月`], p.z ? ['在哪', p.z] : null, [`${h.name}那時`, `${p.age != null ? p.age : '?'} 歲`], p.talk ? ['後來', `${h.name}跟你聊過這件事`] : null].filter(Boolean).map(([a, b]) => `<div><span>${esc(a)}</span><b>${esc(b)}</b></div>`).join('')}</div>
    <div class="bzbt alpb"><button class="pb au" id="alTalk" ${p.talk ? 'disabled' : ''}>跟${esc(h.name)}聊這件事</button><button class="pb" id="alNext">${i < L.length - 1 ? '下一張 ›' : '回第一張 ›'}</button></div>`, p.t || '照片', '相簿');
  { const ok = $('popOk'); if (ok) ok.remove(); }
  $('alNext').onclick = () => albPop(h, i < L.length - 1 ? i + 1 : 0);
  const tk = $('alTalk'); if (tk) tk.onclick = () => { p.talk = S.day; if (typeof albSave === 'function') albSave(); if (typeof adj === 'function') adj('mood', 2); if (typeof say === 'function') say(pickS([`「${p.t || '那時候'}」啊……好懷念`, '那時候真的好拚', '你還記得喔？我也記得', '下次也要一起拍'])); albPop(h, i); }; }
// ---------- 案子 → 委託：難度簡單綠、普通金、困難紅；強敵委託金框 ----------
// v20.07（定案草圖 04-01 甲）：委託小卡左上的圖：名字裡有那區的怪就畫那隻怪，沒有就用任務圖示
function qIcon(o, ag){ try { if (!ag && o.z >= 0 && typeof monPic === 'function' && MON_NAMES[o.z]) { const j = MON_NAMES[o.z].findIndex(m => (o.n || '').includes(m)); if (j >= 0) return monPic(o.z, j, /精英/.test(o.n || ''), 32); } } catch (e) {} return IC(ag ? '事務所' : '任務', 2); }
function questListView(h){ if (typeof tmSweep === 'function') tmSweep(); cellTagAll();
  const all = QPZ ? S.offers.filter(o => o.post === QPZ).map(o => [o, false]) : [...S.offers.filter(o => !o.post).map(o => [o, false]), ...S.agTasks.map(o => [o, true])], want = (S.wantQ || []).map(x => x.o.id);
  const card = ([o, ag]) => { const d = o.D ? danger(ratio(h, o.D)) : null, tk = typeof tmKind === 'function' ? tmKind(o) : null, Z = o.z >= 0 ? ZONES[o.z] : null, hard = o.boss || o.boss2 || o.hard || (o.cell === 3 && /精英|強敵/.test(o.n));
    const src = ag ? ['事務所', 'qtg'] : o.post ? ['據點', 'qtp'] : hard ? ['強敵', 'qtr'] : ['公會', 'qtb'], rw = fmt(ag ? o.gold || 0 : o.reward || o.gold || 0);   // v19.27（K4-2a）：一張一行的長卡
    const loc = (ag ? '事務所・' : '') + (Z ? (o.cell != null ? CELL_N[o.z][o.cell] : Z.n) : '村子'), tt = tk === 'timed' ? `限時 ${Math.max(1, o.days || 1)} 月` : tk === 'open' ? '不限時' : `約 ${Math.max(1, o.days || 1)} 月`;
    return `<button class="pb ns qk qs2 qs3${hard ? ' hard' : ''}" ${ag ? `data-ag="${o.id}"` : `data-o="${o.id}"`}>${want.includes(o.id) ? `<span class="qkw">${esc(h.name)}想接</span>` : ''}
      <div class="qsh2"><span class="qsi">${qIcon(o, ag)}</span><div><b>${esc((o.n || '').replace(/^[^：]*：/, hard && !/^強敵/.test(o.n || '') ? '強敵：' : ''))}</b><small>${esc(loc)}</small></div></div>
      <div class="qsf qsf2"><b class="qkw2 d${d ? d.i : 'n'}">${d ? ['打得贏', '有點風險', '很危險'][d.i] : '不用打'}</b><span class="qmy">・你分到 <b>${fmt(Math.round(ag ? o.gold || 0 : (o.reward || o.gold || 0) * (o.biz ? .7 : .5)))} 金</b></span></div>
      <div class="qsd f14 mu">${tt}${o.D ? `・建議 ${fmt(Math.round(o.D))}・${esc(h.name)} ${fmt(Math.round(power(h)))}` : ''}${ag ? '' : `・總報酬 ${rw}`}</div></button>`; };   // v21.07（評語 12，草圖 B）：第一行先講安不安全、你拿多少，細節放第二行
  if (QPZ && !S.offers.some(o => o.post === QPZ)) QPZ = 0;
  const [pg, bar] = pager('qlist', all, 5);   // v21.02（開發者 12/9 選甲）：一張一行、一頁 5 張翻頁
  return `<div class="smz qpz"><button class="pb ns${QPZ ? '' : ' g'}" data-pz="0">公會</button>${[...Array(Math.min(6, topZ()) + 1).keys()].slice(1).map(z => { const on = S.offers.some(o => o.post === z); return `<button class="pb ns${QPZ === z ? ' g' : ''}" data-pz="${z}"${on ? '' : ' disabled'}>${OUTPOST_N[z]}</button>`; }).join('')}</div>
    <small class="mu qnote">每月換新・你幫接五五分・${esc(h.name)}自己接事務所拿三成五</small>
    <div class="qkg qkg3">${pg.map(card).join('') || '<div class="pb ofc f14 mu" style="text-align:center">目前沒有委託</div>'}</div>${bar}${typeof matReqView === 'function' ? matReqView(h, 1) : ''}`; }
let QPZ = 0;   // v19.16：委託頁看哪塊板（0＝公會）
const OUTPOST_N = ['', '獵人小屋', '綠洲營地', '礦工營地', '小漁港', '山屋', '前線堡壘'];
// ---------- 案子 → 排程：上面三種模式；一格＝一個月，條＝那段在做什麼（藍＝工作、綠＝休假、紫＝約定） ----------
function schedView(h, acts){ const pol = S.autonomy || 'ask', PN = { mine:'由我安排', ask:'先問我', free:'放手' }, PD = { mine:`由我安排：${h.name}不會自己接案`, ask:`先問我：${h.name}想接的會先來問你，你點頭才去`, free:`放手：${h.name}自己決定接什麼` };
  const eta = etaList(), mo0 = S.day % 12, cells = Array.from({ length:12 }, () => ({ t:'', c:'', i:null, ic:'' }));
  const busy = h.act === 'mission' ? Math.max(0, h.actDays) : (h.bedDays || 0);
  for (let c = 0; c < Math.min(12, busy); c++) Object.assign(cells[c], { t:h.act === 'mission' && h.mission ? h.mission.n.replace(/^[^：]*：/, '') : '養傷', c:h.act === 'mission' ? 'w' : 'g' });
  S.queue.forEach((it, i) => { const st = eta[i] - S.day, en = st + Math.max(1, estDays(h, it)) - 1; for (let c = Math.max(0, st); c <= Math.min(11, en); c++) Object.assign(cells[c], { t:it.kind === 'rest' ? '休假' : it.n.replace(/^[^：]*：/, ''), c:it.kind === 'rest' ? 'g' : 'w', i }); });
  const ev = (m, t, ic) => { const c = (m - mo0 + 12) % 12; if (!cells[c].t) Object.assign(cells[c], { t, ic }); else if (!cells[c].ic) cells[c].ic = ic; };
  ev(h.born % 12, `${h.name}的生日`, '心願'); ev(4, '賽馬大會', '商隊'); ev(10, '拍賣會', '金幣'); if (S.tour && S.tour.y === curY()) { ev(6, '武鬥大會報名', '對手'); ev(8, '武鬥大會', '對手'); }
  (S.prom || []).filter(p => !p.st && p.until - S.day < 12).forEach(p => { const c = clamp(p.until - S.day, 0, 11); if (!cells[c].t) Object.assign(cells[c], { t:'約定：' + p.t.slice(0, 6), c:'p' }); else cells[c].c = cells[c].c || 'p'; });
  const sea = m => ['冬', '冬', '春', '春', '春', '夏', '夏', '夏', '秋', '秋', '秋', '冬'][m];
  return `<div class="smt scmode">${Object.keys(PN).map(k => `<button class="pb ns${pol === k ? ' g' : ''}" data-auto="${k}">${PN[k]}</button>`).join('')}</div><div class="f14 mu scnote" style="text-align:center;margin-bottom:8px">${PD[pol]}</div>
    <div class="scal">${cells.map((x, c) => { const m = (mo0 + c) % 12, wait = x.i != null && S.queue[x.i] && S.queue[x.i].by === 'hero' && !S.queue[x.i].agreed;
      return `<button class="pb ns scl s-${'春夏秋冬'.indexOf(sea(m))}${c === 0 ? ' now' : ''}${qSel === x.i && x.i != null ? ' sel' : ''}" data-qs="${x.i != null ? x.i : c === 0 ? 'none' : 'add'}">${c === 0 ? '<span class="scn">現在</span>' : ''}${wait ? '<span class="scw">等你點頭</span>' : ''}<small>${sea(m)} ${m + 1} 月</small>${x.ic ? IC(x.ic, 2) : ''}<b>${esc(x.t || '')}</b>${x.c ? `<i class="scb ${x.c}"></i>` : ''}</button>`; }).join('')}</div>
    <div class="f14 mu scnote" style="text-align:center">藍＝${esc(h.name)}的工作　綠＝休假　紫＝約定　點空的月份排休息或挑委託</div>${acts}`; }
// v21.01（開發者 12/8 一頁放完 ② 甲）：會越來越長的清單改左右翻頁，不上下滑。pager(名字, 清單, 一頁幾個) → [這頁的, 翻頁列]
const PG = {};
function pager(k, L, per){ const n = Math.max(1, Math.ceil(L.length / per)), p = PG[k] = Math.min(Math.max(0, PG[k] || 0), n - 1);
  return [L.slice(p * per, p * per + per), n > 1 ? `<div class="pgbar"><button class="pb ns" data-b="pg_${k}_-1" ${p <= 0 ? 'disabled' : ''}>‹</button><b>${p + 1} ／ ${n}</b><button class="pb ns" data-b="pg_${k}_1" ${p >= n - 1 ? 'disabled' : ''}>›</button></div>` : '']; }
function pageBtn(k){ const h = H(), p = k.split('_'), [a, b, c] = p;
  if (a === 'pg') { PG[b] = (PG[b] || 0) + (+c || 0); renderSheet(); return true; }
  if (k === 'jp_potcraft') { potCraftPop(); return true; }   // v21.02：照顧用品的診所做藥水改跳小框
  if (a === 'jp') { openSheet(b, c); return true; }   // v21.01（開發者 12/8「若有相關則跳轉到那一個頁面」）：jp_面板_頁
  if (a === 'hf') { if (b === 'pw' || b === 'hex' || b === 'heart') { hfIn = { k:b, tab:sub.hero }; $('sheet').querySelector('.sb') && ($('sheet').querySelector('.sb').scrollTop = 0); renderSheet(); return true; } if (b === 'back') { hfIn = null; renderSheet(); return true; } if (b === 'ttl') { sub.hero = 'life'; S.lifeT = 'ach'; renderSheet(); return true; } sub.hero = b; renderSheet(); return true; }
  if (a === 'hg') { if (b === 's') { gearPop(c); return true; } if (b === 'vault') { openSheet('office', 'vault'); return true; } if (b === 't') { charmPop(h, p.slice(2).join('_')); return true; } if (b === 'smith') { openSheet('gear', 'smith'); return true; } }
  if (a === 'hp') { if (b === 'n') { pplPop(h, k.slice(5)); return true; } if (b === 'all') { sub.hero = 'pplall'; renderSheet(); return true; } }
  if (a === 'pm') { if (b === 'all') { PROMALL = !PROMALL; renderSheet(); return true; } if (b === 'v') { promPop(+c); return true; } }
  if (a === 'al') { if (b === 'v') { albPop(h, +c); return true; } ALBP += b === 'n' ? 1 : -1; renderSheet(); return true; }
  return false; }
