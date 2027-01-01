// §H3 §H8 §H9 §H2 §K4-3　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · office9.js：v19.10 第 9 批：事務所 6 頁（K4-3a 設施第二版、K4-3b 助理甲、K4-3c 寶物庫甲、K4-3d 名聲甲、K4-3e 收支甲、K4-3f 歷代甲）、助理與採集工（H9）、寶物庫（H8）、事務所外觀（設-5）
'use strict';
const ofPop = (html, t, ic = '事務所') => { openPop(html, t, ic); const ok = $('popOk'); if (ok) ok.remove(); $('mBox').querySelectorAll('[data-of]').forEach(b => b.onclick = e => { e.stopPropagation(); ofBtn(b.dataset.of); }); };
const sqN = (n, on) => `<span class="osq">${Array.from({ length:n }, (_, i) => `<i class="${i < on ? 'on' : ''}"></i>`).join('')}</span>`;
// ================= 設施（設-1～設-5）：施工中那間不能用 =================
const FAC_IC = { intel:'情報站', dorm:'休息', gym:'訓練室', lounge:'酒窖', guest:'事務所' };   // v22.16：五間（醫務室改成捐錢給診所、廚房併進交誼廳）
const facLv = k => S.build && S.build.k === k ? S.build.was : S.office[k] || 0;
const buildDays = to => to <= 1 ? 1 : to === 2 ? 2 : 3;
const facLock = k => officeMax(k) ? '' : k === 'dorm' ? '第 4 級開放' : '第 5 級開放';   // v21.49（開發者 12/12 選甲）：徒弟的房間第 4、7、11 級各開一級
// v22.16：設施頁的剖面圖、診所捐錢在 js/office5.js（facView）
const facTop = k => facSix(k) ? 6 : OFFICE[k].max || 5;   // §H3-6：還沒到條件的，照舊寫最高 5 級
function facPop(k){ const l = facLv(k), O = OFFICE[k], mx = officeMax(k), c = officeCost(k, l), bd = S.build && S.build.k === k, lk = facLock(k);
  const nx = l < mx && l < facTop(k), busy = S.build && !bd;
  ofPop(`<div class="bzhd"><span class="pb ns bzic">${IC(FAC_IC[k], 4)}</span><div><b class="f16">${l} 級（${l < facTop(k) && mx < facTop(k) && mx ? `現在能升到 ${mx} 級，以後最高 ${facTop(k)} 級` : mx ? `最高 ${facTop(k)} 級` : '還沒開放'}）</b>${sqN(Math.max(O.max || 3, mx), l)}</div></div>
    <div class="pb ofc mtb"><div><span>現在</span><b>${l ? O.d[l - 1] : '還沒蓋'}</b></div>${nx ? `<div><span>下一級</span><b>${O.d[l]}</b></div><div><span>升級</span><b>${fmt(c)} 金・施工 ${buildDays(l + 1)} 週（這段不能用）</b></div>` : `<div><span>下一級</span><b>${lk || (bd ? '施工中' : l >= facTop(k) ? '已經最高' : k === 'dorm' ? `事務所第 ${[4, 7, 11][l] || 11} 級開放` : facWait())}</b></div>`}<div><span>維護</span><b>每月付 5 金</b></div></div>
    ${bd ? `<div class="f14 mu bzc">施工中，還要 ${Math.max(1, S.build.until - dk())} 週</div>` : ''}${nx && !bd && !busy ? payShort(c) : ''}<div class="bzbt"><button class="pb au" data-of="build_${k}" ${nx && !bd && !busy && S.gold >= c && !DKR.lock() ? '' : 'disabled'}>${l >= facTop(k) ? '已經最高' : !nx && l && !bd ? '還不能升' : busy ? '另一間在施工' : l ? `升到 ${l + 1} 級` : '蓋'}</button><button class="pb" data-of="no">${bd || busy || !nx ? '好' : '先不要'}</button></div>`, O.n, FAC_IC[k]); }
function facBuild(k){ const l = facLv(k), c = officeCost(k, l); if (S.build || S.gold < c || l >= officeMax(k) || DKR.stop()) return;
  f5Flush('built', k); S.gold -= c; finAdd('office', -c); S.build = { k, was:l, to:l + 1, until:dk() + buildDays(l + 1) }; S.office[k] = 0;
  ev('good', '施工', `${OFFICE[k].n}開工了（${buildDays(l + 1)} 週），這段時間不能用`); closeMission(); renderAll(); }
function facTick(){ const b = S.build; if (!b || dk() < b.until) return; S.office[b.k] = b.to; S.build = null; bdEv(b.k, b.to, `${OFFICE[b.k].n}${b.to > 1 ? `升到 ${b.to} 級` : '蓋好了'}：${OFFICE[b.k].d[b.to - 1]}`); }   // §H3-5-演：馬上能用；揭幕演完才寫這一行（feel5.js）
// ================= 採集工（v22.10 開發者 12/15「依建議」：拿掉助理留下的程式：助理頁、徵人、薪水、臨時吩咐、安全底線） =================
// 商會的金秤、鬥技場商人（story.js）：素材不能賣了，改成素材委託、採購單的報酬多一成（方絢 12/27 素材不能賣；改成什麼是 Claude 定的）
const rwK = () => scaleK() * (typeof stT === 'function' && stT('mer', 0) ? 1.1 : 1), mqRw = q => Math.round(q.reward * rwK()), poRw = c => Math.round(c.price * rwK());
const scaleK = () => 1 + .1 * ((S.vault && S.vault.mscale) ? S.vault.mscale.lv || 1 : 0);   // 商會的金秤：一級一成
// 採集工分地區（開發者 12/15「採集工有分地區」）：各區請當地人；薪水各區不同（約那區一位每月採的東西賣價的一半）
const SAFE_WAGE_Z = [20, 50, 140, 240, 400, 550, 570];
// 各區據點交情分開算（S.outA[區]，0～100）；舊存檔第一次讀時照原本共用的據點交情
const OUT_LV = [10, 35, 70], OUT_LVN = ['還不熟', '普通', '好', '很要好'];
function outA(z){ S.outA = S.outA || {}; if (S.outA[z] == null) S.outA[z] = S.bz && S.bz.out ? S.bz.out.a || 0 : 0; return S.outA[z]; }
function outAdd(z, v){ z = +z; if (!(z >= 1 && z <= 6)) return; outA(z); S.outA[z] = clamp(S.outA[z] + v, 0, 100); }
// 交情越好採集位越多：普通 1 位、好 2 位、很要好 3 位；草原不看交情
const safeCap = z => +z === 0 ? 3 : OUT_LV.filter(t => outA(z) >= t).length;
const safeMax = z => Math.min(S.safe[z].lv, safeCap(z));
const asWage = () => Object.keys(S.safe || {}).reduce((a, z) => a + S.safe[z].w * safeWage(z), 0);   // 採集工薪水
// v21.49（開發者 12/12 選丙，草圖確認）：助理頁改成「人手」——上面安全點的採集工、下面徒弟
function crewView(){ const safe = Object.keys(S.safe || {}).map(z => { const s = S.safe[z]; return `<button class="pb ns asl2 assr" data-of="safe_${z}"><span>${esc(CELL_N[z][0])}</span><b>採集工 ${s.w}/${safeMax(z)} 人・每週 ${s.w} 草藥・兩週 ${s.w} 礦 ›</b></button>`; }).join('');
  return `<div class="pb ns ofc asw asw2"><div class="ash2"><span class="f14 mu">採集工</span><button class="pb ns" data-of="safenew">＋ 開設</button></div>${safe || '<small class="mu asn">還沒有：請一位，每週幫你去採素材</small>'}</div>
    <div class="pb ns ofc asw asw2"><div class="ash2"><span class="f14 mu">徒弟</span></div>${typeof pupilCard === 'function' ? pupilCard() : ''}</div>`; }
