// §K總-2 §K4　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · cards.js：v22.17 全部介面改成「業務」那種小卡，一張一張往下選
//   開發者 12/15「我目前最喜歡的介面模樣是「業務」裏面的多張小卡逐步顯示的概念，我想要全部的介面都跟他一樣」
//   草圖 `草圖_三頁改成業務小卡.png`，開發者選「三頁一起連其他頁全做」。
//   做法：選單每一頁先只放一排大小卡（左圖、名字、一行小字、右邊小牌子、›）；點一張＝這一頁只留那一塊（「‹ 回上一步」在上）。
//   原本的內容和按鈕都還在，只是先收起來，所以每個按鈕照舊能用。小卡出現時一張接一張浮上來，點進去從右邊滑進來、回上一步從左邊滑回來。
//   商店、上課、人際照草圖另外做：商店買東西多一張「買幾個」；上課一項一張、點了跳「去哪上」；人際一人一張。
'use strict';
const CK = { step:{}, last:'', seen:'', dir:1 };
const ckKey = () => sheetT + '/' + (sub[sheetT] || (SUBS[sheetT] && SUBS[sheetT][0] ? SUBS[sheetT][0][0] : ''));
const ckTx = el => el ? el.textContent.replace(/\s+/g, ' ').trim() : '';
const ckIc = (n, gray) => `<span class="ckic">${IC(n, 3, gray)}</span>`;
const ckImg = el => { const i = el && el.querySelector('img, canvas'); if (!i) return ''; if (i.tagName === 'CANVAS') { try { return `<span class="ckic"><img src="${i.toDataURL()}" alt=""></span>`; } catch (e) { return ''; } } return `<span class="ckic">${i.outerHTML}</span>`; };
const CK_TC = { mu:0, cb:1, cg:2, cp:3, cr:4 };
// §K總-斷行-列（方絢 12/28「排版亂」「勇者列排列可以」）：小卡第二行用「・」隔開的幾件事，一件一塊，換行只斷在「・」，換到下一行開頭的「・」不顯示（css .ckits）；短的括號（8 個字以內）整組不拆
const ckNb = t => t.replace(/（[^（）<>]{1,8}）/g, m => `<span class="nb">${m}</span>`);
function ckSub(s){ s = String(s); const i = s.indexOf('</small>'), head = i < 0 ? s : s.slice(0, i), tail = i < 0 ? '' : s.slice(i); if (/<(?!\/?(?:b|i|em)\b)/.test(head)) return s;   /* 裡面有別的標籤（圖示）的照舊 */
  const L = head.split('・').filter(x => x.trim()); return (L.length < 2 ? ckNb(head) : `<span class="ckits"><span class="ckiw">${L.map(x => `${x[0] === '\n' ? '<span class="ckbr"></span>' : ''}<span>${ckNb(x.trim())}</span>`).join('')}</span></span>`) + tail; }   // 某一件前面寫 \n＝一定從新的一行開始
// 「套裝」小卡第二行（方絢 12/31「文字亂」）：一套一行「守田人套 1／4・碎片 1／3」，沒有碎片就不寫碎片；最後一行「套裝櫃裡有 4 件」。每行自己不換行（.ckl）
/* §F3-洞　套裝那一列的字：一套一行（方絢 12/31「文字亂」）。碎片只有前兩套有（草原坑洞、森林副本）；以後多一個副本，sh 這個清單要加 */
function ckSetSub(h){ const D = S.dun, sh = [D && D.sh || 0, D && D.wd && D.wd.sh || 0], L = SET_D.map((d, z) => { const n = setCount(h, z), f = sh[z] || 0; return n || f ? `${d.n} ${n}／4${f ? `・碎片 ${f}／${DUN_SH}` : ''}` : ''; }).filter(Boolean), b = setBox().length; if (b) L.push(`套裝櫃裡有 ${b} 件`);
  return L.length ? L.map(t => `<span class="cksl">${t}</span>`).join('') : '湊齊同一套，會變得更強'; }
function ckRow(ic, n, s, tag, tc, attr, noArrow){ return `<${attr ? 'button' : 'div'} class="pb ns bzp ckr" ${attr || ''}>${ic || ''}<span class="bzpn"><b>${n}</b>${s ? `<small>${ckSub(s)}</small>` : ''}</span>${tag ? `<span class="pb ns etag bzt bzf${tc || 0}">${tag}</span>` : ''}${attr && !noArrow ? '<i><i class="arr"></i></i>' : ''}</${attr ? 'button' : 'div'}>`; }
const ckKids = B => [...B.children];
const ckCh = (B, sel) => ckKids(B).find(c => c.matches(sel));
const ckAll = (B, sel) => ckKids(B).filter(c => c.matches(sel));
// v22.27（介面整理 ③）：一排格子按鈕（.hf4）→ 一顆一張一行小卡；名字＝按鈕的粗字，小字＝按鈕的小字（拿掉 ›），點了直接按原本那顆
const ckBtns = (el, ics) => el ? [...el.querySelectorAll('button')].map(b => { const id = b.dataset.b || b.dataset.of || (b.dataset.mcag ? 'mcag' : '');
  return { n:ckTx(b.querySelector('b')) || ckTx(b), ic:ckIc(ics[id] || '說明書'), s:ckTx(b.querySelector('small')).replace(/\s*›$/, ''), tap:b, off:b.disabled }; }) : [];
