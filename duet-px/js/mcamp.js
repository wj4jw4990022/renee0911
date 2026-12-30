// §F4-1 §野-根 §A3-4　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// v22.48（開發者 12/17 試跑第二題選乙「做打怪委託時在野外過夜」，草圖 docs/草圖/草圖_委託野外過夜.png 全照推薦甲）：
//   委託收工還沒做完、那裡又沒有據點（草原），走回村子要很久（單程 2.5 小時以上，來回超過半天）→ 就地搭帳篷，隔天 7 點接著打，打完才回村
//   ① 傍晚：當場一格一格搭起帳篷（約 3 秒，敲釘子「叩」）② 晚上：營火、坐在火邊吃乾糧，22 點鑽進帳篷睡（帳篷冒 Zz）
//   ③ 06:00 醒來說一句（照個性），帳篷往下收，7 點直接走去打；帳篷睡體力只回 7 成、隔天心情 −1
//   用的是住獵人小屋那套（o.stay，wild.js stayTick），多一個 o.tent＝帳篷搭在哪
const MC_FAR = 2.5, MC_STA = .7;
let MC_FX = null;   // 搭帳篷的動畫（不存檔）：{ T:那頂帳篷, t:開始的時間 }
const mcTent = h => { const o = h && h.act === 'mission' && h.mission; return o && o.stay && o.tent ? o.tent : null; };
const mcCamp = h => !!mcTent(h) && mPhase(h) === 'camp';
const mcIn = h => mcCamp(h) && (hourOf() >= 22 || hourOf() < 6);   // 在帳篷裡睡（畫面上看不到他，帳篷冒 Zz）
const mcPose = h => mcCamp(h) && hourOf() >= 19 && hourOf() < 22 ? { moving:false, crouch:true, left:true, expr:'happy' } : null;   // 坐在營火邊（營火在他左邊）
// 走回村子要多久：照他現在站的地方算（每深一層多半小時，跟 startLeg 一樣）
function mcFar(h, o){ if (!o || !(o.z >= 0) || (o.z >= 1 && OUTPOST[o.z])) return false;
  try { return legHours(h, pickMode(h, h.x, GX), h.x, GX) + layY(h.y) * .5 >= MC_FAR; } catch (e) { return false; } }
function mcPitch(h, o, first){ const c = layY(h.y);
  o.tent = { x:Math.round(h.x), y:Math.round(h.y), z:o.z, c, d:dk() }; MC_FX = { T:o.tent, t:performance.now() };
  ev('', '紮營', `${h.name}今晚在${(CELL_N[o.z] || [])[c] || ZONES[o.z].n}紮營`);   // v22.84（開發者 12/20「紮營也是」說明太繁瑣）：只寫在哪紮營
  if (first && !offline) say(pickS(['今天打不完……就地紮營！', '走回去天都黑了，今晚睡這裡', '搭帳篷囉，明天醒來直接開打'])); }
const MC_WAKE = { brave:['天亮了！今天一定打完！', '睡飽了，繼續！'], hot:['天亮了！今天一定打完！', '快點收一收，怪不等人！'], careful:['先看看四周……好，晚上沒有怪摸過來。收帳篷。', '帳篷收好，東西都在。出發。'],
  proud:['野外睡一晚算什麼，繼續！'], loyal:['今天做完就能回去跟你報告了。'], calm:['早安，草原。……收帳篷吧。'] };
// 每一刻看一次（main.js simulate，放在決定往哪走之前）
function mcTick(h, hr){ const T = mcTent(h); if (!T || offline || wqLead(h.mission)) return; const o = h.mission;
  if (hr >= 17.5 && hr < 22 && T.d !== dk() && routeOf(h.x) === o.z) { mcPitch(h, o, false); return; }   // 連住好幾晚：每天傍晚在收工的地方重新搭
  if (mPhase(h) !== 'camp') return;
  if (hr >= 19.1 && hr < 21 && T.eat !== dk()) { T.eat = dk(); say(pickS(['乾糧好硬……', '啃乾糧配營火，也還不錯', '好想吃酒館的燉菜……'])); }
  if (hr >= 6 && hr < 7 && T.wake !== dk()) { T.wake = dk(); adj('mood', -1);
    say(pickS(MC_WAKE[h.trait] || ['睡得腰好痛……繼續！', '早安……帳篷好冷。收一收出發了'])); } }
// 帳篷：搭起來一格一格長高、早上 6:20 以後一格一格收回去；營火天黑才點、天亮剩一縷煙
function mcDraw(now){ const h = H(); if (!h || !mcCamp(h)) return; const T = mcTent(h), hr = hourOf(), x = T.x, y = T.y;
  let k = 1, pit = MC_FX && MC_FX.T === T ? (now - MC_FX.t) / 3000 : 2;
  if (pit < 1) k = Math.max(1, Math.ceil(pit * 7)) / 7;
  if (hr >= 6.33 && hr < 7) k = Math.max(0, Math.ceil((1 - (hr - 6.33) / .5) * 7) / 7);
  const nt = hr >= 18.5 || hr < 6, fire = hr >= 18.5 || hr < 6;
  if (nt) { const g = ctx.createRadialGradient(x - 12, y - 6, 2, x - 12, y - 6, 56); g.addColorStop(0, 'rgba(255,190,90,.34)'); g.addColorStop(1, 'rgba(255,190,90,0)'); ctx.fillStyle = g; ctx.fillRect(x - 70, y - 60, 116, 84); }
  if (k > 0) { const t = campTent(), hh = Math.max(2, Math.round(28 * k)); ctx.drawImage(t, 0, 28 - hh, 44, hh, Math.round(x - 68), Math.round(y - hh + 2), 44, hh); }
  if (pit < 1) { const s = Math.floor(pit * 6); if (Math.floor(now / 250) % 2) { ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(x - 26), Math.round(y - 2), 2, 2); }
    ctx.font = '8px Cubic11'; ctx.fillStyle = '#ffffff'; if (s % 2 === 0) ctx.fillText('叩', Math.round(x - 32), Math.round(y - 10 - (pit * 6 % 1) * 4)); }
  ctx.fillStyle = '#6b4423'; ctx.fillRect(Math.round(x - 23), Math.round(y - 1), 10, 2); ctx.fillStyle = '#3f2631'; ctx.fillRect(Math.round(x - 23), Math.round(y + 1), 10, 1);   // 木柴
  if (fire) ctx.drawImage(rideCanvas('fire' + Math.floor(now / 250) % 3, 'room'), Math.round(x - 24), Math.round(y - 19));
  else if (hr >= 6 && hr < 7) { ctx.fillStyle = 'rgba(220,220,220,.7)'; const w = Math.floor(now / 400) % 3; ctx.fillRect(Math.round(x - 12 + w), Math.round(y - 6), 1, 4); ctx.fillRect(Math.round(x - 11 - w), Math.round(y - 11), 1, 4); }   // 熄掉的火剩一縷煙
  if (mcIn(h) && k > 0) { ctx.font = '8px Cubic11'; ctx.fillStyle = '#ffffff'; const n = Math.floor(now / 600) % 3; for (let i = 0; i <= n; i++) ctx.fillText('z', Math.round(x - 44 + i * 5), Math.round(y - 30 - i * 6)); } }