function wagePay(){ const w = asWage(); if (!w) return; S.gold -= w; finAdd('wage', -w); }
// 採集工、安全點（H9 新工作）
const SAFE_COST = [300, 900, 1600, 2500, 3600, 5000, 6800];
function safeNewPop(){ const L = [...Array(Math.min(6, topZ()) + 1).keys()].filter(z => !(S.safe || {})[z] && (!z || zgOn('safe')));   // §K0-3：森林的安全點等「採集點」那張卡
  ofPop((L.map(z => { const ok = safeCap(z) >= 1; return `<div class="pb ns bzpo"><div><b>${esc(CELL_N[z][0])}</b><small>${fmt(SAFE_COST[z])} 金・每月一位採集工 ${safeWage(z)} 金${opFr(z) ? '・便宜 10%' : ''}${ok ? '' : `・要跟${OUTPOST_N[z]}的人交情普通以上`}</small></div><button class="pb au" data-of="safeok_${z}" ${ok && S.gold >= SAFE_COST[z] ? '' : 'disabled'}>開設</button></div>`; }).join('') || `<div class="f14 mu bzc">${topZ() && !zgOn('safe') ? '現在能開的都開了，森林的要再等等' : '能開的路線都有採集工了'}</div>`) + (L.length ? '<div class="f14 mu bzc">月底付薪水，下個月初把採到的東西送回倉庫。</div>' : ''), '請採集工', '採集籃'); }
function safeOk(z){ if (S.gold < SAFE_COST[z]) return; S.gold -= SAFE_COST[z]; finAdd('office', -SAFE_COST[z]); if (!safeAny()) S.sfN = 1;   /* 第一次開：第一次送貨要演（safego.js） */ S.safe = S.safe || {}; S.safe[z] = { lv:1, w:1, bag:{} }; if (S.featNew && !featOn('gath')) S.featOpen.push(28);   /* 自己先開了：不用再教 */ ev('good', '採集工', `在${CELL_N[z][0]}請了一位採集工，每週去採`); closeMission(); renderAll(); safeSee(z); save(); }
function safePop(z){ const s = S.safe[z], uc = Math.round(SAFE_COST[z] * 1.5), cap = safeCap(z), mx = safeMax(z), upOk = s.lv < 3 && cap > s.lv;
  const fr = +z === 0 ? '' : `<div><span>交情</span><b>${OUTPOST_N[z]}・${OUT_LVN[cap]}（普通 1 位、好 2 位、很要好 3 位）</b></div>`;
  ofPop(`<div class="pb ofc mtb"><div><span>採集工</span><b>${s.w} 位（最多 ${mx} 位）</b></div>${fr}<div><span>每位</span><b>每週 1 個${GATH_N[z][1]}、每兩週 1 個${GATH_N[z][0]}</b></div>${s.bag && Object.values(s.bag).some(n => n > 0) ? `<div><span>這個月採到</span><b>${Object.keys(s.bag).filter(k => s.bag[k] > 0).map(k => `${gathNm(k)} ×${s.bag[k]}`).join('、')}</b></div>` : ''}<div><span>薪水</span><b>每位每月 ${safeWage(z)} 金${opFr(+z) ? '・便宜 10%' : ''}</b></div><div><span>運回倉庫</span><b>月初驛站送回（運費 ${5 + +z * 5} 金）</b></div></div>
    <div class="bzbt"><button class="pb" data-of="sw_${z}_1" ${s.w < mx ? '' : 'disabled'}>多請一位</button><button class="pb" data-of="sw_${z}_0" ${s.w > 0 ? '' : 'disabled'}>辭掉一位</button>${s.lv < 3 ? `<button class="pb au" data-of="sup_${z}" ${upOk && S.gold >= uc ? '' : 'disabled'}>${upOk ? `多一個採集位（${gIC(fmt(uc))}）` : `交情${OUT_LVN[s.lv + 1]}才能多一個採集位`}</button>` : ''}</div>`, CELL_N[z][0], '森林'); }
function safeWeek(){ Object.keys(S.safe || {}).forEach(z => { const s = S.safe[z]; s.bag = s.bag || {}; const g = 'g' + z + '_1', o = 'g' + z + '_0';   // v21.49（開發者 12/12 選甲）：採集工每週採
  s.bag[g] = (s.bag[g] || 0) + s.w; if (dk() % 2 === 0) s.bag[o] = (s.bag[o] || 0) + s.w; }); }   // 採集工分地區（開發者 12/15）：每位每週 1 個草藥、每兩週 1 個礦
function safeDay(){ Object.keys(S.safe || {}).forEach(z => { const s = S.safe[z]; s.bag = s.bag || {};   // 每個月驛站送回倉庫一次
  { const cap = safeCap(z); if (s.w > cap) { const n = s.w - cap; s.w = cap; ev('warn', '採集工', `${CELL_N[z][0]}有 ${n} 位採集工辭職了：跟${OUTPOST_N[z]}的人交情變淡，當地人不想再替你做`); } }   // 採集工分地區（開發者 12/15 選乙）：交情掉了，多出來的月底自己辭職
  }); safeSend(); }   // 送回倉庫：safego.js（第一次有畫面）
// 年度總結、月報（⑤記帳月報）
const FIN_N = { cut:'委託報酬', hunt:'打怪抽成', dun:'金錢副本' /* §F3-洞-2 */, treat:'請他吃喝、送禮', merc:'同行傭金', biz:'跑業務', ag:'事務所任務', mat:'寶箱、素材', shop:'商店', svc:'工錢、跑腿', care:'幫他付房租、零用錢', smith:'鐵匠、加工', upkeep:'設施維護、開銷', cbrent:'王都分部房租', cbopen:'王都分部開張費', pay:'勇者薪酬', wage:'採集工薪水', office:'蓋設施', loan:'借錢', heal:'還神官', cure:'神官救治', recycle:'回收', trav:'車費', pot:'藥水' /* §D3-3b v23.09 */, evi:'突發收入', evo:'突發支出', other:'其他' };
function yearSum(){ const L = (S.finH || []).slice(-12), inc = L.reduce((a, x) => a + Object.values(x.c || {}).filter(v => v > 0).reduce((s, v) => s + v, 0), 0), out = L.reduce((a, x) => a + Object.values(x.c || {}).filter(v => v < 0).reduce((s, v) => s - v, 0), 0);
  S.yearRep = S.yearRep || []; S.yearRep.push({ y:Math.floor(S.day / 12), inc, out, g:S.gold, lv:H().lv, who:'' });
  return S.yearRep[S.yearRep.length - 1]; }   // 年結只留一筆（開發者 12/15「依建議」）：動態不再另寫「你整理了今年的帳」，數字交給年終那一筆（monthcard.js yearEnd）用
