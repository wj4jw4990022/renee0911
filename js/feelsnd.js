// §K總-10-細　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// feelsnd.js：第二、三批新動畫的聲音（方絢 12/23 決定卡「都加，先給我聽」）
// 每段演出一張時間表 [第幾毫秒, 聲音, 音量, 音高]：演到那裡就響一次。演出停住（開選單、暫停）聲音也停，跳過就不再響。
Object.assign(SFX_VOL, { rumble:.6, horde:.55, growl:.45, evil_laugh:.5, stomp:.6, smash:.65, cough:.4, nail:.45, chop:.4, tree_fall:.5, clink:.45, boing:.3, toss_up:.35, clap:.35, baby:.35, holy:.4, sword_out:.4, lock:.45, rattle:.4, chomp:.4, cart_bell:.35, party:.35 });
const FS_Q = {
  rank:[[3700, 'poof', .7], [8500, 'nail', 1], [9000, 'nail', 1, 1.05], [9500, 'nail', 1, 1.1], [9900, 'office_up', 1], [10200, 'clap', .8]],
  built:[[4700, 'poof', .6], [5400, 'built', 1], [5700, 'clap', .8]],
  meet:[[0, 'party', .6], [2700, 'boing', .6], [4900, 'party', .6], [5000, 'trust_up', .8], [5600, 'poof', .6, 1.3], [6400, 'poof', .6, 1.1], [7400, 'poof', .6, 1.4], [8300, 'poof', .6, 1.2], [9000, 'poof', .6, 1.3], [9700, 'poof', .6, 1.1]],
  born:[[600, 'baby', .8], [3000, 'trust_up', .7], [6100, 'boing', .6], [8500, 'toss_up', .8], [8900, 'built', .8], [9000, 'clap', .9], [9700, 'baby', .6, 1.12]],
  jobup:[[2900, 'stamp', .35], [4400, 'holy', 1], [6500, 'toss_up', .8, 1.2], [7000, 'lvup', .8], [9000, 'clap', .8], [9100, 'sword_out', .8], [10100, 'hit_slash', 1], [10300, 'office_up', .8], [11600, 'boing', .8]],
  fete:[[2350, 'boing', .8], [3100, 'clap', .9], [6850, 'clink', 1], [6950, 'cheers', .8], [7700, 'potion', .5], [8200, 'party', 1], [8500, 'toss_up', .9], [9480, 'clap', .7], [9700, 'toss_up', 1, 1.1], [10680, 'clap', .7], [10900, 'toss_up', 1.1, 1.2], [11900, 'clap', .8], [12300, 'built', .8]],
  first:[[2700, 'trust_up', .7], [4300, 'boing', .8], [6200, 'cheers', .5], [7100, 'cheers', .4], [8500, 'depart', .7], [10200, 'clap', .3], [12600, 'built', .9], [12700, 'boing', .7]],
  house:[[2950, 'pick_mat', 1], [4550, 'lock', 1], [5000, 'gate_open', .7], [5800, 'cheers', .8], [6000, 'boing', .8], [6620, 'boing', .8, 1.1], [6900, 'clap', .6], [8700, 'nail', 1], [9230, 'nail', 1, 1.05], [9760, 'nail', 1, 1.1], [10400, 'heal', .6], [11100, 'built', 1]],
  plague:[[500, 'cough', .7, 1.1], [1900, 'cough', .6, .85], [2400, 'potion', .5], [3700, 'cough', .6, 1.2], [4300, 'potion', .5], [5700, 'cough', .9, 1.15], [6500, 'cough', .7, .9], [7800, 'cough', 1], [9100, 'cough', 1, .97], [9500, 'trust_down', .7], [10100, 'down', .5], [10900, 'cough', .8], [12600, 'cough', .6]],
  surge:[[2200, 'rumble', 1], [3500, 'horde', 1], [4300, 'alarm', .35], [5200, 'sword_out', 1], [5700, 'growl', .9], [7000, 'growl', 1, .85], [8300, 'growl', .8, 1.15], [9900, 'growl', .4, .8]],
  rvup:[[1800, 'rumble', .5], [5200, 'thunder', .7], [6300, 'thunder', 1.2], [7000, 'boss_start', 1], [7500, 'thunder', .6, 1.2], [7700, 'evil_laugh', 1], [9600, 'thunder', .8], [10600, 'sword_out', 1]],
  rvin:[[400, 'stomp', .5], [1100, 'stomp', .6], [1800, 'stomp', .7], [2500, 'stomp', .8], [3200, 'stomp', .9], [3900, 'stomp', 1], [4600, 'stomp', 1.1], [900, 'alarm', .35], [3400, 'sword_out', .9], [5000, 'toss_up', .7, .5], [5600, 'smash', 1.2], [7400, 'growl', 1.2, .7], [7900, 'evil_laugh', 1], [10200, 'stomp', .9], [10900, 'stomp', .6], [11600, 'stomp', .4],
    [12400, 'morning', .8], [13290, 'nail', .8], [13810, 'nail', .8, 1.05], [14330, 'nail', .8], [14850, 'nail', .8, .97], [15370, 'nail', .8], [15890, 'nail', .8, 1.05], [16410, 'nail', .8], [16930, 'nail', .8, .97], [17600, 'built', 1], [17700, 'clap', .8]],
};
Object.values(FS_Q).forEach(a => a.sort((x, y) => x[0] - y[0]));
// 這幾段的聲音改由時間表管，sfx.js 開演時那一聲不響
{ const s0 = SFX; SFX = function(n, o){ if (n === 'boss_start' && !FS_ON && typeof LFE !== 'undefined' && LFE && FS_Q[LFE.k]) return; return s0(n, o); }; }
let FS_ON = 0, FS_L = null, FS_C = 0; const FS_X = {};
const fsPlay = (n, v = 1, r = 1) => { FS_ON = 1; try { SFX(n, { v, r, gap:30 }); } finally { FS_ON = 0; } };
const fsNear = x => Math.abs(cam.x - x) < 180 / cam.z + 10;
function fsTick(now){
  const L = LFE, q = L && FS_Q[L.k];
  if (L !== FS_L) { FS_L = L; FS_C = L ? (L.c > 1000 ? L.c : -1) : 0; }   // 從中間開始演的（本來就住村子的新勇者）：前面的不補響
  if (q) { const c = L.c; if (c - FS_C < 1500) q.forEach(([t, n, v, r]) => { if (t > FS_C && t <= c) fsPlay(n, v, r); }); FS_C = c; }
  if (L || offline) return;
  const X = typeof ELX !== 'undefined' && ELX;   // 寶箱怪：抖一抖、咬下去
  if (X && X.e.mimic && X.r < 3) { const e = now - X.t0, b = e < 700 ? -1 : Math.floor((now / 1150) - .62); if (FS_X.mm !== X) { FS_X.mm = X; FS_X.b = b; FS_X.ra = 0; } if (e > 260 && !FS_X.ra) { FS_X.ra = 1; fsPlay('rattle', 1); } if (b !== FS_X.b) { if (FS_X.b !== -1 && b > 0) fsPlay('chomp', .8); FS_X.b = b; } }
  const T = typeof MC_FX !== 'undefined' && MC_FX;   // 搭帳篷敲釘子
  if (T && now - T.t < 3000 && fsNear(T.T.x)) { const k = Math.floor((now - T.t) / 500 - .55); if (k >= 0 && FS_X.pg !== T.t + ':' + k) { FS_X.pg = T.t + ':' + k; fsPlay('nail', .8, .95 + k % 3 * .05); } }
  if (f3Cam.d && fsNear(CARX)) { const d = f3Cam.d, e = now - f3Cam.t - (f3Cam.dx / 170 - 1) * 5200; if (FS_X.cv !== d) { FS_X.cv = d; FS_X.cs = e < 2000 ? 0 : 2; } if (FS_X.cs === 0) { FS_X.cs = 1; fsPlay('coach', .8); } if (FS_X.cs === 1 && e > 5700) { FS_X.cs = 2; fsPlay('cart_bell', 1); } }   // 商隊進來、開張搖鈴
}
{ const d0 = drawMap; drawMap = function(now){ d0(now); try { if (S && H()) fsTick(now); } catch (e) { if (!scnErr++) console.error(e); } }; }
// 伐木工人：砍下去「喀」、樹倒「嘩」（看得到才響）
{ const l0 = lumberDraw; lumberDraw = function(s, now){ l0(s, now); if (offline || !fsNear(s.sx)) return; const q = now % 14000, C = 1150, n = Math.floor(q / C - .56), m = Math.floor(now / 2600 - .7), k = Math.floor(now / 14000);
  if (FS_X.lm == null) { FS_X.lm = m; FS_X.ln = k + ':' + n; FS_X.lf = q > 8150 ? k : k - 1; return; }
  if (n >= 0 && n < 7 && FS_X.ln !== k + ':' + n) { FS_X.ln = k + ':' + n; fsPlay('chop', .8, .92 + n % 3 * .06); } if (q > 8150 && FS_X.lf < k) { FS_X.lf = k; if (q < 9000) fsPlay('tree_fall', .8); } if (m !== FS_X.lm) { FS_X.lm = m; fsPlay('chop', .6, 1.25); } }; }
