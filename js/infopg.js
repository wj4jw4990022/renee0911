// §K總-19　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · infopg.js：人際、人情帳、案件簿（線索板、傳聞）、經紀人、上課、信箱列表、設定，都換成新選單的排法（方絢 1/2 10:57「可以」；草圖 專案資料夾 草圖/舊頁面第三批_0102/）
//   共用的排法在 js/npop.js（pgW、pgHd、pgLn、pgRo、pgTg）；按下去做什麼照舊在 ui.js、biz.js、story.js、hidden.js、mailbox.js
'use strict';
const ifW = html => `<div class="m10 pg0 ifp">${html}</div>`;   // 這幾頁自己的外框：樣式只管這裡，不動到別頁
// ---------- §K4-1d 身邊的人：一排兩個，畫交情條、寫再幾點；一頁 10 人，生病的好朋友固定排最前面 ----------
const ifCell = (at, pic, n, tg, mid, s, off) => { const t = at ? 'button' : 'div'; return `<${t} class="ifpc${off ? ' off' : ''}" ${at}><span class="fc">${pic}</span><span class="tx"><span class="tt"><b>${n}</b>${tg}</span>${mid}${s ? `<small>${s}</small>` : ''}</span></${t}>`; };
const IF_TC = { mu:'n', cb:'b', cg:'g', cp:'y', cr:'r' };
// 下一步：再幾點變什麼。沒有交情可以長的人（對手、暗處的人、徒弟…，gvCard 是空的）只寫身分
function ifNext(n){ if (!gvCard(n)) return null; const a = n.aff; if (n.role === 'elder' && a < 30) return [30, '一起出任務'];
  return a < 50 ? [50, '變朋友'] : a < 65 ? [65, '變好朋友'] : a < 80 ? [80, '變摯友'] : [0, '最熟了']; }
function ifPpl(n){ const [c, t] = affWord(n), sick = (n.sick || 0) > dk(), x = ifNext(n);
  return ifCell(`data-b="hp_n_${n.id}"`, pimg(n, sick ? 'sick' : 'normal'), esc(n.name), sick ? pgTg('生病', 'r') : pgTg(t, IF_TC[c] || 'n'), x ? npBar(x[0] ? n.aff / x[0] * 100 : 100) : '', x ? (x[0] ? `再 ${gvLeft(n, x[0])} ${x[1]}` : x[1]) : n.role === 'rival' ? '對手事務所的' : esc(n.title || '')); }
function heroPplView(h){ const mate = h.partner ? npc(h.partner) : null, hs = h.horse, wid = !mate && famNoLove(h) ? famWid(h) : null, wn = wid && npc(wid.id);
  const sk = sickFr(), ppl = S.npcs.concat(opMet()).filter(n => n.alive && !n.gone && n.id !== h.partner && n.role !== 'fan2').sort((a, b) => sk.includes(b) - sk.includes(a) || b.aff - a.aff);
  if (sk.some(n => n.sickSee !== n.sick) || CK.last !== 'hero/ppl') PG.ppl = 0;   // 選單的紅點就是指新生病的好朋友：打開一定先看到第一頁
  sk.forEach(n => { n.sickSee = n.sick; });
  const [L, bar] = pager('ppl', ppl, 10), last = ((PG.ppl || 0) + 1) * 10 >= ppl.length, gone = last ? S.npcs.filter(n => !n.alive).slice(-8) : [];
  const ms = mate && (mate.sick || 0) > dk();
  return ifW(pgHd(`家人・${esc(h.name)}的馬`) + `<div class="ifp2">${mate ? ifCell(`data-b="hp_n_${mate.id}"`, pimg(mate, ms ? 'sick' : 'normal'), esc(mate.name), ms ? pgTg('生病', 'r') : pgTg(h.married ? '結婚了' : '交往中', 'y'), '', kinLine(h) || esc(mate.title || ''))
      : wid && wid.n ? ifCell('', wn ? pimg(wn) : IC('人際', 2, 1), esc(wid.n), pgTg('過世了'), '', kinLine(h)) : ifCell('', IC('人際', 2, 1), '家人・戀人', '', '', '還沒有', 1)}${
      hs ? ifCell('', hsImg(hsFix(hs), 1.5), esc(hs.name || '馬'), (hs.bond || 0) >= 100 ? pgTg('心意相通', 'y') : (hs.bond || 0) >= 50 ? pgTg('默契', 'b') : pgTg('還在熟悉'), '', `${hs.coat}・${hs.by === 'you' ? '你送的' : '自己買的'}`) : ifCell('', IC('馬', 2, 1), '馬', '', '', '還沒有馬', 1)}</div>`
    + pgHd(`認識的人 ${ppl.length}`, '<small>照交情排</small>') + `<div class="ifp2">${L.map(ifPpl).join('')}</div>` + bar
    + (gone.length ? npCd(npRw([['已經不在', gone.map(n => `${esc(n.name)}（${relWord(n)}）`).join('、')]])) : '')); }