// ================= 寶物庫（H8）：放著就全部有效的寶物、鎮店之寶 =================　§E2-1 §E2-守
Object.assign(TREASURES, { compass:{ n:'旅人的指南針', z:-1, d:'路痴也不會在岔路走錯' }, harp:{ n:'吟遊詩人的豎琴', z:-1, d:'每個月心情好一點' }, moon:{ n:'月光項鍊', z:-1, d:'晚上攻擊 +5%', night:.05 } });   // §H8 寶-1（方絢 1/1）：字照實際寫；月光項鍊補上作用（晚上 8 點到早上 6 點，combat.js）
const SHOPT = { elf:['精靈伯爵的信物', '跟貴族王室的交情漲得快', '貴族的 A 級案子偶爾謝禮'], mscale:['商會的金秤', '素材委託、採購單多一成', '商會的 A 級案子做完'], medal:['王國勳章', '名聲漲得快一點', '貴族王室的案子做完、打倒魔王'],
  crystal:['預言水晶', '情報站的情報多一點', '地下的 A 級案子'], belt:['老舊的冠軍腰帶', '新勇者一進來比較信任你，最高到 60', '每拿一次武鬥大會冠軍'], rack:['歷代勇者的劍架', '每送走一位，口碑好一點', '送走第一位勇者時'] };
const V_NEED = [0, 1, 3, 5, 7];
const vault = () => (S.vault = S.vault || {});
// §E2-1（方絢 1/1「寶物只要事務所有，勇者都一並受用，不要限制勇者身上可以帶幾個」）：寶物庫裡有的全部有效，沒有「帶在身上」這件事。加成在 sim.js ch()
// 每種效果：[資料欄位, 短名字, 正負號, 寶物小框寫的長名字]；guard 實際 ×0.8（combat.js），畫面寫實際的
const TRE_FX = [['pw', '攻擊', '+', '攻擊'], ['hp', 'HP', '+', 'HP'], ['guard', '受到的傷害', '-', '受到的傷害'], ['gold', '打怪的錢', '+', '打怪的錢'], ['calm', '壓力累積', '-', '壓力累積'], ['luck', '好運', '+', '好事更常發生、瀕死時更容易有人救'], ['night', '晚上攻擊', '+', '晚上攻擊']];
const trePc = (f, v) => String(Math.round(v * (f === 'guard' ? 80 : 100) * 10) / 10);
const treTxt = (k, lv) => { const T = TREASURES[k]; if (!T) return ''; const L = TRE_FX.filter(f => T[f[0]]).map(f => `${f[3]} ${f[2]}${trePc(f[0], T[f[0]] * (1 + .2 * ((lv || 1) - 1)))}%`); return L.length ? L.join('、') : T.d; };   // 這個寶物現在這一級加多少
const treOwn = () => Object.keys(TREASURES).filter(k => (S.vault || {})[k]);   // 只數給勇者用的（鎮店之寶不算）
const treSum = () => TRE_FX.map(f => [f[1], f[2], ch(null, f[0]), f[0]]).filter(x => x[2] > 0).map(x => [x[0], `${x[1]}${trePc(x[3], x[2])}%`, x[3]]);   // 全部加起來：跟戰鬥用同一個 ch()
const treSumT = n => { const L = treSum().map(x => `${x[0]} ${x[1]}`); return n && L.length > n ? L.slice(0, n).join('、') + '…' : L.join('、'); };
const TRE_FIC = { pw:'戰力', hp:'體力', guard:'防具', gold:'金幣', calm:'壓力', luck:'心情', night:'月亮' };
// 放進寶物庫：回傳 new（新的）、up（升級）、dup（重複，存著）、max（滿級，換金幣 g）
function vPut(V, k){ if (!V[k]) { V[k] = { lv:1, dup:0, who:[] }; return 'new'; } const e = V[k]; if (e.lv >= 5) return 'max'; e.dup = (e.dup || 0) + 1; if (e.dup >= V_NEED[e.lv]) { e.dup = 0; e.lv++; return 'up'; } return 'dup'; }
const vMaxG = k => TREASURES[k] ? 600 * (Math.max(0, TREASURES[k].z) + 1) : 1500;
function vaultAdd(k, quiet){ if (!TREASURES[k] && !SHOPT[k]) return; const V = vault(), T0 = TREASURES[k], nm = T0 ? T0.n : SHOPT[k][0], r = vPut(V, k), e = V[k]; { const h = typeof H === 'function' ? H() : null; if (h && h.wish && h.wish.k === 'treasure' && h.wish.t === k) h.wish.p = 1; }   /* 檢查員 1/1：商隊、拍賣會買到也算心願做到 */
  if (r === 'new') { if (!quiet) ev('good', '寶物', `「${nm}」放進寶物庫了`); return r; }
  if (r === 'max') { const g = vMaxG(k); S.gold += g; finAdd('other', g); if (!quiet) ev('good', '寶物', `又拿到「${nm}」，已經滿級，換了 ${fmt(g)} 金`); return r; }
  if (!quiet) ev('good', '寶物', r === 'up' ? `「${nm}」升到 ${e.lv} 級` : `又拿到「${nm}」（再 ${V_NEED[e.lv] - e.dup} 個升 ${e.lv + 1} 級）`); return r; }
const CK_TRE_NEW = .3;   // §E2-5-寶（方絢 12/29 選甲）：金箱挑寶物時，三成的機會先從還沒有的裡面挑
function vaultFind(z, wide){ const h = H(); let L = Object.keys(TREASURES).filter(k => (wide ? TREASURES[k].z >= 0 && TREASURES[k].z <= z : TREASURES[k].z === z) || (TREASURES[k].z === -1 && chance(.15))); if (!L.length) return;   /* wide＝金箱（ware.js openChest2）：這一區和前面所有區；魔王、故事給的照舊只挑那一區 */
  if (wide) { const N = L.filter(k => !vault()[k]); if (N.length && chance(CK_TRE_NEW)) L = N; } const k = pick(L);
  if (h.wish && h.wish.k === 'treasure' && h.wish.t === k) h.wish.p = 1; addFame(5); remember('treasure', { n:TREASURES[k].n }); logLife(`找到寶物「${TREASURES[k].n}」`);
  ev('good', '寶物', `${h.name}在${ZONES[z] ? ZONES[z].n : '魔王的巢穴'}找到「${TREASURES[k].n}」，放進寶物庫`); vaultAdd(k, true); if (!offline) (typeof CX_SAY !== 'undefined' && CX_SAY ? t => CX_SAY.push(t) /* 開箱：寶物落地才說 */ : gladSay)((typeof treSay === 'function' && chance(.5) && treSay(h, k)) || (typeof rxLine === 'function' && chance(.4) && rxLine('好事_寶物')) || pickS([`老闆你看！${TREASURES[k].n}！`, `我撿到${TREASURES[k].n}了！`]));   /* v22.81：一半說這個寶物專屬的話 */ return k; }
