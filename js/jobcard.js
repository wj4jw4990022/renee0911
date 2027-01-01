// §B1-卡 §D2-看　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · jobcard.js：轉職卡和招式卡（方絢 1/1「轉職的時候，也要讓玩家之後轉職之後會是怎樣的分支走勢跟技能還有後續效果」「草圖可」）
//   同一張卡四種用法：pick 10 級選路（兩條路各一頁，看完按綠色按鈕、再按一次才算選）、look 只看兩條路（不能選）、
//   mine 他現在的招式（學會的亮、還沒學的暗）、new 神殿演完「學會新招」（只講那一招）
//   上面那格演招式（jobdemo.js）；一句話在 JC_ONE（Claude 初稿，等 Duet 的版本回來換掉）；數字照招式書 skillbook.js，收在問號裡
//   卡是小卡（openPop），開著時時間停住；從大事對話頁開的，關掉後時間繼續停著（對話頁自己管）
'use strict';
// 每一招一句白話（最多 22 個字，不寫倍數和百分比）
const JC_ONE = {
  重擊:'用力砍一下，比平常痛很多。', 三連射:'一口氣多射兩箭。', 火球:'先丟一顆火球，再接著打。', 偷襲:'趁怪沒注意，打在要害上。',
  怒氣:'被打、打中怪都會累積怒氣，越高打得越痛。', 旋風斬:'轉一圈，身邊整群怪都砍到。', 捨命一擊:'拿自己的血，換一記很痛的。', 無雙:'把怒氣一次用光，連砍好幾刀。',
  鐵壁:'舉盾 3 秒，更容易擋住，誰打他就撞誰。', 怒吼:'把整群怪引過來，牠們打人變輕。', 逆守之刃:'剛才擋下多少，就加上去砍回整群。', 神聖守護:'快倒下時保住最後一口氣。一個月一次。',
  鷹眼:'沒被打到的時候，箭越射越快。', 箭雨:'箭從天上落下來，整群怪都中。', 獵鷹:'叫老鷹纏住跑最快的那隻 3 秒。', 暴風箭雨:'站著不動 3 秒，箭一直落在整群怪身上。',
  瞄準:'先瞄 1 秒，這一箭一定打中要害。', 貫穿箭:'一箭射穿一整排怪。', 破甲箭:'再硬的怪也擋不住他的箭。', 致命一箭:'瞄很久，射出最痛的一箭。',
  冰凍:'把一隻怪凍住 3 秒，動不了。', 爆炎:'炸一大團火，凍住的怪炸得更痛。', 冰霜地面:'地上結冰，整群怪跑得很慢。', 隕石:'念一段咒，砸下一顆大石頭。',
  聖光:'一道光打向怪，順便幫自己補血。', 治癒:'停下來 1 秒，補回一大口血。', 淨化光圈:'腳下一圈光，他慢慢補血、怪一直受傷。', 復活:'倒下時自己站起來。一個月一次。',
  影分身:'放出影子，一半的怪跑去打影子。', 飛鏢亂舞:'一把飛鏢撒向整群怪。', 背刺:'繞到背後，打在要害上。', 影殺:'穿過整群怪，快倒的直接解決。',
  煙霧彈:'丟一顆煙霧彈，4 秒內很難打到他。', 旋舞:'在怪堆裡轉著穿過去，經過的都砍一刀。', 閃身反擊:'閃開的那一下，順手回砍一刀。', 千刃亂舞:'4 秒內幾乎打不到他，連砍六刀。' };