// ---------- §K4-1e 人情帳：一件一行，右邊寫多少錢、剩多久；快到期的紅色 ----------
function ledgerView(h){ const al = S.npcs.filter(n => n.alive), owe = al.filter(n => n.owe), fav = S.queue.filter(it => it.favor), sick = al.filter(n => (n.sick || 0) > dk() && n.aff >= 35), comps = al.filter(canComp), helped = (h.mem || []).filter(m => m.k === 'helped').slice(-5).reverse();
  const ln = (n, s, r, tg) => pgLn(`data-b="hp_n_${n.id}"`, { pic:pimg(n), n:esc(n.name), s, r, tg }), mo = (d, c) => pgTg(d > 0 ? `剩 ${d} 個月` : '這個月到期', d <= 1 ? 'r' : c), grp = (t, L) => L.length ? pgHd(t) + L.join('') : '';
  const out = grp(`欠${esc(h.name)}錢`, owe.map(n => ln(n, '還沒還', gIC(n.owe.g), mo(n.owe.due - S.day, 'n'))))
    + grp('答應幫忙', fav.map(it => { const n = npc(it.favor), t = esc(it.n.replace(/^幫/, '').replace(new RegExp('^' + ((n || {}).name || '@@')), '')), tg = mo(it.until - S.day, 'y'); return n && n.alive ? pgLn(`data-b="hp_n_${n.id}"`, { pic:pimg(n), n:esc(n.name), s:t, tg }) : pgLn('', { pic:IC('幫忙', 2), n:t, tg }); }))
    + grp('生病中', sick.map(n => ln(n, relWord(n), '', pgTg(`再 ${n.sick - dk()} 週好`, 'r'))))
    + grp('可以一起出任務', comps.map(n => { const c = compCost(n); return ln(n, c ? '傭兵・要付錢' : '不用錢', c ? gIC(c) : '', pgTg(compFights(n) ? `戰力 +${Math.round(n.pw * 100)}%` : esc(compBuffTxt(n)), 'g')); }))
    + (helped.length ? pgHd(`${esc(h.name)}幫過的人`) + npCd(npRw(helped.map(m => [ym(m.d), esc(m.n)]))) : '');
  return ifW(out || npCd('<b class="ifno">目前沒有人情往來</b>')); }