// §E2-守（方絢 1/1 選甲）：第一次打倒每一區的守門，一定送那一區的寶物 1 個；整個存檔每區只送一次（S.gateTre），換代不重送。那一區有兩種：先給還沒有的；都有了照重複算進升級
const gateTreK = (V, z) => { const L = Object.keys(TREASURES).filter(k => TREASURES[k].z === z); if (!L.length) return null; const N = L.filter(k => !V[k]); return N.length ? N[Math.floor(Math.random() * N.length)] : L[Math.floor(Math.random() * L.length)]; };
function gateTre(h, z){ S.gateTre = S.gateTre || {}; if (S.gateTre[z]) return null; const k = gateTreK(vault(), z); S.gateTre[z] = 1; if (!k) return null; const T0 = TREASURES[k], r = vaultAdd(k, true), e = vault()[k];
  if (h && h.wish && h.wish.k === 'treasure' && h.wish.t === k) h.wish.p = 1; remember('treasure', { n:T0.n }); logLife(`打倒守門，拿到寶物「${T0.n}」`);
  ev('good', '寶物', `${GATE_N[z]}身上掉出寶物「${T0.n}」，放進寶物庫${r === 'new' ? `（${treTxt(k, 1)}）` : r === 'up' ? `，升到 ${e.lv} 級（${treTxt(k, e.lv)}）` : r === 'max' ? `，已經滿級，換了 ${fmt(vMaxG(k))} 金` : '，重複了，存著升級'}`); return k; }
// 舊存檔第一次打開（main.js parseSave 叫，S 還沒放好，所以直接改存檔 o）：他身上帶的搬回寶物庫（不在的補 1 級，已經有的不動）、身上清成空的；以前打倒過的守門補送寶物；進遊戲後說一次（treNoteTick）
function treMig(o){ try { if (!o || o.treAll) return; o.treAll = 1; const V = o.vault = o.vault || {}; let moved = 0; const add = [];
  [o.hero, ...(o.cands || [])].forEach(c => { if (!c) return; (c.charms || []).forEach(k => { if (!TREASURES[k]) return; moved++; if (!V[k]) V[k] = { lv:1, dup:0, who:[] }; }); c.charms = []; });
  const gw = o.gateWon || {}; o.gateTre = o.gateTre || {}; for (let z = 0; z < 6; z++) { if (!gw[z] || o.gateTre[z]) continue; o.gateTre[z] = 1; const k = gateTreK(V, z); if (!k) continue; const r = vPut(V, k); if (r === 'max') o.gold = (o.gold || 0) + vMaxG(k); add.push(`「${TREASURES[k].n}」${r === 'max' ? `（已經滿級，換成 ${vMaxG(k)} 金）` : ''}`); }
  if (moved || add.length || Object.keys(V).some(k => TREASURES[k])) o.treNote = { add }; } catch (e) { console.error(e); } }
setInterval(() => { try { if (typeof S !== 'undefined' && S && !S.treAll) S.treAll = 1;   /* 新開的遊戲：記成已經是新規則，下次讀檔不會誤跳提醒 */ if (typeof S === 'undefined' || !S || !S.treNote || offline || (typeof OFFP !== 'undefined' && OFFP) || !H() || S.needPick) return; const add = S.treNote.add || []; delete S.treNote;
  ev('good', '寶物', `寶物改成放在事務所就全部有效，不用再挑 3 個給他帶；每個寶物的效果調成原本的三分之二${add.length ? `。以前打倒過的守門補送寶物：${add.join('、')}` : ''}`); save(); renderAll(); } catch (e) { console.error(e); } }, 2000);
function vaultLeave(h){ h.charms = []; treOwn().forEach(k => { const e = vault()[k]; e.gen = (e.gen || 0) + 1; });   // 這件寶物陪過幾位勇者（原本記「帶過的人」）
  if (vault().rack) S.rep = clamp(S.rep + 2 * vault().rack.lv, 0, 100); vaultAdd('rack', true); }
function vaultView(h){ const V = vault(), ks = Object.keys(TREASURES), got = ks.filter(k => V[k]).length;
  const tic = k => treIc(k, 2.25, !V[k]);
  const cell = k => `<button class="pb ns vtc${V[k] ? '' : ' no'}" data-of="tre_${k}" ${V[k] ? '' : 'disabled'}>${V[k] ? tic(k) : '<b class="mu">？</b>'}${V[k] ? `<span class="pb ns vtl">${V[k].lv} 級</span>` : ''}</button>`;
  const sk = Object.keys(SHOPT), show = sk.filter(k => V[k]).slice(0, Math.min(5, S.office.guest || 0));
  const sum = treSum(), sp = ks.filter(k => V[k] && !TRE_FX.some(f => TREASURES[k][f[0]]));   // 沒有 % 的（指南針、豎琴）各寫一行
  return `<div class="pb ns ofc vsum"><div class="vsmh">${IC('寶物', 2)}<div><b class="f16">全部寶物加起來</b><small>每一位勇者都受用</small></div><span class="hq"${TIPA('問號', '事務所的寶物', '放在事務所就有效，不用給他帶，換了勇者也一樣。重複拿到會升級，每升一級多兩成，最高 5 級。')}>${IC('問號', 2)}</span></div>
      ${sum.length || sp.length ? `<div class="vsmg">${sum.map(x => `<span class="vsmc">${IC(TRE_FIC[x[2]], 1)}<i>${x[0]}</i><b>${x[1]}</b></span>`).join('')}${sp.map(k => `<span class="vsmc w">${treIc(k, 1)}<i>${esc(TREASURES[k].n)}：${esc(TREASURES[k].d)}</i></span>`).join('')}</div>` : '<small class="mu">還沒有寶物</small>'}</div>
    <div class="pb ns ofc vtw2"><div class="f14 mu bzc">寶物・${got}／${ks.length} 種</div><div class="vtg">${ks.map(cell).join('')}</div></div>
    <div class="pb ns vsh"><div class="f14 bzc">鎮店之寶</div><div class="vshg">${sk.map(k => `<button class="vsi" data-of="shp_${k}" ${V[k] ? '' : 'disabled'}><span class="pb ns">${V[k] ? treIc(k, 2) : '<b>？</b>'}</span><small>${V[k] ? `${show.includes(k) ? '<i>展示中</i>' : ''}<b>${SHOPT[k][0]}</b><b>${V[k].lv} 級</b>` : '？？？'}</small></button>`).join('')}</div></div>`; }