const ckOnBtn = el => el ? [...el.querySelectorAll('button')].filter(b => /(^|\s)(on|g|au)(\s|$)/.test(b.className)).map(ckTx).join('・') : '';
// ---------- 每一頁要分成哪幾張小卡 ----------
// 回傳 { cards:[{ n, ic, s, tag, tc, nodes:[要收起來／點進去才看的], tap:(點了直接按原本那顆), pre:(點進去前先做) }], keep:[兩種模式都留著的], hide:[列小卡時收起來的] }
const CKP = {
  'quest/sch': B => { const w = B.querySelector('.sch2'); if (!w) return; const c = [...w.children], n = S.queue.length, pol = ckOnBtn(c[3]), rest = ckOnBtn(c[4]);
    return { cards:[
      { n:'接下來 12 週', ic:ckIc('排程'), s:n ? '' /* 方絢 12/28「顯示右邊的件數就好」 */ : '還沒排・點一週排休息或挑委託', tag:`${n} 件`, tc:n ? 1 : 0, nodes:[c[0], c[1]] },
      { n:'方針', ic:ckIc('說明書'), s:[pol && `自己接案：${pol}`, rest && `沒排程時：${rest}`].filter(Boolean).join('・'), nodes:[c[2], c[3], c[4]].filter(Boolean) }] }; },
  'quest/book': B => { const clb = ckCh(B, '.clb'); if (!clb) return;
    return { cards:[...clb.children].map(b => { const k = (b.dataset.bz || '').replace('clue_', ''), t = ckTx(b).replace(/？/g, '').replace(BIZ[k] ? BIZ[k].n : '', '').trim(), off = b.classList.contains('off');
      return { n:BIZ[k] ? BIZ[k].n : ckTx(b), ic:ckImg(b), s:off && typeof bzLock === 'function' && bzLock(k) ? bzLock(k).replace(/^第/, '事務所升到第') : t, tag:'', tc:0, tap:b, off }; }), hide:[clb], lockT:'還不能接' }; },   // v22.27（介面整理 ②）：還不能接的寫為什麼
  'hero/gear': B => { const d = ckCh(B, '.gdoll'), t = ckCh(B, '.gtrc'), a = ckCh(B, '.hf4'), gx = ckCh(B, '.gbxp'); if (!d) return; const h = H(), on = d.querySelectorAll('.gcol button:not(.emp), .gcol [data-b^="hg_s_"]').length;
    const tr = t ? t.querySelectorAll('img').length : 0, sl = typeof gearOf === 'function' ? (g => SLOTS7.filter(s => g[s] && (s !== 'sub' || (typeof subOf === 'function' && subOf(h)))).length)(gearOf(h) || {}) : 0;   // 12/17 試跑：以前用舊的欄位名（wpn、arm…），永遠算成 0 件
    return { cards:[
      { n:'身上裝備', ic:ckIc('戰力'), s:`${ckTx(d.querySelector('.gmid'))}・穿了 ${sl || 0} 件`, nodes:[d] },
      gx && { n:'還沒換上的裝備', ic:ckIc('寶物'), s:'看看要不要換上', tag:`${S.gearBox.length} 件`, tc:1, nodes:[gx] },   // §E3-6 v23.09：有東西才出現
      t && { n:'帶著的寶物', ic:ckIc('寶物'), s:tr ? `帶了 ${tr} 樣` : '還沒帶，最多 3 樣', tag:`${tr}／3`, tc:tr ? 1 : 0, nodes:[t] },
      (w => w && { n:'套裝', ic:ckIc('防具'), s:ckSetSub(h), nodes:[w] })(ckCh(B, '.hsets')),   /* §F3-洞：套裝條、套裝櫃、碎片（原本只在舊的裝備頁，現在的裝備頁點不到） */
      a && { n:'九種能力', ic:ckIc('個性'), s:'力量、敏捷、耐力…', tap:a.querySelector('button') || a },
      (k => k && { n:'招式', ic:ckIc('說明書'), s:ckTx(k.querySelector('small')).replace(/\s*›\s*$/, '') + '・每一招做什麼', tap:k })(a && a.querySelector('[data-b="hf_sk"]'))].filter(Boolean), hide:[a].filter(Boolean) }; },   /* §D2-看：那排按鈕在小卡頁是收起來的，1/1 方絢「招式 哪裡？」補一張小卡 */
  'gear/mat': B => { const cats = ckCh(B, '.mcats'), g = ckCh(B, '.mgw'), nt = ckCh(B, '.mnote'); if (!cats || !g) return;
    const D = { all:'倉庫裡全部的素材', common:'打怪最常掉的', rare:'比較少掉、價錢好', gath:'路邊、採集工採的', elite:'精英怪和魔王掉的' };
    // v22.27（介面整理 ①）：上面那條「倉庫格子」在小卡清單時收起來，用了幾格寫進第一張「全部」（點進去照舊看得到，也能擴充）
    const r2 = ckCh(B, '.mrow2'), cap = r2 ? ckTx(r2.querySelector('.mbar b')) : '', full = /^(\d+)／(\d+)$/.test(cap) && +cap.split('／')[0] >= +cap.split('／')[1];
    return { keep:[r2].filter(Boolean), hide:[cats, r2].filter(Boolean), cards:[...cats.children].map((b, i) => { const k = (b.dataset.b || '').replace('mt_c_', '');
      return { n:ckTx(b), ic:k === 'scroll' && typeof matImgTag === 'function' ? `<span class="ckic">${matImgTag('s0', 40)}</span>` : ckIc(k === 'gath' ? '森林' /* v22.84（Duet 五局第 4 局：採集用了生病的紅十字） */ : k === 'elite' ? '危險' : k === 'common' || k === 'rare' ? '素材' : '寶物' /* §K總-12 第 18 項：寶箱圖只留「全部」 */), s:i === 0 && full ? '格子滿了，點進去擴充' : D[k] || '', tag:i === 0 && cap ? `${cap} 格` : '', tc:full ? 4 : 1, nodes:[g, nt].filter(Boolean), pre:() => b.click() }; }) }; },
  'office/vault': B => { const a = ckCh(B, '.vtop'), b = ckCh(B, '.vtw2'), c = ckCh(B, '.vsh'); if (!a) return; const cnt = el => el ? [...el.querySelectorAll('img')].length : 0;
    return { cards:[
      { n:`${esc(H().name)}帶著的`, ic:ckIc('戰力'), s:'最多 3 樣，出門會用到', tag:`${cnt(a)}／3`, tc:cnt(a) ? 1 : 0, nodes:[a] },
      b && { n:'帶在身上的', ic:ckIc('寶物'), s:ckTx(b.firstElementChild).replace(/？/g, ''), nodes:[b] },
      c && { n:'鎮店之寶', ic:ckIc('代表作'), s:'事務所收藏的寶物', nodes:[c] }].filter(Boolean) }; },
  'gear/shop': B => { const top = ckCh(B, '.shtop'), K = ckKids(B), out = []; let cur = null;
    K.forEach(el => { if (el.matches('.shh2')) { cur = { n:ckTx(el), nodes:[el] }; out.push(cur); } else if (cur && el.matches('.shg')) { cur.nodes.push(el); const L = [...el.querySelectorAll('button small')].map(ckTx);
      cur.ic = ckImg(el); cur.s = L.slice(0, 3).join('、') + (L.length > 3 ? '…' : ''); cur.tag = `${L.length} 種`; cur.tc = 1; } });
    if (!out.length) return; return { keep:[top].filter(Boolean), cards:out }; },
  'hero/state': B => { const a = ckCh(B, '.hf2'), b = ckCh(B, '.hf3'); if (!a || !b) return; const h = H();
    const f = k => { const r = [...b.children].find(x => ckTx(x.firstElementChild) === k); return r ? ckTx(r).replace(k, '').trim() : ''; };
    const q4 = ckCh(B, '.hf4');   // v22.27（介面整理 ③）：下面四小格（戰力、內在、心裡話、稱號）也排成一樣的一行小卡，點了照舊按原本那顆
    return { keep:[ckCh(B, '.hf1')].filter(Boolean), hide:[q4].filter(Boolean), cards:[
      { n:'身體和心情', ic:ckIc('心情'), s:(() => { const sc = (h.perks || []).filter(p => PERKS[p] && PERKS[p].bad).map(p => PERKS[p].n).join('、'), body = h.bedDays > 0 ? `${bedN(h)}中（還要 ${h.bedDays} 週）${sc ? `，有${sc}` : ''}` : h.health < 50 ? `身體不太好${sc ? `，有${sc}` : ''}` : sc ? `有${sc}，目前沒事` : '身體沒事';   /* 跟 pages7.js 那一行同一套判斷；信任、心情一行，身體另一塊 */ return `信任 ${Math.round(h.trust)}・${moodNow(h)}・\n${body}${whyLine(h)}`; })(), nodes:[a] },   // §I1 v22.84（開發者 12/20）：信任放這張卡
      { n:`${esc(h.name)}心裡`, ic:ckIc('個性'), s:[f('心願') && `心願：${f('心願')}`, f('人生目標') && `\n人生目標：${f('人生目標').replace(/^.+?說：/, '')}`].filter(Boolean).join('・') || f(`${h.name}怎麼看你`), nodes:[b] },
      ...ckBtns(q4, { hf_pw:'戰力', hf_hex:'個性', hf_heart:'說話', hf_ttl:'代表作' })] }; },
  'hero/mind': B => { const K = ckKids(B); if (!K[0] || !K[0].matches('.hxw')) return; const hx = K[0], tal = K[1], cr = K[2];
    return { cards:[
      { n:'個性', ic:ckIc('個性'), s:ckKids(hx.querySelector('.hxi')).map(ckTx).filter(Boolean).join('・'), nodes:[hx] },
      tal && { n:'天賦', ic:ckIc('代表作'), s:'六格，相處越久看得越多', nodes:[tal] },
      cr && { n:'最在乎的事', ic:ckIc('心情'), s:[...cr.querySelectorAll('.dsr')].map(x => ckTx(x.querySelector('b:not(.mu)'))).filter(x => x && x !== '？').join('・') || '還不知道・許心願時會知道', nodes:[cr] }].filter(Boolean) }; },
  'hero/life': B => { const K = ckKids(B), sb = ckCh(B, '.tb2'), fl = ckCh(B, '.lflt'); if (!sb || !fl) return; const i = K.indexOf(fl), sum = K[1];
    return { keep:[sb], cards:[
      sum && sum !== fl && { n:'這一代', ic:ckIc('生平'), s:[...sum.querySelectorAll('small, b')].map(ckTx).filter(x => x && !/當勇者/.test(x)).join(' ').replace(/(\d)\s*([^\d\s])/g, '$1 $2').slice(0, 30), nodes:[sum] },
      { n:'年表', ic:ckIc('排程'), s:`${ckOnBtn(fl) || '全部'}・${ckTx(K[i + 1]).slice(0, 20)}`, nodes:K.slice(i) }].filter(Boolean) }; },
  'office/money': B => { const w = ckCh(B, '.mnw'), l = ckCh(B, '.lgw'); if (!w || !l) return;
    const bt = ckAll(B, '.mnbt');   // v22.27（介面整理 ③）：報告本、年度總結、月結卡三顆格子按鈕也變一行小卡
    return { keep:[ckCh(B, '.mny')].filter(Boolean), hide:bt, cards:[
      { n:'這一年每個月', ic:ckIc('上升'), s:'長條圖：每個月賺多少、花多少', nodes:[w] },
      { n:'這個月的帳', ic:ckIc('金幣'), s:(n => `這個月 ${n >= 0 ? '+' : ''}${fmt(n)} 金`)(Math.round(Object.values(S.finM || {}).reduce((a, v) => a + v, 0))) /* v22.66（12/18 討論決定 10）：原本把整張表擠成一行被切掉 */, nodes:[l] },
      ...bt.flatMap(x => ckBtns(x, { mbook:'說明書', ysum:'生平', mcag:'排程' }))] }; },
  'office/fame': B => { const c2 = ckCh(B, '.fmc2'), ac = ckAll(B, '.fmc').find(x => !x.matches('.fmlv, .fmc2')); if (!c2) return;
    const lv = ckCh(B, '.fmlv'), r = rankOf();   // v22.27（介面整理 ③）：上面那張事務所等級大按鈕也變成一行小卡（點了照舊開等級小卡）
    return { hide:[lv].filter(Boolean), cards:[
      lv && { n:esc(RANKS[r][1]), ic:ckIc('名聲'), s:[ckTx(lv.querySelector('em')), ckTx(lv.querySelector('div > small')).replace(/\s*›$/, '')].filter(Boolean).join('・'), tag:`第 ${r + 1} 級`, tc:2, tap:lv },
      { n:'口碑', ic:ckIc('口碑'), s:[ckTx(c2.querySelector('.fmh b')), ckTx(c2.querySelector('.fmh small'))].filter(Boolean).join('・'), nodes:[c2] },
      ac && { n:'事務所的成就', ic:ckIc('代表作'), s:ckTx(ac).replace('事務所的成就', '').replace('全部 ›', '').trim(), nodes:[ac] }].filter(Boolean) }; },
  'office/comp': B => { const r = ckCh(B, '.rk2'), s2 = ckCh(B, '.sec2'), g = ckCh(B, '.rvg'); if (!r) return;
    return { cards:[
      { n:'同業排名', ic:ckIc('金牌'), s:[ckTx(r.querySelector('.ofr b')), ckTx(r.querySelector('.ofr .mu'))].filter(Boolean).join('・'), nodes:[r] },
      g && { n:'每個地方的對手', ic:ckIc('對手'), s:[...g.children].map(x => ckTx(x).split('交情')[0]).join('、'), tag:`${g.children.length} 個`, tc:1, nodes:[s2, g].filter(Boolean) }].filter(Boolean) }; },
  'agent/me': B => { const K = ckKids(B), st = ckCh(B, '.agst2'), hs = ckCh(B, '.aghs'), ab = K.find(x => /你的能力/.test(ckTx(x.firstElementChild))), fm = K.find(x => /打交道/.test(ckTx(x.firstElementChild))); if (!st) return;
    return { keep:[ckCh(B, '.aghd')].filter(Boolean), cards:[
      { n:'說話風格', ic:ckIc('說話'), s:`現在：${ckOnBtn(st) || ''}・只影響你說話的口氣`, nodes:[st] },
      ab && { n:'你的能力', ic:ckIc('代表作'), s:(typeof AG_K4 !== 'undefined' ? AG_K4 : []).map(k => `${AGN[k]} ${agLv(k)}`).join('・'), nodes:[ab] },
      hs && { n:'你的馬', ic:ckIc('馬'), s:agHorse() ? '有一匹，跑業務可以騎' : '還沒有・騎馬是走路的 2.5 倍快', tag:agHorse() ? '有' : '', tc:2, nodes:[hs] },
      fm && { n:'跟誰熟', ic:ckIc('人際'), s:(L => L.length ? L.join('・') : '還沒有熟的')(['guild', 'vil', 'mer', 'out'].filter(k => famLv(bzS(k).v) > 0).map(k => `${k === 'out' ? '據點' : BIZ[k].n}${FAM_N[famLv(bzS(k).v)]}`)) /* v22.66（12/18 討論決定 10）：只寫熟的（原本四個都寫被切掉） */, nodes:[fm] }].filter(Boolean) }; },
};
// v22.20（開發者 12/16「委託不是一張張浮上來」）：本來就是小卡的頁，第一次打開時小卡也一張接一張浮上來（跟業務頁一樣）
const CK_FLOAT = { 'quest/biz':'.bzp, .bzbk, .bzpol, .cklk', 'quest/q':'.qkg > *, .mrq2, .qpz', 'quest/done':':scope > .pb', 'gear/pot':'.ptr', 'gear/chest':'.ckr, .ckt', 'gear/smith':'.smkg > *', 'gear/day':'.dsl > *', 'gear/gem':'.dsl > *, .gspk > *, .gsmc', 'gear/tkt':'.dsl > *', 'gear/proc':'.bzp, .prq2',
  'hero/care':'.bzp, .cklk', 'office/asst':'.asw', 'hero/ledger':'.lgc', 'office/gens':'.gnl > *, .gnm', 'quest/hid':'.hidb' };