// ---------- §K4-2d 線索板：進行中的排最上面，畫走到第幾章；還不能接的收成一張，寫為什麼 ----------
function clueView(){ const X = CLUE.map(([k, n, ch]) => { const s = stS(k), D = STORY[k], l = bzLock(k), seen = s.ch || s.on || (s.ends || []).length, nc = s.bk ? s.bk.c || 0 : s.ch;   /* §故-2-3-演：結尾還沒演，先不亮燈、不寫結局 */
    const done = nc >= D.ch.length, wait = s.bk || s.op || s.dq, go = s.ch || s.on /* 這一代開始了；名字看過（上一代走完）不算 */, g = wait || go && !done ? 0 : done ? 1 : l ? 3 : 2;
    const [tg, tc] = wait ? ['在等你', 'y'] : done ? [`結局：${ST_END[k][s.end]}`, 'g'] : s.on ? ['委託來了', 'y'] : s.ch ? [`第 ${s.ch + 1} 章等待中`, 'b'] : ['', ''];
    return { k, n, ch, l, g, seen, nc, tg, tc, hot:wait ? 0 : s.on ? 1 : 2 }; });
  const row = x => `<button class="pgln${x.hot < 2 ? ' hard' : ''}" data-bz="clue_${x.k}"><i class="pgpc">${facImg(x.k, 32)}</i><span><b>${x.seen ? esc(x.n) : '？？？'}</b><small>${BIZ[x.k].n}</small><span class="ifch">${Array.from({ length:x.ch }, (_, i) => `<i class="${i < x.nc ? 'on' : x.g === 0 && i === x.nc ? 'nw' : ''}"></i>`).join('')}</span></span><em>${x.tg ? `<u class="pgtgs">${pgTg(x.tg, x.tc)}</u>` : ''}</em></button>`;
  const G = i => X.filter(x => x.g === i), sec = (t, L) => L.length ? pgHd(t) + L.map(row).join('') : '', off = G(3);
  return ifW((stAll6() ? pgRo('data-bz="clueall"', IC('代表作', 3), '把線索拼起來', '六件事都走完了', pgAr, 'yel') : '') + sec('在進行的', G(0).sort((a, b) => a.hot - b.hot)) + sec('走完了', G(1)) + sec('還沒開始', G(2))
    + (off.length ? pgHd('還不能接') + `<div class="npcd iflk">${off.map(x => `<button data-bz="clue_${x.k}">${facImg(x.k, 26, 1)}<b>${BIZ[x.k].n}</b><small>${x.l.replace(/^第/, '事務所升到第')}</small>${pgAr}</button>`).join('')}</div>` : '')); }
// 點開一條線索：證物一排五格，下面各章照順序打勾，最後是謝禮和看過的結局
const ifCh = (c, i, n, s) => `<div class="ifst ${c}"><i>${i}</i><span><b>${n}</b><small>${npT(s)}</small></span></div>`;
const ifEv = (evs, n) => `<div class="ifev">${Array.from({ length:n }, (_, i) => evs[i] ? `<span><i class="on">${stImg(evs[i], 36)}</i><small>${esc(evs[i])}</small></span>` : '<span><i>？</i><small>還沒有</small></span>').join('')}</div>`;

// ---------- §K4-2e 傳聞：一件一張；還沒解開的在上面，解開的在下面 ----------
function hidView(){ const D = hidS(), ok = E => !!D[E.id].done, L = HID.filter(E => D[E.id] && (D[E.id].k || D[E.id].done)).sort((a, b) => ok(a) - ok(b)); S.hidSeen = hidSig();
  if (!L.length) return ifW(npCd('<div class="ifhr"><b>還沒聽到什麼傳聞</b><small>多在村子裡走走，聽大家說話</small></div>'));
  const [LP, bar] = pager('hid', L, 4), card = E => { const d = D[E.id], T = HID_TIP[E.id];
    return npCd(d.done ? `<div class="ifhr"><span class="h"><b>${esc(E.n)}</b>${pgTg('解開了', 'g')}</span><small>你選了「${esc(hidNm(E.opts[d.pick]))}」</small></div>`
      : `<div class="ifhr"><span class="h"><b>？？？</b>${pgTg(`${esc(d.by || '有人')}說的`)}</span><small>${esc(E.hint)}</small>${!T ? '' : hidTipOk(E.id) ? `<button class="go" onclick="hidTip('${E.id}')">今晚提一句：「${T[1]}」</button>` : `<small class="why">${S.hidTip === dk() ? '今天已經提過了' : hidWait(E.id) || '他今晚已經有安排了，明天收工前再提'}</small>`}</div>`); };
  const a = LP.filter(E => !ok(E)), b = LP.filter(ok);
  return ifW((a.length ? pgHd('還沒解開') + a.map(card).join('') : '') + (b.length ? pgHd('解開了') + b.map(card).join('') : '') + bar); }