// 怎麼來（照實際的來源寫；強敵、精英怪不會直接掉寶物）
const treFrom = k => { const z = TREASURES[k].z; return z >= 9 ? '打倒魔王' : z < 0 ? '金寶箱偶爾開到、商隊、拍賣會' : z === 6 ? `${ZONES[z].n}的金寶箱、商隊、拍賣會` : `第一次打倒${ZONES[z].n}的守門、金寶箱、商隊、拍賣會`; };   // 檢查員 1/1：照每個給寶物的入口寫（vaultFind、gateTre、carbig.js、events10.js）
function trePop(k){ const e = vault()[k], T0 = TREASURES[k]; if (!e || !T0) return; const old = (e.who || []).length, gen = (e.gen || 0) + old;
  itShow(() => ofPop(itHead(treIc(k, 2), esc(T0.n), `${e.lv} 級${e.lv < 5 ? '' : '（滿級）'}`) + itUse(esc(treTxt(k, e.lv)))
    + itMore([typeof treDesc === 'function' && esc(treDesc(k) || ''), e.lv < 5 && `再 ${V_NEED[e.lv] - (e.dup || 0)} 個升 ${e.lv + 1} 級${TRE_FX.some(f => T0[f[0]]) ? `（升了變 ${esc(treTxt(k, e.lv + 1))}）` : ''}`, `怎麼來：${treFrom(k)}`, gen > 0 && `拿到之後陪過 ${gen} 位勇者`]), T0.n, '寶物')); }
// ================= 名聲（K4-3d 甲：惡名不顯示） =================
const RK_OPEN = { 1:'一年的代言合約', 3:'徒弟的房間、年度大賞可以入圍', 4:'商會、招待所、A 級案子', 6:'徒弟的房間 2 級', 8:'貴族王室、設施 4 級', 9:'傳送陣、拍賣會、遠方來的勇者、每年一次拒絕徵召不扣名聲', 10:'徒弟的房間 3 級', 11:'設施 5 級、之後退休的勇者一直當教練（原本 5 年）' };   // 升級訊息（sim.js 的 unlockMsg）也用這份；改看等級的東西時這裡要一起改
// 升到這一級會開什麼：上面的固定項目＋選單裡還沒開的功能
const rkOpen = i => [...(S.featNew ? FEAT.filter(x => x.r === i && !(S.featOpen || []).includes(fid(x)) && (x.k[0] !== 'rv' || zgAll())).map(x => x.t.replace(/・/g, '、')) : []), i === 4 && !zgOn('mer') ? RK_OPEN[i].replace('商會、', '') : i === 8 && topZ() >= 3 ? RK_OPEN[i].replace('、設施 4 級', '') : i === 11 && topZ() >= 4 ? RK_OPEN[i].replace('設施 5 級、', '') : RK_OPEN[i]].filter(Boolean).join('、');
// 升級還缺什麼（跟 sim.js 的 rankOk、examLv 同一套規則）：[做到了沒, 名稱, 進度, 小字]
function rkNeed(i){ const n = S.agDone || 0, need = AG_GATE[i], L = [[S.fame >= RANKS[i][0], '名聲', `${fmt(Math.floor(S.fame))}／${fmt(RANKS[i][0])}`, '']];
  if (need) L.push([n >= need, '做完事務所任務', `${fmt(Math.min(n, need))}／${need} 件`, n < need && featOn('biz') ? '代言、夜班這類，去「業務」談' : '']);
  if (i >= 6) L.push([!!S.bossDone, '打倒魔王', S.bossDone ? '做到了' : '還沒', '']);
  if (examLv(i)) { const h = H(), ok = (S.exam || 0) >= i, q = !!(h.mission && h.mission.exam) || !!(h.offMis && h.offMis.o.exam);   // v22.46：考核改成開通新的一層／一區就算過
    L.push([ok, '通過升格考核', ok ? '通過了' : q ? '考核中' : rankOk(i) ? '等開路' : '還沒', ok || q ? '' : rankOk(i) ? '下次開通新的一層或新的一區就算過' : '上面幾樣夠了之後，下次開通新的一層或新的一區就算過']); }
  return L; }
// v21.02（一頁放完甲）：口碑收成一塊、拿掉三家名聲（同業排名分頁已有）、名聲夠了但沒考過時說清楚
function fameView(){ const r = rankOf(), nx = RANKS[r + 1], f = Math.floor(S.fame), rp = clamp(S.rep, 0, 100), seg = rp >= 75 ? 0 : rp >= 55 ? 1 : rp >= 35 ? 2 : rp >= 15 ? 3 : 4;
  const got = S.ach || {};
  return `<button class="pb ns ofc fmlv fmc" data-of="ladder"><span class="pb ns fmn"><small>第</small><b>${r + 1} 級</b></span><div><b class="f18">${esc(RANKS[r][1])}</b>${nx ? `<span class="fmb"><i style="width:${clamp((f - RANKS[r][0]) / (nx[0] - RANKS[r][0]) * 100, 0, 100)}%"></i><em>名聲 ${fmt(f)}／${fmt(nx[0])}${f >= nx[0] ? ' ✓' : ''}</em></span>${f >= nx[0] ? `<small class="fmex">名聲夠了・還差${(rkNeed(r + 1).find(x => !x[0]) || [0, '下個月升級'])[1].replace('做完事務所任務', ` ${AG_GATE[r + 1] - (S.agDone || 0)} 件事務所任務`)} ›</small>` : `<small>下一級「${esc(nx[1])}」 ›</small>` /* v22.66（12/18 討論決定 10）：開什麼點進去看（原本超出卡片） */}` : '<small>已經是最高等級</small>'}</div></button>
    <div class="pb ns ofc fmc fmc2"><div class="fmh"><span class="mu">口碑</span><b>${['良心事務所', '風評不錯', '有些負評', '血汗事務所', '沒人想來'][seg]}</b><small class="mu">看你怎麼對${esc(H().name)}</small></div><div class="fmr">${[0, 1, 2, 3, 4].map(i => `<i class="${i === seg ? 'on' : ''}"></i>`).join('')}</div><div class="fmr fmt">${['良心', '風評不錯', '有些負評', '血汗', '沒人想來'].map(t => `<small>${t}</small>`).join('')}</div></div>
    <div class="pb ns ofc fmc"><button class="f14 mu bzc fmah" data-of="ach">事務所的成就 ${Object.keys(got).length}／${ACH.length}　全部 ›</button><div class="fmag">${ACH.slice(0, 12).map(a => `<span class="pb ns${got[a.k] ? '' : ' off'}" title="${esc(a.n)}">${IC(got[a.k] ? '金牌' : '問號', 2, !got[a.k])}</span>`).join('')}</div></div>`; }