function ckFloat(B, k){ const fresh = CK.seen !== k; CK.seen = k; const sel = CK_FLOAT[k]; if (!fresh || !sel) return;
  B.querySelectorAll(sel).forEach((r, i) => { r.classList.remove('ckfl'); void r.offsetWidth; r.classList.add('ckfl'); r.style.animationDelay = Math.min(i, 10) * 55 + 'ms'; }); }
// ---------- 套上去：renderSheet 畫完之後 ----------
function ckApply(){ const B = $('shB'), sh = $('sheet'); if (!B || !sh || !sh.classList.contains('on')) return;
  if (B.querySelector(':scope > .ckhd, .ckl.ckg')) return;   // 已經套過（同一份畫面又叫一次）
  const k = ckKey(); if (k !== CK.last) { delete CK.step[k]; CK.last = k; CK.dir = 1; }
  B.classList.remove('ckst', 'ckback');
  const f = CKP[k]; if (!f) { ckFloat(B, k); return; }
  let P; try { P = f(B); } catch (e) { console.error(e); P = null; } if (!P || !P.cards || P.cards.length < 2) { ckFloat(B, k); return; }
  const cards = P.cards, keep = P.keep || [], st = CK.step[k], cur = st && cards.find(c => c.n === st && c.nodes);
  if (st && !cur) delete CK.step[k];
  const seenK = k + '|' + (cur ? cur.n : ''), fresh = CK.seen !== seenK; CK.seen = seenK;
  if (!cur) {
    const all = cards.flatMap(c => c.nodes || []).concat(P.hide || []).filter(Boolean);
    all.forEach(n => n.style.display = 'none');
    // v22.27（介面整理 ②）：還不能點的（變淡的）排到最下面「🔒」那條線下面，能點的在上面
    const row = i => { const c = cards[i]; return ckRow(c.ic, c.n, c.s, c.tag, c.tc, `data-ck="${i}"${c.off ? ' data-off="1"' : ''}`); }, I = cards.map((c, i) => i), on = I.filter(i => !cards[i].off), lk = I.filter(i => cards[i].off);
    const html = on.map(row).join('') + (lk.length ? `<div class="cklk">${IC('鎖', 1)} ${P.lockT || '還沒開放'}</div>${lk.map(row).join('')}` : '');
    const first = all.length ? all.slice().sort((a, b) => a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1)[0] : null;
    const w = document.createElement('div'); w.className = 'ckl ckg' + (fresh ? ' ckin' : ''); w.innerHTML = html;
    if (first && first.parentNode) first.parentNode.insertBefore(w, first); else B.appendChild(w);
    [...w.children].forEach((r, i) => { if (r.dataset.off) r.classList.add('off'); if (fresh) r.style.animationDelay = (i * 55) + 'ms'; });
    w.querySelectorAll('[data-ck]').forEach(r => r.onclick = () => { const c = cards[+r.dataset.ck]; if (!c) return;
      if (c.tap) { c.tap.click(); return; }
      CK.step[k] = c.n; CK.dir = 1; B.scrollTop = 0; if (c.pre) c.pre(); renderSheet(); });
    return; }
  // 點進去的那一張：這一頁只留這一塊
  const n0 = cur.nodes.find(Boolean), want = cur.nodes.concat(keep.filter(n => n && n0 && (n.compareDocumentPosition(n0) & Node.DOCUMENT_POSITION_FOLLOWING))).filter(Boolean);   // 留在上面的（名字、錢）照留，排在下面的先收起來
  const walk = el => { [...el.children].forEach(c => { if (want.includes(c) || c.classList.contains('ckrel')) return; if (want.some(w => c.contains(w))) walk(c); else c.style.display = 'none'; }); };
  walk(B);
  const hd = document.createElement('div'); hd.className = 'ckhd';
  hd.innerHTML = `<button class="pb ns ckbk"><b><i class="arl"></i> 回上一步</b></button><span class="pb ns ckt">${cur.ic || ''}<b>${cur.n}</b></span>`;
  B.insertBefore(hd, B.firstChild);   // §K總-12 第 11 項：「回上一步」固定在分頁正下方，不被上面留著的卡片（名字、錢）擠下去
  cur.nodes.filter(Boolean).forEach(n => { const e0 = !n.children.length ? n : n.firstElementChild, e = e0 && e0.children.length ? e0.firstElementChild : e0 /* 包在第一行裡的也收（口碑、還沒換上的裝備） */; if (e && !e.children.length && !e.matches('button, summary, input') && ckTx(e) === ckTx(hd.querySelector('.ckt b'))) e.style.display = 'none'; });   // §K總-12 第 12 項：藍色標題寫過了，裡面第一行一樣的小標題收起來
  hd.querySelector('.ckbk').onclick = () => { delete CK.step[k]; CK.dir = -1; B.scrollTop = 0; renderSheet(); };
  if (fresh) B.classList.add('ckst');
}
// 回上一步滑回來：列小卡那一層也要動
// v22.27（介面整理 ①）：「相關」那排放在清單最下面一行（原本在面板上面，分頁上方多佔一條）
function ckRelFoot(){ const B = $('shB'); if (!B) return; let e = B.querySelector(':scope > .ckrel'); const L = typeof REL_L !== 'undefined' && sheetT !== 'menu' ? REL_L : [];
  if (!L.length) { if (e) e.remove(); return; }
  const html = `<span>相關</span>${L.map((x, i) => `<button class="pb ns" data-rel="${i}">${IC(x[4], 2)}${/^他的/.test(x[3]) && H() ? esc(H().name) + x[3].slice(1) : x[3]} ›</button>`).join('')}`;
  if (!e) { e = document.createElement('div'); e.className = 'ckrel'; } if (e._h !== html) { e._h = html; e.innerHTML = html; e.querySelectorAll('[data-rel]').forEach(b => b.onclick = ev => { ev.stopPropagation(); relGo(+b.dataset.rel); }); }
  e.style.display = ''; if (B.lastElementChild !== e) B.appendChild(e); }
{ const a0 = ckApply; ckApply = function(){ const d = CK.dir, before = CK.seen; a0(); try { ckRelFoot(); } catch (e) { console.error(e); } const B = $('shB'); if (B && d < 0 && before !== CK.seen && !CK.step[ckKey()]) { const w = B.querySelector('.ckl'); if (w) w.classList.add('ckback'); CK.dir = 1; } }; }
{ const o0 = openSheet; openSheet = function(){ const r = o0.apply(this, arguments); try { ckApply(); } catch (e) { console.error(e); } return r; }; }   // 打開面板時 renderSheet 先畫、面板才打開，這時再套一次
{ const r0 = renderSheet; renderSheet = function(){ const r = r0.apply(this, arguments); try { ckApply(); } catch (e) { console.error(e); } return r; }; }
// ---------- 樣板一：商店買東西（第三張「買幾個」） ----------
CK.buy = { k:null, n:1 };
shopBuy = function(k){ if (shBuy5(k)) return;   /* §E1-5a：卷軸有自己的小卡 */ const L = SHOP.flatMap(x => x[1]), e0 = L.find(x => x[0] === k); if (!e0) return; CK.buy = { k, n:1 };   /* 89-8：每次打開都從 1 個開始 */ ckBuyPop(); };
function ckBuyPop(){ const k = CK.buy.k, L = SHOP.flatMap(x => x[1]), e0 = L.find(x => x[0] === k); if (!e0) return; const p = shP(k, e0[1]), nm = shopNm(k), pot = k.startsWith('pot_');
  const have = pot ? (potBox()[k] || 0) : ((S.mat || {})[k] || 0), N = CK.buy.n, t = p * N, u = pot ? '瓶' : '個';
  itShow(() => openPop(itHead(shopImg(k), esc(nm), `一${u} ${gIC(fmt(p))}・${pot ? '櫃子' : '倉庫'}有 ${have} ${u}`) + itUse(pot ? `${{ h:'血量', s:'體力', m:'魔力' }[k[4]]} +${PV[k[4]][0]}` : '')
    + `<div class="pts">${[1, 3, 5].map(n => `<button class="${n === N ? 'on' : ''}" data-ckn="${n}" ${n > 1 && S.gold < p * n ? 'disabled' : ''}>${n} ${u}</button>`).join('')}</div><div class="itbt"><button class="smb" id="ckBy" ${S.gold < t ? 'disabled' : ''}>${S.gold < t ? `還差 ${fmt(t - S.gold)} 金` : `買 ${gIC(fmt(t))}`}</button></div>`, `買${esc(nm)}`, IC('金幣', 2), true, 1));
  $('mBox').querySelectorAll('[data-ckn]').forEach(b => b.onclick = e => { e.stopPropagation(); CK.buy.n = +b.dataset.ckn; ckBuyPop(); });
  $('ckBy').onclick = e => { e.stopPropagation(); { const now = Date.now(); if (now - shopT < 500) return; shopT = now; } const n = CK.buy.n, c = p * n; if (S.gold < c) return;
    S.gold -= c; finAdd('shop', -c); if (pot) potBox()[k] = (potBox()[k] || 0) + n; else { S.mat = S.mat || {}; S.mat[k] = (S.mat[k] || 0) + n; }
    closeMission(); toast(`買了 ${nm}${n > 1 ? ` ×${n}` : ''}`); renderAll(); }; }