// 每條路：一句話、三個小標（選了以後會怎樣）、他為什麼想走
const JC_PATH = {
  sword:['被打也會變強，越打越痛。', ['拿雙手劍', '不用魔力，改用怒氣', '爆擊 +10%'], '想衝上去砍'],
  knight:['舉盾擋在前面，擋住還會撞回去。', ['拿單手劍和盾', '用魔力', '防禦 +4%　格擋 +12%'], '想要有盾牌擋著'],
  hunter:['站遠遠的，越射越快。', ['拿弓', '用魔力', '攻速 +10%　連擊 +12%'], '想一直射、不想停'],
  xbow:['慢慢瞄，一箭很痛。', ['拿弩', '用魔力', '爆擊 +12%'], '想站遠一點慢慢瞄'],
  fire:['用冰拖住怪，再用火炸。', ['拿法杖', '用魔力', '怪有時候打不出手'], '想用大招轟'],
  priest:['邊打邊補血，撐得久。', ['拿短杖', '用魔力', '回復 +10%　血量多兩成'], '想要能自己補血'],
  assassin:['出手快，用影子騙怪。', ['拿飛鏢', '用魔力', '攻速 +10%　爆擊 +14%'], '想搶先出手'],
  rogue:['在怪堆裡跳舞，很難打到他。', ['拿雙刀', '用魔力', '閃避 +12%'], '想要閃得開'] };
const jcMoves = br => Object.keys(SB).filter(n => SB[n].of === br).sort((a, b) => SB[a].at - SB[b].at);   // 那條路的四招，照學到的順序
const jcBase = cls => Object.keys(SB).find(n => SB[n].of === cls && !SB[n].at);   // 轉職前那一招
// 問號裡的數字：效果照招式書那句，加上花多少、隔多久
function jcNum(n){ const q = SB[n]; if (!q) return ''; const c = q.no ? '不用放，學會就一直有' : [q.mp ? `魔力 ${q.mp}` : '', q.rg ? `怒氣 ${q.rg}` : '', q.cd ? `冷卻 ${q.cd} 秒` : '沒有冷卻'].filter(Boolean).join('、'); return `${q.d}。${c}。`; }

// ---------- 開卡 ----------
// o：mode、pg 先開哪一頁、sel 亮哪一格（-1＝轉職前那招）、onPick(k) 選好了
let JC = null;
function jcOpen(o){ const h = H(); if (!h) return; const brs = BRANCHES_OF(h.cls), two = o.mode === 'pick' || o.mode === 'look';
  JC = Object.assign({ mode:'mine', pg:0, sel:0, arm:0, t0:performance.now(), brs:two ? brs : [h.br], dr:typeof DR !== 'undefined' && !!DR }, o);
  if (two && o.pg == null) { const w = jcWant(h); JC.pg = w.r ? 0 : Math.max(0, brs.indexOf(w.k)); }
  if (!two && !h.br) { JC.brs = []; JC.sel = -1; }   // 還沒轉職：只有轉職前那一招
  else if (!two && o.sel == null) JC.sel = Math.max(0, (h.job || 1) - 1);
  const T = { pick:'轉職・選一條路', look:'轉職・先看兩條路', mine:`招式・${h.name}`, new:'招式・學會新招' }[JC.mode];
  openPop('<div class="jc" id="jcBox"></div>', T, '戰力', 0, 1); $('mission').classList.add('jcz'); $('mBox').dataset.pt = 'purple';
  $('popX').onclick = jcShut; $('mission').onclick = e => { if (e.target.id === 'mission') jcShut(); };
  jcDraw(); jcLoop(); }
