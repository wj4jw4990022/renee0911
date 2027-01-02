// §D4 §D1　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// v21.23（開發者 12/10「沒有差點死掉的刺激感」，草圖 桌面 草圖_野外突然很危險.png，開發者「做進遊戲」）
// 野外偶爾被強很多的怪偷襲：撞上來固定掉三成五的血（AMB_HIT）；照個性決定逃、硬撐、還是先喝藥；打贏多一份素材和經驗；倒下接原本的瀕死
const AMB_SAY = '這隻……不對勁！'; let AMB_ON = 0;   // AMB_ON：正在說這一句（六種個性說法不同，不能用字比對，js/ev_voice.js）
const AMB_P = .8;                  // 有出門打怪的月份八成會遇上一次（他不是每個月都出門打怪，算下來約一兩個月一次）
const AMB_PT = .4;                 // §D1-5-路 有故事寶物（鐵匠的秘密「當面揭穿」、地下勢力「拆穿灰鼠」，有一件或兩件都一樣）：四成（方絢 1/2 選「少一半」）
const ambPr = () => typeof stT === 'function' && (stT('vil', 0) || stT('under', 0)) ? AMB_PT : AMB_P;
const AMB_HP = 1.8, AMB_ATK = 2;   // 照那一區最強那隻的血、攻擊再放大
const AMB_HIT = .35;               // §D4-3b：衝過來撞那一下掉滿血的三成五（方絢 12/24「發狂的怪 那一撞改3.5成」），最少留 4%，不會一撞就倒
const AMB_FIGHT = ['rash', 'hot', 'proud', 'brave'];   // 這幾種個性會硬撐

// monOf 用：偷襲的怪照那區最強那隻的數值放大，名字是「發狂的○○」
function ambMon(o, r, R3){
  o.nm = '發狂的' + o.nm; o.hp *= R3[2] / r[2] * AMB_HP; o.atk *= R3[3] / r[3] * AMB_ATK; o.gold *= 2; o.exp *= R3[8] / r[8]; o.tier = '強敵'; return o; }

// 偷襲的怪是另外跑進來的一隻：打完、逃掉就離開（從 mons 拿掉），那一層的怪數量照舊
function ambOff(m){ m.amb = null; const k = mons.indexOf(m); if (k >= 0) mons.splice(k, 1); }
const AMB_RUN = 1.5;   // 從畫面外衝到他身邊（遊戲秒，快轉一樣照遊戲時間）
const ambX = (h, m) => h.x + Math.sign(m.amb.x0 - h.x || 1) * (monHalf(zoneMon(m.z)) * 2 + 13);   // 衝到他面前停下的位置（照他現在站的地方）
const ambP = m => { const d = S.t - m.amb.st; return d < 0 ? 1 : clamp(d / AMB_RUN, 0, 1); };