// ---------- 樣板二：經紀人・上課（學哪一項 → 去哪上、出發） ----------
const CK_CLSIC = { ren:'人際', yan:'說明書', spd:'地圖' };
classView = function(){ agS(); const o = S.agOut, K = typeof AG_K4 !== 'undefined' ? AG_K4 : ['ren', 'yan'];
  return (o && o.k === 'class' ? `<div class="pb ns ofc f16 bzout">你在上課：${AG_CLASS[o.sk]}，還要 ${dayTxt(Math.max(0, o.back - bzNow()))}，${bzAt(o.back)} 回來</div>` : '')
    + `<div class="ckl ckin">${K.map((k, i) => { const lv = agLv(k), c = classCost(k);
      return ckRow(ckIc(CK_CLSIC[k] || '說話'), AGN[k], AG_CLASS[k] /* 方絢 12/28「字跑版」：列表只寫誰教什麼；時間、學費在點進去的小卡（classPop） */, `${lv} 級`, lv >= 7 ? 3 : 2, `data-bz="cls_${k}" style="animation-delay:${i * 55}ms"`); }).join('')}</div>`
    + '';   /* v22.33：「上課只算到 6 級」搬進右上「？」 */ };
classPop = function(k){ const lv = agLv(k), c = classCost(k), A = S.ag[k] || [lv, 0], need = agXpNeed(lv), pc = lv >= 10 ? 100 : Math.min(99, Math.floor((A[1] || 0) / need * 100));
  const g = typeof agGoHr === 'function' ? agGoHr('cls:' + k, 'walk') : 0, where = { ren:'酒館', yan:'神殿', spd:'驛站' }[k] || '上課的地方', away = bzAway(), dis = away || S.gold < c || lv >= 7;
  openPop(`<div class="pb ofc mtb"><div><span>現在</span><b>${AGN[k]} ${lv} 級・這一級 ${pc}%</b></div><div><span>上限</span><b>上課只算到 6 級</b></div></div>
    <div class="f14 mu bzsec">去哪上</div><button class="sml bzac on"><b>${AG_CLASS[k]}<small>${AGN[k]}經驗 +4 成</small></b><span>24 小時<br>${fmt(c)} 金</span></button>
    <div class="f14 mu bznt">從事務所走去${where}，路上${typeof hrTxt === 'function' ? hrTxt(g) : '不到 1 小時'}；上課這段時間你不在事務所</div>
    <button class="sml" data-bz="no"><b><i class="arl"></i> 回上一步</b></button>
    <button class="smb" data-bz="clsgo_${k}" ${dis ? 'disabled' : ''}>${lv >= 7 ? '6 級以上只能實際去做' : away ? '你現在不在事務所' : S.gold < c ? `錢不夠，要 ${gIC(fmt(c))}` : `${typeof agWithH === 'function' && agWithH() ? `陪完${esc(H().name)}再去上課` : '去上課'} ${gIC(fmt(c))}`}</button>`, `學${AGN[k]}`, IC(CK_CLSIC[k] || '說話', 2), true, 1);
  bzPopB(); };