// 關卡：從對話頁開的，關掉後時間繼續停著（closeMission 會把時間打開，對話頁還開著就再停回去）
function jcShut(){ const dr = typeof DR !== 'undefined' && !!DR; JC = null; $('mission').classList.remove('jcz'); closeMission(); if (dr) S.paused = true; }
const jcOn = () => !!JC && !!document.getElementById('jcBox') && $('mission').classList.contains('on');   // 別的程式直接關小卡只是藏起來、內容還在，所以也要看小卡開著沒
function jcDraw(){ const bx = document.getElementById('jcBox'), h = H(); if (!bx || !JC) return; const m = JC.mode, two = m === 'pick' || m === 'look', br = JC.brs[JC.pg], B = br && BRANCH[br];
  const mv = br ? jcMoves(br) : [], base = jcBase(h.cls), cur = JC.sel < 0 || !br ? base : mv[JC.sel], have = two ? 0 : (h.job || 0), lvOf = i => JOB_LV[i + 1];
  const st = i => i < 0 ? ['一開始就會', ''] : two ? (m === 'pick' && h.jobRe && h.lv >= lvOf(i) || !i ? ['轉職就會', ''] : [`${lvOf(i)} 級學到`, ' b']) : m === 'new' && i === have - 1 ? ['新招', ' n'] : i < have ? ['已經學會', ''] : [`${lvOf(i)} 級學到`, ' gy'];
  const tile = (n, i) => `<button class="pb ns jct${(i < 0 ? JC.sel < 0 : JC.sel === i) ? ' on' : ''}${!two && i >= have ? ' lk' : ''}" data-jc="t${i}"><small>${i < 0 ? '1 級' : lvOf(i) + ' 級'}</small><img src="${skIconUrl(n)}" alt=""><b>${n}</b><em>${i < 0 ? CLS[h.cls].n : B.n[i]}</em></button>`;
  const w = m === 'pick' ? jcWant(h) : null, wt = !w ? '' : w.r ? `${h.name}兩條都可以，聽你的` : w.k === br ? `${h.name}比較想走這條：${TRAITS[w.t].n}，${JC_PATH[br][2]}` : '';
  const ext = h.cls === 'thief' && !two ? `<div class="jcex">盜賊一直都有：<b${TIPA('問號', '偷竊', '打倒怪三成機率多拿半份金幣')}>偷竊</b>、<b${TIPA('問號', '眼尖', '撿到寶箱的機率 ×1.5')}>眼尖</b></div>` : '';
  const s = st(JC.sel < 0 || !br ? -1 : JC.sel), nm = !br ? CLS[h.cls].n : two ? B.n[0] : jobName(h);
  bx.innerHTML = `<div class="jcsw">${two ? '<button class="pb ns jcnv l" data-jc="pv" aria-label="上一條路">‹</button><button class="pb ns jcnv r" data-jc="nx" aria-label="下一條路">›</button>' : ''}<canvas id="jcCv" width="300" height="164"></canvas>${two ? `<span class="jcdo">${JC.brs.map((_, i) => `<i class="${i === JC.pg ? 'on' : ''}"></i>`).join('')}</span>` : ''}</div>
    <div class="jcnm"><b>${esc(nm)}</b><span>${br ? JC_PATH[br][0] : '10 級可以去神殿轉職。'}</span></div>
    ${br && m !== 'new' ? `<div class="jcch">${JC_PATH[br][1].map(c => `<span>${c}</span>`).join('')}</div>` : ''}${wt ? `<div class="jcwt">${esc(wt)}</div>` : ''}
    <div class="jchn">${m === 'new' ? `${esc(h.name)}現在走到這裡` : br ? '點一格，看那一招' : ''}</div>
    <div class="jcrd${two ? '' : ' five'}">${(two ? [] : [tile(base, -1)]).concat(mv.map(tile)).join('<i class="jcar">›</i>')}</div>
    <div class="pb ns jcdt"><div class="jcdh"><img src="${skIconUrl(cur)}" alt=""><b>${cur}</b><span class="jctg${s[1]}">${s[0]}</span><span class="rsp"></span><b class="jcq"${TIPA('問號', cur, jcNum(cur))}>${IC('問號', 2)}</b></div><p>${JC_ONE[cur] || esc(SB[cur].d)}</p></div>${ext}
    ${m === 'pick' ? `<button class="pb au jcgo${JC.arm ? ' arm' : ''}" data-jc="go"><b>${JC.arm ? `確定走${B.n[0]}？再按一次` : `走${B.n[0]}這條路`}</b></button><div class="jcft">選了就不能換。${JC.pg ? '往右滑看' + BRANCH[JC.brs[0]].n[0] : '往左滑看' + BRANCH[JC.brs[1]].n[0]}。</div>` : ''}
    ${m === 'mine' && !br ? `<button class="pb jcgo2" data-jc="look"><b>先看兩條路 ›</b></button>` : ''}${m === 'look' ? '<div class="jcft">10 級他來問的時候才選。左右滑看另一條。</div>' : ''}`;
  bx.querySelectorAll('[data-jc]').forEach(b => b.onclick = () => jcTapIn(b.dataset.jc));
  if (two && !bx.dataset.sw) { bx.dataset.sw = 1; let x0 = null; bx.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive:true }); bx.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 50) jcTapIn(dx < 0 ? 'nx' : 'pv'); }, { passive:true }); } }