// step2 每次交手呼叫：時間到了就有一隻從畫面外衝進來；衝的時候他停手轉頭看
function ambStep(h){
  if (offline || !(h.zone >= 0)) return false;
  if (h.gateGo != null || h.gateDk === dk() || pkBusy()) return false;   // §D4-3（方絢 12/22「打守門那天不會被偷襲」）：往守門走、打守門、打完（輸贏都算）的那一天都不出偷襲；這個月那一次留到下次出門打怪
  if (h.ambD !== S.day) { h.ambD = S.day; h.ambAt = S.day >= 3 && (typeof gateWon !== 'function' || gateWon(0)) && zgAmb() /* §K0-3：第一件森林委託做完的下個月才開始 */ && chance(ambPr()) ? rand(8.5, 14) : 99; h.ambHold = 0; }
  const run = mons.find(m => m.amb && m.amb.ph === 'run'); if (run) { if (ambP(run) >= 1) ambHit(h, run); return true; }
  const hr = hourOf(); if (hr < h.ambAt || hr >= 17) return false;
  if (!h.fighting || !h.target || !mons.includes(h.target) || h.target.amb || heroMap(h) !== 'wild' || h.gathering || h.nightHunt === dk()) return false;
  const z = h.zone, R = ZONES[z].rect, best = mons.filter(m => m.z === z && !m.amb).sort((a, b) => monIdx(b) - monIdx(a))[0]; if (!best) return false;
  h.ambAt = 99; h.ambDk = dk();   // 今天被偷襲過：當天不自己臨時跑去打守門（wild.js gateThink）
  // 從比較遠的那一邊、畫面外面衝進來（那邊路不夠長就從路的盡頭）
  const lo = monLo(z), hi = R[2] - 14, far = 200 / (cam.z || 1), sd = hi - h.x >= h.x - lo ? 1 : -1, c0 = Math.abs(cam.x - h.x) < 180 ? cam.x : h.x, x0 = clamp((sd > 0 ? Math.max(h.x, c0) : Math.min(h.x, c0)) + sd * far, lo, hi);   // §D1-5：從鏡頭外面算起
  const m = { z, s:best.s, ph:best.ph, x:x0, wx:x0, y:monGY(z), amb:{ ph:'run', st:S.t, x0, t:performance.now() } };
  const M = monOf(z, m); m.mhp = m.mmax = M.hp; m.fresh = 0; mons.push(m);
  h.target = m; h.tx = h.x; h.ty = h.y; h.fighting = true;
  BUB.q = []; BUB.cur = null; ambPre(h);   // v23.14（細跑第 27 條，方絢 12/23 選「閒聊馬上收掉，換成『！』」）
  return true; }

// §D4-3c（方絢 12/28「可以」）：牠衝出來、他停下來轉頭看的那一刻，血不到七成就先喝一瓶再打（硬撐的個性不到五成才喝）；沒帶藥水就沒得喝，照舊挨那一下
const AMB_PRE = .7, AMB_PRE_F = .5;
function ambPre(h){ const th = AMB_FIGHT.some(t => hasT(h, t)) ? AMB_PRE_F : AMB_PRE; if (h.hp >= th || potTot(h) <= 0) return; drinkHp(h); }
// 衝到了：撞上去、紅框、警示條，接著照個性反應
const ambRun = () => mons.some(m => m.amb && m.amb.ph === 'run');
{ const b0 = bubble; bubble = function(t){ if (!offline && !AMB_ON && ambRun()) return; return b0.apply(this, arguments); }; }   // 怪衝過來的那 1.5 秒，頭上只留「！」和那句
function ambBang(h, t){ const k = Math.min(1, t / 160), x = Math.round(h.x), y = Math.round(h.y - 27 - 4 * k + (t < 420 ? -Math.sin(k * Math.PI) * 3 : 0)); const R = (c, a, b, w, q) => { ctx.fillStyle = c; ctx.fillRect(x + a, y + b, w, q); };   // 「！」：外框兩格
  R('#3f2631', -4, -15, 8, 13); R('#3f2631', -4, -3, 8, 7); R('#ffd24a', -2, -13, 4, 9); R('#ffd24a', -2, -1, 4, 3); R('#fff3a0', -2, -13, 2, 4); }
function ambHit(h, m){
  BUB.q = []; BUB.cur = null;   // 撞上來了：「不對勁」收掉，換成他的反應
  m.amb.ph = 'fight'; m.amb.t = performance.now(); m.x = m.wx = ambX(h, m); const z = m.z, M = monOf(z, m);
  const s = hStats(h), hp0 = h.hp; h.hp = Math.max(.04, h.hp - AMB_HIT);
  HFX = { t:performance.now(), tg:m, kill:0, hurt:1, hp0, hits:[], took:[{ d:Math.max(1, Math.round((hp0 - h.hp) * s.hp)), blk:0, crit:1 }], heal:0, seg:[{ x:m.x, y:m.y, m, mhp0:1, mmax:m.mmax, from:0 }], skill:null }; m.atkT = HFX.t;
  ev('warn', '被偷襲', `${h.name}在${ZONES[z].n}被${M.nm}偷襲了！`);
  if (hasT(h, 'careful')) { say('打不過，快逃！'); ambFlee(h, M); }
  else if (AMB_FIGHT.some(t => hasT(h, t))) { h.ambHold = 1; say('我才不會輸！'); }
  else if (potTot(h) > 0 && h.hp < potLine(h, {})) { drinkHp(h); say('先喝瓶藥再說……'); }
  else if (potTot(h) > 0) { }   /* 12/28 檢查員：衝出來時先喝過、血還在喝藥線上面，就不再連喝一瓶，照平常打（不多講一句） */
  else { say('沒藥了……快逃！'); ambFlee(h, M); } }