// ---------- 經-4 我的資料：說話風格、能力、馬、跟誰熟全部攤在一頁 ----------
function agentView(){ agS(); const row = k => { const [lv, xp] = S.ag[k], n = agXpNeed(lv); return `<div class="ifab"><b>${AGN[k]} ${lv} 級</b>${npBar(lv >= 10 ? 100 : xp / n * 100)}<small>${lv >= 10 ? '最高了' : lv >= 7 ? '去做才會長' : `再 ${Math.max(1, Math.ceil(n - xp))} 升級`}</small></div>`; };
  const fam = ['guild', 'vil', 'mer', 'out'].filter(k => !topZ() || zgOn(k === 'out' ? 'case' : k) || !['mer', 'out'].includes(k)) /* §K0-3 */.filter(k => !bzLock(k) || bzS(k).v) /* 還沒開始往來的不列（方絢 1/2） */;
  return ifW(npCd(`<div class="ifme"><i><canvas id="agcv" width="72" height="72"></canvas></i><span><b>${esc(agName())}</b><small>${esc(S.agRace)}・以前當過${esc(S.agWas)}</small><small>帶過 ${S.gen} 位勇者・第 ${Math.floor(S.day / 12) + 1} 年</small></span></div>`)
    + pgHd('說話風格', '<small>只影響你說話的口氣</small>') + pgSg(Object.keys(AG_VOICE).map(k => [`data-bz="voice_${k}"`, AG_VOICE[k], agVoice() === k]))
    + pgHd('你的能力') + npCd(AG_K4.map(row).join(''))
    + pgHd('你的馬') + agHorseCard()
    + pgHd(`<span class="pgq"${TIPA('問號', '跟誰熟', '多去找他們會越來越熟：生疏 → 熟面孔 → 熟悉 → 老交情。越熟，越容易聽到高等級的案子。很久沒去，會慢慢變淡。')}>跟誰熟 ${IC('問號', 2)}</span>`, '<small>點了去找他</small>') + `<div class="iff4">${fam.map(k => { const f = famLv(bzS(k).v); return `<button data-bz="famgo_${k}">${facImg(k, 32)}<small>${k === 'out' ? '據點' : BIZ[k].n}</small>${pgTg(FAM_N[f], ['n', 'b', 'g', 'y'][f])}</button>`; }).join('')}</div>`); }
// 上課：列表只寫誰教什麼、練到哪；時間、學費在點進去的小窗（方絢 12/28「字跑版」，cards.js classPop）
const IF_CLS = { ren:'人際', yan:'說明書', spd:'地圖' };
function classView(){ agS(); const o = S.agOut;
  return ifW((o && o.k === 'class' ? pgRo('', IC('說明書', 3), `你在上課：${AG_CLASS[o.sk]}`, `還要 ${dayTxt(Math.max(0, o.back - bzNow()))}，${bzAt(o.back)} 回來`, '', 'yel') : '')
    + AG_K4.map(k => { const [lv, xp] = S.ag[k]; return `<button class="npcd ifcl" data-bz="cls_${k}"><i class="pgpc">${IC(IF_CLS[k] || '說話', 2)}</i><span><b>${AGN[k]} ${lv} 級</b>${npBar(lv >= 10 ? 100 : xp / agXpNeed(lv) * 100)}<small>${AG_CLASS[k]}</small></span>${pgAr}</button>`; }).join('')); }

// ---------- §K2-12 信箱的列表：一封一行，鑽石幾顆、剩幾天在右邊，剩不到 3 天紅色 ----------
function mlView(){ const gift = SS('gift'), L = mlList(gift); if (!L.length) return ifW(npCd(`<div class="ifem">${mlImg('open', 2)}<b>${gift ? '現在沒有禮物' : '現在沒有公告'}</b></div>`));
  return ifW(L.map(l => { const got = l.gift && mlGot(l), dead = l.gift && mlDead(l), nw = mlTodo(l);
    return pgLn(`data-mlb="${esc(l.id)}"`, { c:got || dead ? 'off' : '', pic:mlImg(nw ? 'shut' : 'open', 1.6), n:esc(l.title), s:l.gift ? '' : mlDay(l.a), r:l.gift && !got && !dead ? gemIC(l.n) : '', tg:got ? pgTg('領過了') : dead ? pgTg('過期了') : l.gift ? pgTg(mlLeft(l), l.z - tNow() < 3 * 864e5 ? 'r' : 'n') : nw ? pgTg('新', 'y') : '' }); }).join('')); }