function jcTapIn(k){ if (!JC) return; const n = JC.brs.length;
  if (k === 'pv' || k === 'nx') { JC.pg = (JC.pg + (k === 'nx' ? 1 : n - 1)) % n; JC.sel = 0; JC.arm = 0; JC.t0 = performance.now(); }
  else if (k[0] === 't') { JC.sel = +k.slice(1); JC.arm = 0; JC.t0 = performance.now(); }
  else if (k === 'look') { jcOpen({ mode:'look' }); return; }
  else if (k === 'go') { if (!JC.arm) { JC.arm = performance.now(); } else { const br = JC.brs[JC.pg], f = JC.onPick; jcShut(); if (f) f(br); return; } }
  jcDraw(); }
// 上面那格一直重播；「再按一次」3 秒沒按就變回來（開著問號說明時不算秒）。都用真實時間，不存檔
let JC_LP = 0;
function jcLoop(){ if (JC_LP) return; JC_LP = 1; const step = () => { if (!jcOn()) { JC_LP = 0; if (JC) { JC = null; $('mission').classList.remove('jcz'); if (typeof DR !== 'undefined' && DR) S.paused = true;   /* 被別的程式關掉：對話頁還開著，時間繼續停 */ } return; } const cv = document.getElementById('jcCv'), h = H();
    if (JC.arm) { if (document.querySelector('.tipbox.on')) JC.arm = performance.now(); else if (performance.now() - JC.arm > 3000) { JC.arm = 0; jcDraw(); } }
    if (cv && h) { const br = JC.brs[JC.pg], n = JC.sel < 0 || !br ? jcBase(h.cls) : jcMoves(br)[JC.sel], L = JCD.len(n); JCD.draw(cv, n, (performance.now() - JC.t0) % L, JC.sel < 0 ? 0 : JC.sel + 1); }
    requestAnimationFrame(step); }; requestAnimationFrame(step); }

// ---------- 轉職那一題 ----------　§B1-卡-問
// 「看看兩條路」不算回答：開卡，選好了才把那條路帶進回答（fin＝原本按下去要做的事，帶第幾顆）。回傳 true＝這一下我接走了
function jcTap(q, i, fin){ if (!q || q.key !== 'job' || !q.data || !q.data.first || q.data.pick || i !== 0 || offline) return false;
  jcOpen({ mode:'pick', onPick:k => { if (S.q !== q) return; q.data.pick = k; q.opts = [`走${BRANCH[k].n[0]}這條路`]; fin(0); } }); return true; }
// 再轉職：選項上面多一行「會學到新招 ○○　看一下」
function jcRow(q){ const n = q && q.key === 'job' && q.data && q.data.nw; return n && SB[n] ? `<button class="pb ns jcrow" data-jcs="1"><img src="${skIconUrl(n)}" alt=""><span>會學到新招 <b>${n}</b></span><u>看一下 ›</u></button>` : ''; }
function jcRowBind(root, q){ const b = root && root.querySelector('[data-jcs]'); if (b) b.onclick = e => { e.stopPropagation(); const h = H(); if (S.q !== q || !h.br) return; jcOpen({ mode:'mine', sel:Math.min(3, h.job || 0) }); }; }