// ---------- 樣板三：勇者・人際（一人一張小卡，點了跳人物卡） ----------
heroPplView = function(h){ const mate = h.partner ? npc(h.partner) : null, hs = h.horse;
  const ppl = S.npcs.concat(opMet()).filter(n => n.alive && !n.gone && n.id !== h.partner && n.role !== 'fan2').sort((a, b) => b.aff - a.aff), sk = sickFr(); sk.forEach(n => { n.sickSee = n.sick; }); const top = ppl.filter((n, i) => i < 7 || sk.includes(n));   // 選單「人際」的數字＝生病的好朋友，排在後面也要看得到
  const pi = n => `<span class="ckic ckpi">${pimg(n)}</span>`;
  return `<div class="ckl ckin">
    <div class="f14 mu bzsec">家人・${esc(h.name)}的馬</div>
    ${mate ? ckRow(pi(mate), esc(mate.name), (kinLine(h) || esc(mate.title || '')) + ((mate.sick || 0) > dk() ? '・生病了' : ''), h.married ? '結婚了' : '交往中', 3, `data-b="hp_n_${mate.id}"`) : famNoLove(h) && famWid(h).n ? ckRow(npc(famWid(h).id) ? pi(npc(famWid(h).id)) : ckIc('人際', 1), esc(famWid(h).n), kinLine(h), '已經過世') : ckRow(ckIc('人際', 1), '家人・戀人', '還沒有')}
    ${hs ? ckRow(`<span class="ckic">${hsImg(hsFix(hs), 1.5)}</span>`, esc(hs.name || '馬'), `${hs.coat}・${hs.by === 'you' ? '你送的' : '自己買的'}`, (hs.bond || 0) >= 100 ? '心意相通' : (hs.bond || 0) >= 50 ? '默契' : '還在熟悉', 1) : ckRow(ckIc('馬', 1), `${esc(h.name)}的馬`, '還沒有馬')}
    <div class="f14 mu bzsec">認識的人（照交情排）</div>
    ${top.map(n => { const [c, t] = affWord(n), sick = (n.sick || 0) > dk(); return ckRow(pi(n), esc(n.name), `${esc(n.title || '')}${sick ? '・生病了' : ''}`, t, CK_TC[c] || 0, `data-b="hp_n_${n.id}"`); }).join('')}
    ${ppl.length > 7 ? ckRow(ckIc('人際'), `全部 ${ppl.length} 人`, '照交情排', '', 0, 'data-b="hp_all"') : ''}</div>`; };
{ const fix = () => document.querySelectorAll('#shB .ckl.ckin > :is(.ckr, .cklk)').forEach((r, i) => { if (!r.style.animationDelay) r.style.animationDelay = (i * 55) + 'ms'; });
  const r1 = renderSheet; renderSheet = function(){ const k0 = CK.seen, r = r1.apply(this, arguments); try { const B = $('shB'), k = ckKey();
      if (B && (k === 'hero/ppl' || k === 'agent/cls' || k === 'office/fac9')) { if (CK.plain === k) B.querySelectorAll('.ckl.ckin').forEach(w => w.classList.remove('ckin')); else fix(); CK.plain = k; } else CK.plain = ''; } catch (e) {} return r; }; }