// v21.86（開發者 12/14，草圖「事務所等級小卡」）：只列現在、下一級（條件和進度）、再下一個會開東西的；不用考核的等級不寫考核；全部 15 級點了才列
function ladderPop(all){ const r = rankOf(), nx = r + 1, bk = '<button class="sml" data-of="ladder"><b><i class="arl"></i> 回上一頁</b></button>';
  if (all) { ofPop(`<div class="rkall">${RANKS.map(([f, n], i) => `<div class="pb ns fml${i <= r ? ' on' : ''}"><span class="pb ns">${i + 1}</span><div><b>${esc(n)}${i === r ? '　← 現在' : ''}</b><small>名聲 ${fmt(f)}${i > r && rkOpen(i) ? `・會開 ${rkOpen(i)}` : ''}</small></div></div>`).join('')}</div>${bk}`, '全部等級', '名聲'); return; }
  const head = (i, t) => `<div class="rkh"><span>第 ${i + 1} 級　${esc(RANKS[i][1])}</span><small>${t}</small></div>`, op = (i, t) => rkOpen(i) ? `<div class="rkg">${t}：${rkOpen(i)}</div>` : '';
  let k = nx + 1; while (k < RANKS.length && !rkOpen(k)) k++;
  ofPop(`<div class="rkc now">${head(r, '現在')}</div>${nx < RANKS.length ? `<div class="rkc">${head(nx, '下一級')}${rkNeed(nx).map(([ok, n, v, t]) => `<div class="rkr"><i>${ok ? '✓' : ''}</i><span>${n}${t ? `<small>${t}</small>` : ''}</span><em class="${ok ? 'cg' : ''}">${v}</em></div>`).join('')}${op(nx, '升上去會開')}</div>` : '<div class="smno">已經是最高等級</div>'}
    ${k < RANKS.length ? `<div class="rkc">${head(k, k === nx + 1 ? '再下一級' : '之後')}${op(k, '會開')}</div>` : ''}<button class="sml" data-of="ladder_all"><b>看全部 ${RANKS.length} 級</b><span><i class="arr"></i></span></button>`, '事務所等級', '名聲'); }
function achPop(){ const got = S.ach || {}; ofPop(`<div class="pb ofc mtb">${ACH.map(a => `<div><span>${got[a.k] ? '✓' : '？'}</span><b>${esc(a.n)}${got[a.k] ? `（${esc(got[a.k].who || '')}）` : ''}</b></div>`).join('')}</div>`, '事務所的成就', '金牌'); }
// ================= 收支（K4-3e 甲） =================
// §A5-月 87-15（開發者 12/20）：帳目表每一行底下掛明細（現在只有鐵匠記：每筆強化、打造、加工各多少）
const finRows = (c, dt, ks) => ks.flatMap(k => [[FIN_N[k] || k, '', c[k]], ...(['smith', 'evi', 'evo'].includes(k) ? dt || [] : []).filter(x => x.k === k && Math.round(x.v)).map(x => [`・${esc(x.t)}${x.n > 1 ? ` ×${x.n}` : ''}`, '', x.v, 1])]);
function moneyView(){ const y = Math.floor(S.day / 12), H0 = (S.finH || []).filter(x => Math.floor(x.d / 12) === y), cur = Object.assign({}, S.finM || {}), net0 = Object.values(cur).reduce((a, v) => a + v, 0), oth = Math.round(S.gold - (S.finG0 ?? S.gold) - net0); if (oth) cur.other = (cur.other || 0) + oth;   /* v21.26（試玩報告）：對話裡花的錢月底才補進「其他」，這個月的帳先算進來，月初的數字才對 */ const net = Math.round(net0 + oth);
  const io = c => [Object.values(c || {}).filter(v => v > 0).reduce((a, v) => a + v, 0), -Object.values(c || {}).filter(v => v < 0).reduce((a, v) => a + v, 0)];
  const bars = Array.from({ length:12 }, (_, m) => { const e = H0.find(x => x.d % 12 === m), c = e ? e.c : m === S.day % 12 ? cur : null; return c ? io(c) : null; }), mx = Math.max(1, ...bars.filter(Boolean).flat());
  const ins = Object.keys(cur).filter(k => cur[k] > 0), outs = Object.keys(cur).filter(k => cur[k] < 0);
  const pn = typeof payAll === 'function' ? payAll() : 0, pbad = pn > 0 && payCan() < payNeed(), pd = Math.round(S.healOwe || 0), ph = Math.round((S.pay && S.pay.held) || 0);   // §G2-薪 v22.86（開發者 12/20 選「放在錢頁最上面」）：這個月要發的勇者薪酬，錢不夠變紅；配他的頭像（開發者 12/20）
  return `<div class="pb ns ofc mnc0 mnPay"><span class="mnPf">${H() ? pimg(H()) : IC('金幣', 2)}</span><b>勇者薪酬未結${H() && H().payback > 0 ? `<small class="mnPb">月底先扣還借款，還欠 ${fmt(H().payback)}</small>` : ''}${ph > 0 ? `<small class="mnPb">躺床時記著的 ${fmt(ph)}，好了再發</small>` : ''}</b><b class="f18 ${pbad ? 'cr' : ''}">${gIC(fmt(pn))}</b></div>
    ${pd > 0 ? `<div class="pb ns ofc mnc0 mnPay mnHeal"><span class="mnPf mnHi">${IC('生病', 2)}</span><b>欠神官 ${fmt(pd)} 金<small class="mnPb">這個月還 ${fmt(healPart(pd))}，每月還一成</small></b><button class="pb au" data-of="healall" ${S.gold >= pd ? '' : 'disabled'}>一次還清</button></div>` : ''}
    ${H() ? `<div class="pb ns ofc mnc0 mnCut"><div class="mnCh">${IC('金幣', 2)}<b class="f16" id="cutT">事務所留 ${cutOf('board')}%・勇者薪酬 ${100 - cutOf('board')}%${S.cutNext != null && S.cutNext !== S.cut ? `<small class="mu">（下個月起留 ${cutOf('board', S.cutNext)}%）</small>` : ''}</b></div><div class="f14 mu">${esc(H().name)}：「${S.cut <= 15 ? '佛心來的' : S.cut <= 25 ? '很公道' : S.cut <= 35 ? '還算合理' : S.cut <= 40 ? '有點多……' : '這是剝削'}」</div><input type="range" min="10" max="50" step="5" value="${S.cutNext ?? S.cut}" id="cutR" aria-label="抽成：往左少抽、往右多抽"><div class="f12 mu" id="cutD">${cutTxt(S.cutNext ?? S.cut)}</div></div>` : ''}   <!-- §G2 v22.90（試玩 12/20「事務所頁找不到抽成那格」）：抽成那格搬到錢頁，薪酬下面 -->
    <div class="pb ns ofc mny mnc0"><span>${IC('金幣', 4)}</span><div><small>事務所的錢</small><b class="f22">${gIC(fmt(S.gold))}</b></div><div><small>這個月</small><b class="f22 ${net >= 0 ? 'cg' : 'cr'}">${net >= 0 ? '+' : ''}${fmt(net)}</b></div></div>
    <div class="pb ns ofc mnc0 mnw"><div class="f14 mu bzc">第 ${y + 1} 年</div><div class="mnc">${bars.map((b, m) => `<button class="mnb${m === S.day % 12 ? ' now' : ''}" data-of="mrep_${m}" ${b ? '' : 'disabled'}><span><i class="g" style="height:${b ? b[0] / mx * 100 : 0}%"></i><i class="r" style="height:${b ? b[1] / mx * 100 : 0}%"></i></span><small>${m + 1}</small></button>`).join('')}</div></div>
    <div class="pb ns ofc mnc0 lgw">${lgTable(`${MONTH_T(S.day % 12)}的帳`, S.gold - net, finRows(cur, S.finD, [...ins, ...outs]), S.gold, '現在有')}</div>
    <div class="hf4 two mnbt"><button class="pb ns" data-of="mbook"><b>報告本</b><small>每個月的帳 ›</small></button><button class="pb ns" data-of="ysum"><b>年度總結</b><small>${(S.yearRep || []).length ? `第 ${S.yearRep[S.yearRep.length - 1].y + 1} 年的` : '還沒有'} ›</small></button></div>
    <div class="hf4 mnbt"><button class="pb ns" data-mcag="1"><b>上個月的月結卡</b><small>${S.mcData ? ym(S.mcData.m) : '還沒有'} ›</small></button></div>`; }   // v21.28：月結卡在這裡也看得到