// ---------- §K4-4 設定：名字旁邊放問號，右邊是按鈕；按下去做什麼在 ui.js renderSheet ----------
function setView(h){ const cr = cloud.remote, newer = cr && (cr.at || 0) > (S.lastSave || 0) + 5 * 60000 && (cr.gen !== S.gen || cr.day !== S.day), cok = cloud.state === 'ok', P = pron(h);
  const li = (t, r, tip) => `<div class="ifsr"><b${tip ? ` class="tp"${TIPA('問號', t, tip)}` : ''}>${t}${tip ? IC('問號', 2) : ''}</b>${r}</div>`;
  const seg = (L, cur, at) => `<span class="sg${L.length > 3 ? ' n4' : ''}">${L.map(([v, t]) => `<button class="${cur === v ? 'on' : ''}" ${at}="${v}">${t}</button>`).join('')}</span>`, tgl = (on, at) => `<button class="stg2${on ? ' on' : ''}" ${at}="1" aria-label="開關"><i></i></button>`, bt = (id, t, c = '', dis) => `<button class="bt ${c}" id="${id}" ${dis ? 'disabled' : ''}>${t}</button>`;
  if (SS('set')) { const st = newer ? '還沒存到雲端' : cok ? (cloud.at ? `雲端 ${new Date(cloud.at).toLocaleTimeString('zh-TW', { hour:'2-digit', minute:'2-digit', hour12:false })} 存好了` : '雲端連上了') : cloud.state === 'connecting' ? '雲端連線中' : '只存在這台裝置';
    return ifW((newer ? npCd(`<div class="ifhr"><b class="cr">雲端有比較新的進度</b><small>第 ${cr.gen} 代「${esc(cr.name || '')}」，${ym(cr.day || 0)}。載入會蓋掉這台裝置的</small><button class="go" id="bCloud">載入雲端的進度</button></div>`) : '')
      + pgRo('', IC('歷代', 3), `第 ${S.gen} 代・${esc(h.name)}${['dead', 'retired', 'left'].includes(h.act) ? '（已結束）' : ''}`, `${ym(S.day)}・${st}`, `<button id="bSaveNow">${newer ? '存這台的' : '現在存'}</button>`)
      + pgHd('遊戲') + npCd(li('速度', seg([[1, '×1'], [3, '×3'], [10, '×10']], S.speed, 'data-spd'), '×1：一個白天黑夜是一週，四週一個月；一個月約現實 8～9 分鐘（睡覺時加快）')
        + li('看選單時', seg([[0, '照走'], [1, '放慢'], [2, '停住']], pref.sl ?? 1, 'data-sl'), '打開下方選單時，時間照常走、放慢成 1/4，或先停住')
        + li('新手教學', tgl(S.tut && S.tut.on, 'data-tut'), `碰到新東西時${P}會教你按哪裡；關掉之後隨時可以再打開`)
        + li('月結卡', tgl(!S.mcQuiet, 'data-mcq'), '每個月結束時跳一張小卡：收入和支出、他這個月做了什麼。關掉就只在「事務所 › 收支」看')
        + li('大事自己播', tgl(pref.auto !== 0, 'data-auto'), '開著：頭上的「！」5 秒沒點就自己開演，話也一句接一句自己播，輪到你選才停下來等。關掉：每句都等你點')
        + li('他會關心你玩多久', tgl(pref.care !== 0, 'data-care'), '問你這次能待多久、玩久了勸你休息。關掉就都不說')
        + li('暫停', tgl(S.paused, 'data-stop'), `暫停時${P}不會過日子。關掉遊戲、切到別的畫面，時間也會停住，回來接著同一刻`), 'ifsl')
      + pgHd('顯示和聲音') + npCd(li('字的大小', seg([[0, '中'], [1, '大']], pref.fz, 'data-fz'), '影響選單和對話') + li('飄字', tgl(pref.fx, 'data-fx'), '說話後在地圖上顯示數值和表情')
        + li('音效', tgl(pref.snd !== 0, 'data-snd'), '按按鈕、打怪、拿到錢時的聲音。手機切成靜音也會聽不到') + li('音樂', tgl(pref.mus !== 0, 'data-mus'), '背景音樂：在村子一首、出門打怪一首')
        + (pref.snd !== 0 || pref.mus !== 0 ? li('音量', seg([[0, '小'], [1, '中'], [2, '大']], pref.sv ?? 1, 'data-sv')) : ''), 'ifsl')); }   /* §K總-10 v22.91 音效 */
  let ar = null; try { ar = JSON.parse(localStorage.getItem(ARCH_KEY) || 'null'); } catch (e) {} const has = ar && ar.js, inApp = window.matchMedia && (matchMedia('(display-mode: standalone)').matches || navigator.standalone);
  return ifW(pgHd('存檔') + npCd(li('搬家', bt('bExp', '匯出') + bt('bImpShow', '匯入'), '匯出會得到一串文字，到別的裝置按「匯入」貼上即可')
      + `<div class="ifsv"><small id="saveMsg"></small><textarea id="saveTxt" rows="2" style="display:none" aria-label="存檔文字"></textarea><div id="saveBtns" style="display:none"><button class="go" id="bCopy">複製</button><button class="rd" id="bImp">確定匯入</button></div></div>`
      + li('清除前的進度', has ? bt('bArch', archArm ? '確定？' : '還原', archArm ? 'rd' : '') : '<button class="bt" disabled>沒有</button>', has ? `改版清除舊紀錄時先收起來的：第 ${ar.gen || 1} 代「${ar.name}」，${ym(ar.day || 0)}。找回會取代現在這一局（現在這一局會先放進備份）` : '目前沒有收起來的舊進度'), 'ifsl')
    + pgHd('App') + npCd(li('加到主畫面', inApp ? pgTg('正在用', 'g') : `<button class="bt"${TIPA('問號', '加到主畫面', 'iPhone：Safari 下方「分享」→「加入主畫面」。Android：Chrome 右上「⋮」→「加到主畫面」')}>怎麼加</button>`, inApp ? '正在用 App 模式玩：有網路時每次打開都會拿最新版' : '')
      + li('通知', PUSH_URL ? tgl(pref.push, 'data-push') : pgTg('還沒開通'), '每天固定時間提醒你回來看看（那天玩過就不提醒）。iPhone 要從主畫面的 App 打開才能開')
      + (pref.push && PUSH_URL ? li('每天提醒', seg([['', '不要'], ['12:00', '12 點'], ['20:00', '20 點'], ['22:00', '22 點']], pref.daily ?? '20:00', 'data-pd')) : '') + (pushMsg ? `<small class="ifpm">${esc(pushMsg)}</small>` : '')
      + (devShow ? li('載入最新版', bt('bReload', '更新'), '改完遊戲推上去後，按這裡立刻換新版（會先存檔）') : ''), 'ifsl')
    + (typeof DUETLS !== 'undefined' ? pgHd('數據') + npCd(li('後台數據', bt('bStats', '打開'), '遊戲自己記的數字：每週的狀態，還有畫面順不順（卡頓）。只存在這台裝置') + li('卡頓測試', tgl(!!(typeof LSW !== 'undefined' && LSW.ui), 'data-lsw'), '畫面左邊會寫現在一秒幾格，點它有四個開關，變慢時一個一個按。每個 12 秒後自己恢復'), 'ifsl') : '')   // §K-順-8：只有試玩版的設定頁有（方絢 12/31；DUETLS 只有試玩版有，tools/duet/duet0.js）
    + (devShow ? pgHd('開發者') + npCd(li('開發者試用', bt('bDev', '打開'), '看各地區的畫面（每條路線四層都打開），可以拖曳、放大縮小；不會改存檔'), 'ifsl') : '')   // v19.77
    + `<button class="ifrs${resetArm ? ' arm' : ''}" id="bReset">${resetArm ? '再按一次：全部刪除重來' : '重新開始'}</button>${resetArm && S.gem && S.gem.b ? '<div class="npnt ifrw cr">用鑽石買的東西也會一起不見</div>' : ''}${stVerT()}`); }