function ambFlee(h, M){ adj('stress', 5); logLife(`在${ZONES[h.zone].n}被${M.nm}偷襲，逃回村子`); h.ambHold = 0; goHome(); }

// monKilled 用：打倒偷襲的怪，多一份素材和經驗
function ambWin(h, m, M){
  BUB.q = []; BUB.cur = null; matKill(h, h.zone, M, { x:m.x, y:m.y }); gainExp(M.exp * EXP_X * lgX());
  ev('good', '打倒偷襲的怪', `${h.name}打倒了${M.nm}！`); logLife(`在${ZONES[h.zone].n}打倒偷襲的${M.nm}`);
  say(pickS([...(h.hp < .35 ? ['呼……差點就完了'] : []) /* 血還多就不說差點就完了 */, '贏、贏了……', '嚇死我了……'])); m.amb = null; m.ambDel = 1; h.ambHold = 0; }

// 每一格畫面：衝進來的那隻（邊跑邊變大、揚起塵土）、紅框＋警示條；他不在那區打怪了就讓牠離開
function ambUI(){
  for (let k = mons.length - 1; k >= 0; k--) if (mons[k].ambDel) mons.splice(k, 1);   // 打倒的那隻（monKilled 會把牠重生，這裡拿掉）
  const h = H(), m = mons.find(x => x.amb); let el = $('ambw');
  if (m && !(h && h.act === 'hunt' && h.zone === m.z)) { ambOff(m); if (el) el.hidden = true; return; }
  if (m && m.amb.ph === 'run' && ZONES[m.z].map === 'wild') {
    const p = ambP(m), e = p * p, A = m.amb; m.x = m.wx = A.x0 + (ambX(h, m) - A.x0) * e;
    if (p > .5 && !A.said) { A.said = 1; AMB_ON = 1; try { say(AMB_SAY); } finally { AMB_ON = 0; } }
    if (p <= .5) ambBang(h, performance.now() - A.t);
    const left = h.x < m.x, k2 = 1 + p, ax = m.x, ay = m.y + 4, f = Math.floor(performance.now() / 90) % 4;
    ctx.fillStyle = '#d9c7a0'; for (let i = 1; i <= 3; i++) { const dx = (left ? 1 : -1) * (8 + i * 9) * k2, b = (Math.floor(performance.now() / 120) + i) % 3; ctx.fillRect(Math.round(ax + dx), ay - 3 - b * 2, 3, 3); }   // 塵土
    ctx.save(); ctx.translate(ax, ay); ctx.scale(k2, k2); ctx.translate(-ax, -ay); drawMonster(ctx, zoneMon(m.z), ax, ay, 'idle', f, false, left, m.ph); ctx.restore();
    if (p > .3) nameTag(ctx, monOf(m.z, m).nm, ax, ay - (18 + monTallOf(m)) * k2 - 4, 'mon');
    if (el) el.hidden = true; return; }
  const on = m && m.amb && m.amb.ph === 'fight' && h.act === 'hunt' && h.zone === m.z && heroMap(h) === 'wild';
  if (!on) { if (el) el.hidden = true; return; }
  if (!el) { el = document.createElement('div'); el.id = 'ambw'; el.innerHTML = '<div class="ambf"></div><div class="ambb"></div>'; $('mapw').appendChild(el); }
  el.hidden = false;
  const b = el.lastChild, t = (performance.now() - m.amb.t) / 1000;
  b.textContent = t < 2.5 ? `⚠ ${h.name}在${ZONES[m.z].n}被偷襲了！` : `⚠ ${h.name}的血剩 ${Math.round(h.hp * 100)}%`;
  const p = heroScr(); if (p) b.style.top = Math.max(8, p.y - 120) + 'px'; }