function mrepPop(m){ const y = Math.floor(S.day / 12), e = (S.finH || []).find(x => Math.floor(x.d / 12) === y && x.d % 12 === m), c = e ? e.c : (() => { const c0 = Object.assign({}, S.finM || {}), o = Math.round(S.gold - (S.finG0 ?? S.gold) - Object.values(c0).reduce((x, v) => x + v, 0)); if (o) c0.other = (c0.other || 0) + o; return c0; })();
  const ins = Object.keys(c).filter(k => c[k] > 0), outs = Object.keys(c).filter(k => c[k] < 0), I = ins.reduce((s, k) => s + c[k], 0), O = -outs.reduce((s, k) => s + c[k], 0);
  const tip = '';
  const E = e ? e.g : S.gold;   // v21.21（開發者 12/10「經紀人的帳目表也換一下」）：月報改成帳目表
  ofPop(`<div class="pb ns ofc mnc0 lgw">${lgTable(`${MONTH_T(m)}的帳`, E - I + O, finRows(c, e ? e.dt : S.finD, [...ins, ...outs]), E, e ? '月底剩' : '現在有')}</div>${tip ? `<div class="pb ns bzeye">${tip}</div>` : ''}`, `${['冬', '冬', '春', '春', '春', '夏', '夏', '夏', '秋', '秋', '秋', '冬'][m]} ${m + 1} 月的月報`, '金幣'); }
function bookPop(){ const L = (S.finH || []).slice(-12).reverse(); ofPop(L.map(x => { const c = x.c || {}, I = Object.values(c).filter(v => v > 0).reduce((a, v) => a + v, 0), O = -Object.values(c).filter(v => v < 0).reduce((a, v) => a + v, 0); return `<button class="pb ns bzpo" data-of="mrep_${x.d % 12}"><div><b>第 ${Math.floor(x.d / 12) + 1} 年 ${x.d % 12 + 1} 月</b><small>進 ${fmt(Math.round(I))}　出 ${fmt(Math.round(O))}　月底剩 ${fmt(x.g)}</small></div></button>`; }).join('') || '<div class="f14 mu bzc">還沒有紀錄</div>', '報告本', '說明書'); }
function ysumPop(){ const e = (S.yearRep || []).slice(-1)[0]; ofPop(e ? `<div class="pb ofc mtb"><div><span>進來</span><b>${gIC(fmt(e.inc))}</b></div><div><span>出去</span><b>${gIC(fmt(e.out))}</b></div><div><span>年底剩</span><b>${gIC(fmt(e.g))}</b></div><div><span>勇者</span><b>Lv ${e.lv}</b></div></div>` : '<div class="f14 mu bzc">每年年底會整理一年的帳</div>', e ? `第 ${e.y + 1} 年的總結` : '年度總結', '說明書'); }
// ================= 歷代（K4-3f 甲） =================
function gensView(h){ const W = [...(S.wall || [])].reverse(), yrs = Math.floor((S.day - (h.joined ?? h.born)) / 12) + 1;
  const frame = (w, cur) => `<button class="pb ns gnf${cur ? ' now' : ''}" data-of="${cur ? 'gcur' : 'gw_' + w.gen}"><span class="pb ns gnt">第 ${w.gen} 代</span><span class="gnp">${cur ? pimg(h) : w.face ? `<img class="pimg" src="${w.face}" alt="">` : IC('歷代', 3)}</span><div><b class="f18">${esc(w.name)}</b>${cur ? `<small>第 ${Math.floor((h.joined ?? h.born) / 12) + 1} 年起・現在</small><small>合作第 ${yrs} 年</small>` : `<small>第 ${Math.floor((w.from ?? 0) / 12) + 1}～${Math.floor((w.to ?? 0) / 12) + 1} 年・${esc(w.end)}</small><small>Lv${w.lv}</small>${w.tag && typeof DKB !== 'undefined' ? DKB.tag(w.tag) : ''}`}</div></button>`;
  return `<div class="pb ns gnx f14 mu">下一代：還沒決定</div><div class="gnl">${frame({ gen:h.gen, name:h.name }, 1)}${W.map(w => frame(w)).join('')}</div>
    <button class="pb ns ofc gnm" data-of="mon"><b>村子後方的紀念碑</b><small>刻了 ${W.length} 個名字・送走 ${W.length} 位勇者</small><small>去看 ›</small></button>`; }
function lifePop(g){ const w = (S.wall || []).find(x => x.gen === +g); if (!w) return; const yrs = Math.max(1, Math.round(((w.to ?? 0) - (w.from ?? 0)) / 12));
  ofPop(`<div class="bzhd"><span class="pb ns bzic">${w.face ? `<img class="pimg" src="${w.face}" alt="">` : IC('歷代', 3)}</span><div><b class="f16">第 ${w.gen} 代・跟你合作 ${yrs} 年</b><small class="${w.happy >= 70 ? 'cg' : w.happy >= 40 ? '' : 'cr'}">${w.happy >= 70 ? '這一生過得很幸福' : w.happy >= 40 ? '這一生過得還可以' : '這一生過得不太好'}</small>${w.tag && typeof DKB !== 'undefined' ? DKB.tag(w.tag) : ''}</div></div>
    <div class="pb ofc gnlog">${(w.log || []).map(x => `<div><i></i><span>${x.d != null ? ym(x.d) : ''}</span><b>${esc(x.t)}</b></div>`).join('') || `<div><i></i><b>${esc(w.why || '')}</b></div>`}</div>
    <div class="pb ns bzeye">最後：${esc(w.why || w.end)}</div><div class="bzbt"><button class="pb" data-of="no">關掉</button></div>`, `${esc(w.name)}的一生`, '歷代'); }