// ---------- 神殿演完：學會新招 ----------　§B1-卡-新
// 記號在他身上（h.skNew＝{ j 第幾次轉職, w 哪一週記的 }），不靠那句話有沒有講：神殿那段和那句話都不在排隊了、畫面空了才跳；跳出來那一刻就清掉
// 超過 12 週沒機會跳就不跳了（招式頁還是看得到）；換代記號跟著那位勇者走
function jcNewTick(){ try { if (typeof S === 'undefined' || !S || offline || S.needPick) return; const h = H(); if (!h || !h.skNew) return;
    if (h.skNew.w == null) h.skNew.w = dk();
    if (!h.br || !h.job || dk() - h.skNew.w > 12 || ['dead', 'dying', 'retired', 'left'].includes(h.act)) { delete h.skNew; return; }
    const busy = () => { JC_RDY = 0; };
    if (h.jobN) return busy();   // 一次跨兩次轉職：等下一題問完，只跳最高那一招
    if (h.jobUp || (S.lfeQ || []).some(x => x.k === 'jobup') || (S.flSay || []).some(x => x.k === 'jobup') || (typeof LFE !== 'undefined' && LFE)) return busy();   // 神殿那段、他那句話還沒完
    if (S.q || (S.qq || []).length || (typeof DGN !== 'undefined' && DGN.on) || typeof abBusy !== 'function' || abBusy(h) || (typeof popHold === 'function' && popHold()) || (typeof gwHold === 'function' && gwHold())) return busy();
    if (!JC_RDY) { JC_RDY = 1; return; }   // 連著兩次（隔 3 秒）都空才跳：他剛講完那句，隔一下
    JC_RDY = 0; delete h.skNew; save(); jcOpen({ mode:'new', sel:h.job - 1 }); } catch (e) { console.error(e); } }
let JC_RDY = 0;   // 上一次檢查是不是空的（不存檔）
if (typeof setInterval === 'function') setInterval(jcNewTick, 3000);

// ---------- 打怪時點招式小方塊 ----------　§D2-看-點
function jcChip(n){ const h = H(), q = SB[n]; if (!h || !q || S.q) return;   /* 他正在問你話：不開，免得蓋住問題框 */ const K = h.sb || {}, cd = K.cd && K.cd[n] || 0, mo = n === '神聖守護' ? h.grdMo === S.day : n === '復活' ? h.revMo === S.day : false;
  const w = mo ? '這個月用過了' : q.no ? '一直都有，不用放' : cd > 0 ? `還要等 ${Math.ceil(cd)} 秒` : q.rg && (K.rage || 0) < q.rg ? `怒氣還差 ${Math.ceil(q.rg - (K.rage || 0))} 才能放` : q.mp && !isRage(h) && (h.mpv ?? maxMp(h)) < q.mp ? `魔力不夠（要 ${q.mp}）` : '現在可以放';
  openPop(`<div class="jc"><div class="pb ns jcdt"><div class="jcdh"><img src="${skIconUrl(n)}" alt=""><b>${n}</b><span class="rsp"></span><b class="jcq"${TIPA('問號', n, jcNum(n))}>${IC('問號', 2)}</b></div><p>${JC_ONE[n] || esc(q.d)}</p><p class="jcw">${w}</p></div><button class="pb jcgo2" id="jcAll"><b>看全部招式 ›</b></button></div>`, `招式・${h.name}`, '戰力', 0, 1);
  $('mBox').dataset.pt = 'purple'; $('jcAll').onclick = () => { const i = h.br ? jcMoves(h.br).indexOf(n) : -1; closeMission(); openSheet('hero', 'skill'); m10Sk(i); }; }   // §K4-1-招（方絢 1/1）：看全部招式到「招式」頁

// 狀態那排舊的按鈕名字
{ const p0 = pageBtn; pageBtn = function(k){ if (k === 'hf_sk') { openSheet('hero', 'skill'); return true; } return p0.apply(this, arguments); }; }
if (typeof window !== 'undefined') Object.assign(window, { jcOpen, jcTap, jcChip });