// ---------- 事務所・設施：剖面圖（會動）照留，下面一間一張小卡（v22.16 建築那版之後） ----------
{ const f0 = facView; facView = function(){ const h = f0(), RT = OF5_RECT(), K = Object.keys(RT), up = facUp();
    const row = k => { const L = facLv(k), lk = facLock(k), b = S.build && S.build.k === k, O = OFFICE[k], mx = Math.max(O.max || 3, officeMax(k));
      const r = ckRow(ckIc({ intel:'說明書', dorm:'人際', lounge:'心情', guest:'事務所', gym:'戰力' }[k] || '事務所', !L), O.n, lk ? `事務所升到${lk.replace('開放', '')}才能蓋` : b ? '施工中' : L ? esc((O.d[L - 1] || '').split('：')[0]) : `蓋 ${fmt(officeCost(k, 0))} 金` /* v22.66（12/18 討論決定 10）：直接寫價錢 */, lk ? '' : `${up.includes(k) ? '錢夠了・' : ''}${L}／${mx} 級`, L ? 2 : 0, `data-ckf="${k}"`);
      return lk ? r.replace('class="pb ns bzp ckr"', 'class="pb ns bzp ckr off"') : r; };
    // v22.27（介面整理 ②）：還不能蓋的排到最下面「🔒」那條線下面
    const on = K.filter(k => !facLock(k)), lk = K.filter(k => facLock(k)), rows = on.map(row).join('') + (lk.length ? `<div class="cklk">${IC('鎖', 1)} 還不能蓋</div>${lk.map(row).join('')}` : '');
    return h.replace('<button class="pb ns of5cl"', `<div class="ckl ckin ckfac">${rows}</div><button class="pb ns of5cl"`); }; }
{ const r2 = renderSheet; renderSheet = function(){ const r = r2.apply(this, arguments); try { document.querySelectorAll('#shB [data-ckf]').forEach(b => b.onclick = () => facPop(b.dataset.ckf)); } catch (e) {} return r; }; }
// ---------- v22.26 委託：跟業務一樣「一層一層跳小卡」（開發者 12/16「我喜歡像業務一樣的多層卡面顯示，不用上下滑動，但委託卻不是」＋螢幕錄影） ----------
//   原本點委託＝整頁換成出發前（要往下滑才看到出發的人、帶誰、排進排程）。改成：列表照留，點一件跳小卡 ①這件委託（要多久、在哪、剩幾月、建議戰力、你分多少、他怎麼說）
//   ②帶誰一起去（不帶／一人一行，傭金、休息中寫在右邊），點一個人就滑回 ①。
//   還沒推上線（方絢 12/24「這個頁面很亂」，選「照草圖改，兩邊都換」）：跑業務帶回來的、委託頁點的都走這一張（原本 sim.js openMission 另外排一頁，拿掉）。① 三塊＝委託（困難度、報酬兩格放大）、他（戰力和建議戰力放一起、狀況一行字）、一個人去或誰一起去，最下面一定有「排進排程」。
CK.mis = { o:null, st:0, say:{} };
function ckMisSay(h, o, d, fd, cn){ const bs = o.boss || o.boss2, k = o.id + '|' + (cn ? cn.id : '') + '|' + d.i + fd.i; if (CK.mis.say[k]) return CK.mis.say[k];
  const t = bs && (cn || fd.i < 2) ? (cn ? `有${cn.name}在，我比較放心。` : pick(['對手是魔王，我會小心的。', '魔王跟平常的怪不一樣，我不敢大意。'])) : cn && d.i >= 1 ? pickS([`有${cn.name}在，我比較放心。`, `${cn.name}也一起去的話，應該沒問題`]) : fd.i === 2 ? (h.trait === 'brave' ? '九死一生？聽起來很刺激！' : h.trust > 60 ? '這趟……老實說我有點怕。但你說去，我就去。' : '你是想害死我嗎？') : fd.i === 1 ? pick(['有點難，但應該還行', '我會小心的']) : pick(['小事一樁！', '輕鬆啦']);
  return (CK.mis.say[k] = t); }