// ================= 按鈕、每天 =================
function ofBtn(v){ const p = v.split('_'), h = H();
  if (p[0] === 'no') { closeMission(); return; }
  if (p[0] === 'fac') { facPop(p[1]); return; } if (p[0] === 'build') { facBuild(p[1]); return; }
  if (p[0] === 'safenew') { safeNewPop(); return; } if (p[0] === 'safeok') { safeOk(+p[1]); return; } if (p[0] === 'safe') { safePop(p[1]); return; }
  if (p[0] === 'sw') { const s = S.safe[p[1]]; s.w = clamp(s.w + (p[2] === '1' ? 1 : -1), 0, Math.max(s.w, safeMax(p[1]))); safePop(p[1]); renderAll(); return; }
  if (p[0] === 'sup') { const s = S.safe[p[1]], c = Math.round(SAFE_COST[p[1]] * 1.5); if (S.gold < c || s.lv >= 3 || safeCap(p[1]) <= s.lv) return; S.gold -= c; finAdd('office', -c); s.lv++; safePop(p[1]); renderAll(); return; }
  if (p[0] === 'tre') { trePop(p[1]); return; }
  if (p[0] === 'shp') { const k = p[1], e = vault()[k]; itShow(() => ofPop(itHead(treIc(k, 2), SHOPT[k][0], `鎮店之寶・${e.lv} 級`) + itUse(SHOPT[k][1]) + itMore([e.lv < 5 && `再 ${V_NEED[e.lv] - e.dup} 個升 ${e.lv + 1} 級`, `怎麼來：${SHOPT[k][2]}`]), SHOPT[k][0], '金牌')); return; }
  if (p[0] === 'ladder') { ladderPop(p[1] === 'all'); return; } if (p[0] === 'ach') { achPop(); return; }
  if (p[0] === 'mrep') { mrepPop(+p[1]); return; } if (p[0] === 'mbook') { bookPop(); return; } if (p[0] === 'healall') { healAll(); return; } if (p[0] === 'ysum') { ysumPop(); return; }
  if (p[0] === 'gw') { lifePop(p[1]); return; } if (p[0] === 'gcur') { openSheet('hero', 'state'); return; }
  if (p[0] === 'mon') { closeSheet(); toast('紀念碑在村子上層的山丘'); return; } }
function officeView(h){ if (SS('fac9')) return facView(); if (SS('asst')) return crewView(); if (SS('vault')) return vaultView(h); if (SS('fame')) return fameView(); if (SS('money')) return moneyView(); if (SS('gens')) return gensView(h); return ''; }
function ofBind(B){ B.querySelectorAll('[data-of]').forEach(b => b.onclick = () => ofBtn(b.dataset.of)); }
function officeTick(){ if (!S || !H()) return; if (typeof supTick === 'function') supTick(H());   // v21.49：送補給晚上送到
  if (S.ofWk !== dk()) { S.ofWk = dk(); facTick();   /* v21.47：施工、徵人照週算，每週看一次 */
    safeWeek(); }   /* 採集工每週採 */
  if (S.ofDay === S.day) return; S.ofDay = S.day; const h = H();
  safeDay();
  if (typeof pupilTick === 'function') try { pupilTick(h); } catch (e) { console.error(e); }   // v21.49：徒弟
  if ((S.office.intel || 0) >= 1) ev('good', '情報', pick([   /* v22.16：情報站 1 級＝每個月鴿子帶一封信回來（原本每月一半機會） */`情報站：${CELL_N[Math.min(topZ(), bestSafeZone() + 1)][3]}最近有強敵出沒`, `情報站：${pick(['商會', '公會', '村民'])}那邊有大案子要出來了`]));
  if ((S.office.lounge || 0) >= 3 && dw(h, 'eating')) adj('mood', 2);   // v22.16：交誼廳 3 級爐灶（原本廚房 3 級招牌菜）
  if (vault().harp) adj('mood', 1); }   // 吟遊詩人的豎琴：寶物庫有就算（§E2-1）
// ================= 事務所外觀（設-5）：蓋了哪些就加小東西 =================
function officeProps(ix, iy, w, hgt, now){ const o = {}; ['gym', 'intel', 'lounge', 'guest', 'dorm'].forEach(k => o[k] = facLv(k));   // v21.93：升級施工中照原本等級畫，外面的東西不會消失、信箱不會跳位置
  const R = (c, x, y, a, b) => { ctx.fillStyle = c; ctx.fillRect(Math.round(ix + x), Math.round(iy + y), a, b); };
  if (o.intel) { const x = w + (o.guest ? 18 : 2), y = hgt - 38, O = '#3f2631', b = y - 8 + (Math.sin(now / 400) > .9 ? 1 : 0);   // v21.93（開發者 12/14 選乙）：鴿子信箱立在右邊地上，有客房就移到客房旁邊；原本浮在半空
    R(O, x + 5, y + 12, 5, 26); R('#b07848', x + 7, y + 14, 1, 24);
    R(O, x, y + 3, 15, 12); R(O, x - 1, y + 2, 17, 4); R(O, x + 2, y, 11, 3); R('#c9783a', x + 1, y + 4, 13, 1); R('#e09a50', x + 4, y + 2, 7, 2); R('#b07848', x + 2, y + 6, 11, 7); R(O, x + 5, y + 7, 5, 5);
    R(O, x + 3, b, 11, 9); R(O, x + 1, b + 2, 3, 4); R('#f5f8fc', x + 5, b + 2, 4, 3); R('#f5f8fc', x + 6, b + 4, 6, 3); R('#d4dce6', x + 9, b + 4, 3, 2); R('#f2b14e', x + 2, b + 3, 2, 1); R(O, x + 6, b + 3, 1, 1); }
  if (o.lounge && hourOf() >= 18) R('rgba(255,210,120,.55)', 8, hgt - 24, 10, 8);
  if (o.lounge >= 3 && ((hourOf() >= 11 && hourOf() < 13) || (hourOf() >= 17 && hourOf() < 19))) for (let i = 0; i < 3; i++) { const q = (now / 1000 + i / 3) % 1; ctx.fillStyle = `rgba(220,220,220,${.5 - q * .5})`; ctx.fillRect(ix + 10 + Math.sin(q * 6) * 2, iy - 2 - q * 16, 3, 3); }
  if (typeof f5Props === 'function') f5Props(ix, iy, w, hgt, now);   // 招待所、徒弟的房間、交誼廳的酒杯招牌、事務所招牌（§H3 feel5.js）
}