function ckMis(o, st){ const h = H(); if (!h || !o) return; if (!mOffer || mOffer.id !== o.id) { mComp = null; st = 0; } mOffer = o; CK.mis.o = o; CK.mis.st = st = st || 0;
  const nb = typeof featOn === 'function' && !featOn('comp'),   /* v22.70（開發者 12/19 選「教學期間收成一頁」）：新手教學期間出發前只有一頁：難不難、在哪、你分多少、他一句話，直接「排進排程」；建議戰力、帶誰一起去等教學結束跳翻頁卡（FEAT id 19）才出現 */
    showComp = canFightComp(o) && !nb, cm = showComp ? compMul(mComp) : 1, De = misShow(o) / cm, d = danger(ratio(h, De)), fd = nb ? d : feelDanger(h, De) /* v22.70（開發者 12/19「先修」）：教學期間他說的話跟「難不難」一致（他自己覺得的難度看個性，會跟寫的不一樣，新手看了會亂） */, cn = mComp && npc(mComp);
  const Z = o.z >= 0 ? ZONES[o.z] : null, mLoc = Z ? (o.cell != null && CELL_N[o.z] ? CELL_N[o.z][o.cell] : Z.n) : '村子', left = o.until ? o.until - S.day : null;
  const mSrc = o.ag ? '事務所的案子' : o.boss || o.boss2 ? '村長的懸賞' : o.biz ? '跑業務帶回來的' : o.post ? OUTPOST_N[o.post] : '公會板';
  const tk = typeof tmKind === 'function' ? tmKind(o) : null, wp = typeof withPerson === 'function' && withPerson(o), tt = misLen(h, o);   /* §F1-10 v23.07 */   // 檢查員 12/18：單位是週，跟排程頁同一套算法（含找東西多的那週）
  const pct = o.ag ? Math.round(agShare(o) * 100) : cutOf(srcOf(o)), di = o.D ? Math.min(2, d.i) : -1, pw = Math.round(power(h)), self = showComp && compSeek(h, o, De) && S.npcs.some(n => canComp(n) && n.role !== 'merc');   /* 他覺得難的、或打深淵魔王，會自己找朋友一起去（sim.js prepComp） */
  const bs = !!(o.boss || o.boss2);   // 打魔王：再強也不寫「簡單」「小事一樁」（v23.44 試跑，差點讓新手沒準備就去）
  const etaEnd = qEndWk(h);   // v22.88（檢查員）：指定週的休假不把新委託推到後面
  const late = o.until && typeof dkMo === 'function' && dkMo(etaEnd) > o.until;
  const stt = [h.sta < 25 ? '很累' : h.sta < 50 ? '有點累' : h.bedDays > 0 || h.act === 'bed' ? '' : '精神好', h.bedDays > 0 ? bedN(h) + '中' : hasP(h, 'lame') ? '跛腳' : hasP(h, 'scar') ? '有舊傷' : ''].filter(Boolean).join('・');
  const full = S.queue.length >= Q_MAX, goB = `<button class="smb" id="mGo" ${full ? 'disabled' : ''}>${IC('排程', 2)}${full ? '排程滿了' : '排進排程'}</button>`;
  const qBusy = new Set((S.queue || []).filter(x => x.comp && x.id !== o.id).map(x => x.comp)), comps = showComp ? S.npcs.filter(n => canComp(n) && !qBusy.has(n.id)) : [], busyC = showComp ? S.npcs.filter(n => canComp(n) && qBusy.has(n.id)) : [],   /* v22.90（Duet v22.89 第 2 局：三件都選鐵牙，只有第一件去）：已經排了別件的同伴不能再選 */ cools = showComp ? S.npcs.filter(n => compCdLeft(n) > 0 && canComp(Object.assign({}, n, { compCd:0 }))) : [];
  let html;
  if (st === 0) { const raw = o.ag ? o.gold : (o.reward || 0), tot = misPay(o, raw), add = tot - raw, mine = Math.round(tot * pct / 100), dc = di < 0 ? '' : [bs ? 'co' : 'cg', 'co', 'cr'][di], pt = potTot(h), He = pron(h);
    const itO = o.itOnly && typeof rmItemTxt === 'function' ? rmItemTxt(o) : '';   /* §業-級-2：報酬是東西 */
    const tip = itO ? `這件不給錢，給 ${itO}。做完會有人送到事務所。月結時事務所照估價補 ${fmt(mine)} 金給${h.name}。` : o.ag ? `這件報酬 ${fmt(tot)} 金，做完整筆先進事務所。月結時發勇者薪酬 ${fmt(mine)} 金（${pct}%）給${h.name}，事務所留 ${fmt(tot - mine)} 金${o.fame ? `，名聲 +${o.fame}` : ''}。` : `這件報酬 ${fmt(tot)} 金${add > 0 ? `（原本 ${fmt(raw)}，${[earnNote().replace(/^（|）$/g, '').replace(/，多拿.*$/, ''), typeof bpPayNote === 'function' ? bpPayNote(o) : ''].filter(Boolean).join('、')}多 ${fmt(add)}）` : ''}，做完整筆先進事務所。月結時發勇者薪酬 ${fmt(tot - mine)} 金（${100 - pct}%）給${h.name}，事務所留 ${fmt(mine)} 金。`;   /* §G2-寫：報酬只寫總數（v23.04），整格可以點（v22.84） */
    const inf = nb ? [esc(mLoc)] : [`<i class="${tk === 'timed' || wp ? 'cr' : ''}">${tt}</i>`, esc(mLoc), left != null ? `<i class="${left <= 1 ? 'cr' : ''}">剩 ${Math.max(0, left)} 月接</i>` : ''].filter(Boolean);
    const meTip = `現在${stt || '沒什麼不舒服'}，身上有 ${pt} 瓶藥水。${fd.i !== d.i ? `${He}自己覺得比實際${fd.i < d.i ? '簡單' : '難'}。` : ''}`;
    const none = !comps.length && !cools.length && !busyC.length;
    html = `<div class="dpc"><div class="dpt">${typeof qIcon === 'function' ? qIcon(o, !!o.ag) : IC('任務', 2)}<div><b>${(o.bizK && o.gr != null) || o.sp || o.boss || o.boss2 ? grChip(o) + ' ' : ''}${esc((o.n || '').replace(/^[^：]*：/, ''))}</b><small>${inf.join('・')}</small></div></div>
      ${(o.boss || o.boss2) && !o.defB ? (t => t ? `<div class="dpl co">${t}</div>` : '')(loseTip(h, (S.bossLose || {})[bossLoseK(o)], misShow(o), 1)) : ''}
      ${o.nego && o.nego.ok ? `<div class="dpl cg">談成了！${esc(o.nego.t)}${o.nego.r1 !== o.nego.r0 && misPay(o, o.nego.r1) === misPay(o, o.nego.r0) ? '<small>報酬已經是這一區最高的了</small>' : o.nego.r1 !== o.nego.r0 ? `<small>報酬 ${fmt(misPay(o, o.nego.r0))} → ${fmt(misPay(o, o.nego.r1))}</small>` : ''}</div>` : '' /* §F2 v22.83：舊進度談成的好處，做完為止 */}
      ${gvBoard(o, nb) /* §F3-發 是誰拜託的；教學期間只寫名字 */ || (!nb && typeof misBoard === 'function' ? misBoard(o) /* v22.81：沒有個人在發的，照舊寫委託人的話（js/event_more.js） */ : '')}
      <div class="dp2"><div><small>困難度</small><b class="${dc}">${di < 0 ? '不用打' : [bs ? '不好打' : '簡單', bs ? '不好打' : '普通', '困難'][di]}</b></div><div class="dpg" data-tipup="2"${TIPA('金幣', '報酬', tip)}><small>報酬${add > 0 ? `<em class="cg">（含加成 +${fmt(add)}）</em>` : ''}${o.ag && o.fame ? `・名聲 +${o.fame}` : ''}</small><b>${itO ? esc(itO) : IC('金幣', 2) + fmt(tot) + (o.itm && typeof rmItemTxt === 'function' ? '＋' + esc(rmItemTxt(o)) : '')}<u>›</u></b></div></div></div>
    <div class="dpc dpm"${nb ? '' : ` data-tipup="2"${TIPA('體力', h.name, meTip)}`}><span class="dpf">${pimg(h)}</span><div><div class="dpn"><b>${esc(h.name)}</b><div class="mbub2">${esc(ckMisSay(h, o, d, fd, cn))}</div></div>
      ${nb ? '' : `${o.D ? `<small>戰力 ${pwN(power(h))}${cn && compFights(cn) ? `＋${esc(cn.name)}` : ''}（建議 <i class="${dc}">${pwN(misShow(o))}</i>）</small>` : ''}<small>${[stt, o.D && !pt ? '<i class="cr">沒帶藥水</i>' : ''].filter(Boolean).join('・')}<u>›</u></small>`}</div></div>
    ${nb ? '' : !showComp ? `<div class="dpc dpw"><b>這件${He}一個人去</b></div>`
      : cn ? `<button class="dpc dpw on" data-ckm="who"><span class="dpf">${pimg(cn)}</span><span><b>${esc(cn.name)}一起去</b><small>${compFights(cn) ? `幫打 +${Math.round(cn.pw * 100)}%` : esc(compBuffTxt(cn))}・${compCost(cn) ? `傭金 ${fmt(compCost(cn))}` : '不用錢'}</small></span><u>換 ›</u></button>`
      : none ? `<div class="dpc dpw"><span><b>${He}一個人去</b><small>交情到「朋友」以上的人，才願意陪著出任務</small></span></div>`
      : `<button class="dpc dpw" data-ckm="who"><span><b>${He}一個人去</b>${di === 2 && comps.length ? '<small class="cr">找人幫忙比較穩</small>' : ''}${self ? `<small>${He}可能會自己找朋友一起去</small>` : ''}</span><u>找人一起去 ›</u></button>`}
    ${typeof bstRow === 'function' && !nb ? bstRow(o) : ''}
    ${late ? `<div class="smno cr">大約 ${etaEnd - dk()} 週後才輪到，會趕不上期限</div>` : ''}
    ${goB}`; }
  else { const ok = o.D ? `建議 ${pwN(misShow(o))}，${d.i === 0 ? (bs ? '打得過，但不能大意' : '應該沒問題') : d.i === 1 ? (power(h) >= misShow(o) ? '打得過，但不輕鬆' /* v23.07（Duet v23.06 第 2 局：建議 900、他 993 還寫「有點難」） */ : '有點難') : '很危險'}` : '', sel = on => on && ok ? `<em class="ckok ${d.i === 0 ? 'cg' : d.i === 1 ? 'co' : 'cr'}">${ok}</em>` : '';   // v22.27 介面整理④（開發者 12/16 同意）：建議戰力那句併進選中的那張
    html = `<div class="ckhd ckhdm"><button class="pb ns ckbk" data-ckm="back"><b><i class="arl"></i> 回上一步</b></button><span class="pb ns ckt"><b>帶誰一起去</b></span></div>
    <button class="sml bzac${!mComp ? ' on' : ''}" data-cmp=""><b>不帶，${esc(h.name)}一個人去${sel(!mComp)}</b><span></span></button>
    ${comps.map(n => `<button class="sml bzac ckcp${mComp === n.id ? ' on' : ''}" data-cmp="${n.id}"><i class="ckcf">${pimg(n)}</i><b>${esc(n.name)}<small>${compFights(n) ? `幫打 +${Math.round(n.pw * 100)}%` : esc(compBuffTxt(n))}</small>${sel(mComp === n.id)}</b><span>${compCost(n) ? `傭金<br>${fmt(compCost(n))} 金` : '不用錢'}</span></button>`).join('')}
    ${cools.map(n => `<button class="sml bzac ckcp" disabled><i class="ckcf">${pimg(n)}</i><b>${esc(n.name)}<small>剛陪過，在休息</small></b><span>再 ${compCdLeft(n)} 月</span></button>`).join('')}
    ${busyC.map(n => `<button class="sml bzac ckcp" disabled><i class="ckcf">${pimg(n)}</i><b>${esc(n.name)}<small>已經排了別件委託</small></b></button>`).join('')}
    ${!comps.length && !cools.length && !busyC.length ? `<div class="smno">交情到「朋友」以上的人，才願意陪著出任務</div>` : ''}`; }
  openPop(html, st ? '出發前' : `出發前：${[mSrc, String(typeTag(o) || '').replace(/[・·\s]+$/, '')].filter(Boolean).join('・')}`, IC('任務', 2), true, 1); const ok = $('popOk'); if (ok) ok.remove(); $('mBox').dataset.pt = o.ag ? 'purple' : o.boss || o.boss2 ? 'red' : 'blue';
  const M = $('mBox');
  M.querySelectorAll('[data-ckm]').forEach(b => b.onclick = e => { e.stopPropagation(); ckMis(o, b.dataset.ckm === 'who' ? 1 : 0); if (b.dataset.ckm === 'back') M.classList.add('ckbkL'); });
  M.querySelectorAll('[data-cmp]').forEach(b => b.onclick = e => { e.stopPropagation(); mComp = b.dataset.cmp || null; ckMis(o, 0); M.classList.add('ckbkL'); });   /* 選好就滑回出發前那張，那一格換成選的人 */
  const g = $('mGo'); if (g) g.onclick = e => { e.stopPropagation(); CK.mis.o = null; if (typeof bstTake === 'function') bstTake(o); enqueue(o); };
  if (typeof bstRowBind === 'function') bstRowBind(M, o);
  M.classList.remove('ckmv', 'ckbkL'); void M.offsetWidth; M.classList.add('ckmv'); }
ckMis = dayPw(ckMis);   // §B-戰力：跟建議戰力比，用平常的（夜貓子不分白天晚上）
