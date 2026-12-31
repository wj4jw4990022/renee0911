// §D1 §B1 §B2　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// ================= v18：新戰鬥系統（11/29 定案，見 docs/勇者經紀人_能力數據表.md、怪物數據表.md、戰鬥模擬第二～五輪） =================
// 九種能力：攻擊、血量（點數）、防禦、速度、爆擊、閃避、連擊、回復、格擋。h.hp 仍是 0～1 的比例，扣血＝傷害 ÷ 血量點數。
// 數字由 design-wip design/data/stats.py、monsters.py 算出來（改那邊要同步這裡）。

const C2CLS = {   // 大類基礎：攻擊倍數、血量倍數、防禦（%，另外每級 +0.3%）；v18.3 起其他能力都靠裝備
  warrior:{ atk:1.10, hp:1.20, df:5, w:'onehand', sub:null },
  archer: { atk:1.00, hp:1.00, df:2, w:'bow',     sub:'quiver' },
  mage:   { atk:1.25, hp:0.95, df:0, w:'staff',   sub:'book' },
  thief:  { atk:1.05, hp:1.00, df:2, w:'dagger',  sub:null },
};
// 分支（Lv10 二轉時選，方絢 12/29 從 15 級提早；等級在 JOB_LV）：名字（二轉、三轉、四轉）、武器、副手、加成、爆擊傷害、特色說明
const BRANCH = {
  sword:   { c:'warrior', n:['劍士', '狂戰士', '英雄'],        w:'twohand', sub:null,     b:{ cri:10 },               crd:2.3, d:'攻擊、爆擊；爆擊傷害 ×2.3' },
  knight:  { c:'warrior', n:['見習騎士', '騎士', '聖騎士'],    w:'onehand', sub:'shield', b:{ df:4, blk:12, reg:2 },  crd:2,   d:'防禦、格擋、回復；格擋時只受 20% 傷害，還會盾擊' },
  lancer:  { c:'warrior', n:['槍兵', '龍騎士', '黑騎士'],      w:'lance',   sub:null,     b:{},                       crd:2,   d:'先出手、擊退；三轉後破甲；雙手拿槍沒有盾' },
  hunter:  { c:'archer',  n:['獵人', '遊俠', '神射手'],        w:'bow',     sub:'quiver', b:{ aspd:10, cmb:12 },      crd:2,   d:'攻速、連擊；連擊可以一直接' },
  xbow:    { c:'archer',  n:['弩手', '狙擊手', '箭神'],        w:'xbow',    sub:'quiver', b:{ cri:12 },               crd:2.5, d:'爆擊；爆擊傷害 ×2.5' },
  fire:    { c:'mage',    n:['火毒法師', '魔導士', '大魔導士'], w:'staff',   sub:'book',   b:{},                       crd:2,   d:'攻擊；打中附帶持續傷害' },
  ice:     { c:'mage',    n:['冰雷法師', '魔導士', '大魔導士'], w:'staff',   sub:'book',   b:{},                       crd:2,   d:'控制：機率讓怪停住不能回擊' },
  priest:  { c:'mage',    n:['僧侶', '祭司', '主教'],          w:'rod',     sub:'book',   b:{ reg:10, hp:.2 },        crd:2,   d:'回復；交手中回血；剋不死系 ×2' },
  assassin:{ c:'thief',   n:['刺客', '暗殺者', '夜使者'],      w:'darts',   sub:null,     b:{ aspd:10, cri:14 },      crd:2.3, d:'攻速、爆擊；爆擊傷害 ×2.3' },
  rogue:   { c:'thief',   n:['俠盜', '神偷', '暗影神偷'],      w:'dagger',  sub:null,     b:{ eva:12, hp:.1 },        crd:2,   d:'閃避；打怪多拿錢' },
};
const BRANCHES_OF = c => Object.keys(BRANCH).filter(k => BRANCH[k].c === c);
const WTYPE = {   // 武器種類：名字、攻擊倍數、附帶
  twohand:{ n:'雙手劍', m:1.2,  a:{ aspd:-10 } }, onehand:{ n:'單手劍', m:1.0, a:{} }, lance:{ n:'長槍', m:1.05, a:{} },
  bow:{ n:'弓', m:.9, a:{ aspd:10 } }, xbow:{ n:'弩', m:1.0, a:{ cri:8, hit:5 } },
  staff:{ n:'法杖', m:1.1, a:{} }, rod:{ n:'短杖', m:.95, a:{ reg:4 } },
  darts:{ n:'飛鏢', m:.9, a:{ aspd:10 } }, dagger:{ n:'短刀', m:.95, a:{ eva:8 } },
};
const JOB_LV = [1, 10, 30, 45],   /* §B3（方絢 12/29）：第一次轉職 15 → 10 級，第二、三次不變 */
  NEW_LV_MAX = JOB_LV[1] - 1,   /* §B3（方絢 12/29 選「上限改 9 級」）：接班的新人、徒弟、孩子最高幾級起跳＝比第一次轉職少 1 級，還是要自己練到才轉 */
  JOB_ATK = [1, 1.3, 1.65, 2.0], JOB_HP = [1, 1.2, 1.4, 1.6];
const MAT_ATK = [1, 1.6, 2.6, 4.2];
// 裝備（衣服、頭盔、手套、鞋子、飾品、副手）每級數值：布／皮／鎖子／板
const GEAR2 = {
  body:{ n:'衣服', k:'df',  v:[0, 12, 22, 32], ln:['布衣', '皮甲', '鎖子甲', '板甲'], price:[0, 250, 1200, 3000] },
  head:{ n:'護額', k:'hpp', v:[0, 10, 20, 35], ln:['布護額', '皮護額', '鐵護額', '鋼護額'], price:[0, 150, 700, 1800] },
  hand:{ n:'手套', k:'cri', v:[0, 4, 7, 10],   ln:['布手套', '皮手套', '鎖子手套', '板金手套'], price:[0, 150, 700, 1800] },
  foot:{ n:'鞋子', k:'aspd', v:[0, 5, 8, 12],   ln:['布鞋', '皮靴', '鎖子靴', '板金靴'], price:[0, 150, 700, 1800], eva:[0, 2, 4, 6] },
  acc: { n:'戒指', k:'reg', v:[0, 3, 5, 8],    ln:['木戒指', '銅戒指', '銀戒指', '金戒指'], price:[0, 150, 700, 1800] },
};
const SUB2 = {
  shield:{ n:'盾', k:'blk', v:[0, 8, 12, 16], ln:['木盾', '鐵盾', '鋼盾', '秘銀盾'] },
  quiver:{ n:'箭', k:'cmb', v:[0, 6, 10, 14], ln:['木箭', '鐵箭', '鋼箭', '秘銀箭'] },
  book:  { n:'魔法書', k:'cri', v:[0, 4, 7, 10], ln:['入門魔法書', '中級魔法書', '高級魔法書', '秘銀魔法書'] },
};
const SUB_PRICE = [0, 150, 700, 1800];
const CAP2 = { df:60, aspd:40, hit:20, cri:50, eva:40, cmb:40, reg:25, blk:50 };   // v18.14：攻速上限 40%、命中 20（怪物閃避最多 15%）
const RARE = [{ n:'普通', c:'#f4f0e6', p:1 }, { n:'稀有', c:'#59a8ff', p:1.5 }, { n:'罕見', c:'#b77cff', p:2.5 }, { n:'傳說', c:'#f2c14e', p:4 }];
const STAT_N = { atk:'攻擊', hp:'血量', df:'防禦', aspd:'攻速', hit:'命中', cri:'爆擊', eva:'閃避', cmb:'連擊', reg:'回復', blk:'格擋', hpp:'血量', spd:'攻速' };

// 勇者身上的裝備（新存檔才有）：h.eq = { body, head, hand, foot, acc, sub }，每格 { m:材質 0～3, r:稀有度 0～3, x:[[能力, 數值], ...] }；武器沿用 h.wpn／h.wf，衣服鍛造 h.af
const eqOf = h => { if (!h.eq) h.eq = { body:{ m:h.arm || 0, r:0, x:[] }, head:{ m:0, r:0, x:[] }, hand:{ m:0, r:0, x:[] }, foot:{ m:0, r:0, x:[] }, acc:{ m:0, r:0, x:[] }, sub:{ m:0, r:0, x:[] } }; return h.eq; };
const brOf = h => h.job && h.br && BRANCH[h.br] ? BRANCH[h.br] : null;
const wTypeOf = h => { const b = brOf(h); return b ? b.w : C2CLS[h.cls].w; };
const subOf = h => { const b = brOf(h); return b ? b.sub : C2CLS[h.cls].sub; };
const jobName2 = h => { const b = brOf(h); return b ? b.n[Math.min(2, h.job - 1)] : CLS[h.cls].n; };

// 九種能力
// §B-戰力：夜貓子晚上打得好、早上第一個小時慢，畫面上的戰力和「比建議戰力」一律用平常的數字，不會一個晚上跳來跳去。真的打、他自己做決定照舊用當下的
//   powerN＝平常的戰力；dayPw(f)＝整頁都照平常的算
let NIGHT_OFF = 0;
function powerN(h){ NIGHT_OFF++; try { return power(h); } finally { NIGHT_OFF--; } }
function dayPw(f){ return function(){ NIGHT_OFF++; try { return f.apply(this, arguments); } finally { NIGHT_OFF--; } }; }
function hStats(h){
  const c = C2CLS[h.cls] || C2CLS.warrior, b = brOf(h), g = gearOf(h), wt = WTYPE[wTypeOf(h)], job = h.job || 0;
  // v18.3（21:42 開發者）：基礎只有攻擊、防禦、血量；速度、爆擊、閃避、連擊、回復、格擋從 0 開始，全靠裝備
  // v18.14（11/30 00:33～00:36 開發者）：「速度」（多揮一下＝和連擊重複）拿掉，改成兩項：攻速（出手間隔變短）、命中（怪物比較閃不掉）。舊裝備上的速度當成攻速
  const s = { df:c.df + h.lv * .3, aspd:0, hit:0, cri:0, eva:0, cmb:0, reg:0, blk:0, mpx:0 };
  let hpp = 0, watk = 1;
  const add = (k, v) => { if (k === 'spd') k = 'aspd'; if (k === 'hpp' || k === 'hp') hpp += v; else if (k === 'mp') s.mpx += v; else if (k === 'atkx') watk = v; else if (k in s) s[k] += v; };
  if (b && b.b.df) add('df', b.b.df);   // 分支只留防禦、血量加成
  // v18.6：裝備全部從寶箱來（js/loot.js）：主能力看寶箱的區域、顏色、強化；附帶看顏色
  SLOTS7.forEach(sl => { const it = g[sl]; if (!it || (sl === 'sub' && !subOf(h))) return; itemMain(h, it).forEach(([k, v]) => add(k, v)); (it.x || []).forEach(([k, v]) => add(k, v)); });
  let setAtk = 0; if (typeof setBonus === 'function') setBonus(h).forEach(([k, v]) => { if (k === 'atkp') setAtk += v; else if (k === 'mpp') s.mpx += (20 + h.lv * 2) * ((typeof MPC !== 'undefined' && MPC[h.cls]) || 1) * v / 100; else add(k, v); });   // v22.04（套裝，開發者 12/15）：湊 2 件、4 件的加成
  if (g.w) Object.entries(wt.a).forEach(([k, v]) => add(k, v * (g.w.z >= 2 ? 1 : .5)));   // 武器種類的附帶（森林以前拿到的只有一半）
  if (hasP(h, 'iron')) s.df += 10;
  s.df += ch(h, 'guard') * 80;   // 古代護符 0.15 → +12%、人魚的鱗片 0.12 → +10%
  if (typeof HSRAW !== 'undefined' && HSRAW) Object.assign(HSRAW, s);   // §E1-5：貼卷軸要知道哪一項已經到上限（scroll5.js capRaw）
  Object.keys(CAP2).forEach(k => { s[k] = clamp(s[k], 0, CAP2[k]); });
  // v22.66（12/18 討論決定 6）：空手（沒拿武器）威力 ×0.8，拿到草原白武器就看得出變強
  const fb = typeof fgBody === 'function' ? fgBody(h) : { take:1, hp:1, all:1 };   // v22.66：防具、飾品強化加在勇者全身
  let atk = (8 + h.lv * 3.2) * (g.w ? watk : .8) * wt.m * c.atk * JOB_ATK[job] * ageMul(h) * fb.all;
  if (hasP(h, 'lame')) atk *= [.85, .9, .95][h.aid || 0];
  if (setAtk) atk *= 1 + setAtk / 100;   // v22.04：套裝的攻擊加成
  atk *= 1 + ch(h, 'pw') + (h.boost || 0) + ((h.sharp || 0) > S.day ? .03 : 0) + ((h.tune || 0) > dk() ? .05 : 0);   // tune：v23.33 以前「加班幫他保養裝備」留下的，舊存檔照舊到期，現在沒有地方會再給（§I2-3g）
  if (h.sta < 20) atk *= .7; else if (h.sta < 40) atk *= .88;
  if (h.health < 50) atk *= .85;
  if (hasT(h, 'rash')) s.aspd += h.trait === 'rash' ? 5 : 2.5;   // v19.0：急躁出手稍快
  if (hasP(h, 'night') && !NIGHT_OFF && typeof hourOf === 'function' && S) { const hr = hourOf(); if (hr >= 18 || hr < 6) atk *= 1.1; else if (hr < 8) atk *= .9; }   // 夜貓子：晚上打得好、早上第一個小時慢
  const hp = (60 + h.lv * 12) * c.hp * (1 + (b && b.b.hp || 0)) * JOB_HP[job] * (1 + hpp / 100) * (1 + ch(h, 'hp')) * fb.hp * fb.all;
  s.atk = atk; s.hp = hp; s.tk = fb.take; s.crd = b ? b.crd : 2; s.br = b ? h.br : null; s.job = job;   // tk＝衣服強化：受到的傷害再乘這個（不算進防禦上限）
  return s;
}
// v18.55：28 種怪的平均打空機率（怪物閃避 − 命中，最少 0）
const missAvg = hit => { const L = MON2.flat(); return L.reduce((a, r) => a + Math.max(0, r[5] - hit / 100), 0) / L.length; };
// 戰力＝√（每次交手平均傷害 × 耐打度），Lv1 平均約 12
const PW_REF = 4.0634;
function power2(h, sx){   // v18.55：sx＝另外給的能力（夥伴加成試算用）
  const s = sx || hStats(h), swings = 2 * (1 + s.aspd / 100), cmb = s.cmb / 100;   // v18.14：攻速＝同樣時間出手比較多次
  let out = s.atk * swings * (1 + s.cri / 100 * (s.crd - 1)) * (s.br === 'hunter' ? 1 / (1 - cmb) : 1 + cmb);
  if (s.br === 'fire') out *= 1.15;
  // v18.44（開發者「魔力、命中也算進戰力」）：命中＝打中率（怪物平均閃避一成；命中 0 照舊、10 以上最多 +11%）；魔力＝一天能放幾次技能（只算裝備多的魔力，同等級沒裝備的人照舊）
  // v18.55（12/2 開發者「勇者戰力細算，需包含所有附加能力值」）：每一點附加能力都要算進去——
  // 命中：照 28 種怪真的閃避率算平均打空（原本超過 10 就不算）；魔力：多的魔力一直有用（原本封頂 5 成就不算）；逆守之刃也算
  out *= (1 - missAvg(s.hit)) / (1 - missAvg(0));
  if (typeof maxMp === 'function' && typeof skMinCost === 'function') { const mc = skMinCost(h);
    if (mc) { const N = 10.5 / (STEP / DAY_SEC * 24) * (1 + s.aspd / 100), r = m => .5 * (1 - Math.exp(-2.2 * m / (mc * N))), M = maxMp(h); out *= (1 + r(M)) / (1 + r(Math.max(0, M - (s.mpx || 0)))); } }
  if (s.br === 'knight') out *= 1 + .5 * s.df / 200;   // 逆守之刃：大約一半的出手有加成
  let take = (1 - s.df / 100) * (1 - s.eva / 100) * (1 - s.blk / 100 * (s.br === 'knight' ? .8 : .7)) * (s.tk || 1);
  if (s.br === 'ice' || s.br === 'lancer') take *= .85;
  const tough = s.hp / take * (1 + s.reg / 100 * 2);
  return Math.sqrt(out * tough) / PW_REF;
}

// ---------- 怪物（7 區 × 4 種；順序照 MON_NAMES：a、c、b、d） ----------　§C1
// [名字, 強弱, 血, 攻擊, 防禦, 閃避, 每次交手出手幾下, 金幣, 經驗, 不死系, 特色]
const MON2 = [
  [['史萊姆', '弱', 17, 4.7, 0, 0, 1, 3.6, 2.4, 0, ''], ['蜜蜂', '普通', 24, 6.8, 0, .1, 2, 6, 4, 0, ''], ['野豬', '偏強', 31, 8.1, 0, 0, 1, 8.4, 5.6, 0, 'charge'], ['稻草人', '強敵', 44, 5.3, .2, 0, 1, 13.2, 8.8, 0, '']],
  [['蘑菇怪', '弱', 94, 10.9, 0, 0, 1, 9.6, 8.4, 0, 'spore'], ['樹樁怪', '普通', 135, 15.5, .15, 0, 1, 16, 14, 0, ''], ['哥布林', '偏強', 176, 18.6, 0, .1, 1, 22.4, 19.6, 0, 'steal'], ['毒蜘蛛', '強敵', 216, 20.2, 0, .05, 1, 35.2, 30.8, 0, 'venom']],
  [['仙人掌怪', '弱', 252, 19.5, .1, 0, 1, 25.2, 24, 0, 'thorn'], ['沙蟲', '普通', 360, 27.8, 0, .15, 1, 42, 40, 0, ''], ['木乃伊', '強敵', 576, 36.2, .1, 0, 1, 92.4, 88, 1, ''], ['禿鷹', '偏強', 468, 33.4, 0, .15, 2, 58.8, 56, 0, '']],
  [['石頭精', '弱', 462, 32, .2, 0, 1, 45, 43.2, 0, ''], ['蝙蝠', '普通', 660, 45.7, 0, .25, 2, 75, 72, 0, ''], ['骷髏礦工', '偏強', 858, 54.9, .1, 0, 1, 105, 100.8, 1, ''], ['石魔像', '強敵', 1056, 59.5, .35, 0, 1, 165, 158.4, 0, 'slow']],
  [['章魚', '弱', 798, 49.3, 0, .1, 1, 75, 75, 0, 'ink'], ['海星', '普通', 1140, 70.4, 0, 0, 1, 125, 125, 0, 'regen'], ['魚人', '偏強', 1482, 84.5, .1, .1, 1, 175, 175, 0, ''], ['螃蟹', '強敵', 1824, 91.6, .3, 0, 1, 275, 275, 0, 'shell']],
  [['雪球怪', '弱', 1092, 57.2, 0, .1, 1, 102, 105, 0, ''], ['冰狼', '普通', 1560, 81.7, 0, .1, 2, 170, 175, 0, ''], ['雪怪', '偏強', 2028, 98, .15, 0, 1, 238, 245, 0, 'rage'], ['冰晶', '強敵', 2496, 106.2, .2, 0, 1, 374, 385, 0, 'freeze']],
  [['小惡魔', '弱', 1680, 90.7, 0, .15, 1, 107.1, 111.3, 0, ''], ['惡魔之眼', '普通', 2400, 129.6, 0, .1, 1, 178.5, 185.5, 0, 'gaze'], ['黑騎士', '偏強', 3120, 155.5, .3, 0, 1, 249.9, 259.7, 1, ''], ['暗黑法師', '強敵', 3840, 168.5, 0, .1, 1, 392.7, 408.1, 0, 'dark']],
];
const MON_SPEC = { charge:'衝撞：比較容易爆擊（三成，一般怪一成）', spore:'孢子：打中兩成機率中毒', steal:'順手牽羊：打中一成機率偷走 1～3 金', venom:'劇毒：打中三成機率中毒',
  thorn:'有刺：每打一下反彈 3% 傷害', slow:'很硬很慢：三次出手的機會只出手兩次', ink:'噴墨：一成機率讓勇者少揮一下', regen:'再生：每次出手回 5% 血', shell:'硬殼：兩成機率格擋',
  rage:'怒吼：血少於一半時攻擊 ×1.3', freeze:'冰凍：兩成機率讓勇者接下來 2 次交手不能出手', gaze:'凝視：比較容易爆擊（三成，一般怪一成）', dark:'黑魔法：無視勇者一半的防禦' };
const ZPW2 = [12, 39, 88, 166, 310, 362, 649];   // 各區「建議戰力」＝剛追上那一區的平均勇者戰力（危險度、任務難度都照這個比）
const ZPW_OLD = [8, 45, 120, 220, 380, 520, 800];
const pwFromOld = D => { for (let i = 0; i < ZPW_OLD.length - 1; i++) if (D <= ZPW_OLD[i + 1]) { const a = ZPW_OLD[i], b = ZPW_OLD[i + 1]; return ZPW2[i] + (ZPW2[i + 1] - ZPW2[i]) * Math.max(0, D - a) / (b - a); } return D * ZPW2[6] / ZPW_OLD[6]; };   // 舊難度換成新戰力尺度
const BOSS_ST = { 0:{ hp:20000 * .6 * BAL_ZM[2] * BAL_LONG /* v21.22：跟著建議戰力 500 → 300 降成六成 */, atk:82 * BAL_ZM[2] / BAL_LONG, df:.2, ud:1, every:4 }, 1:{ hp:80000 * BAL_ZM[6] * BAL_LONG * 2.4, atk:175 * BAL_ZM[6] / BAL_LONG * 5.52 /* §C3-難（方絢 12/26 選「更難」）：血 101.6 萬、攻擊 1,495；厚皮、有朋友時血多 15% 見下面 */, df:.2, ud:0, every:3, rage:1, thk:6200 } };   // v20.39：照數值平衡放大   // v18.3：能力改成靠裝備後重新校準（原 22500／95.5、90000／200.8）   // 骸骨魔王、深淵魔王
// 深淵魔王的厚皮（方絢 12/26）：他一次出手（連擊、毒、朋友那一下都加起來）超過 thk 的部分只算一成。當場打、離線、試打都用這個
//   thkNew(怪) 每次交手開一個，回傳的函式把每一下換成真的扣多少；加起來＝整次出手一起算的結果
const THK_K = .1, BOSS_CP = 1.15;
const thkNew = c => { if (!c || !c.thk) return d => d; const T = c.thk, f = x => x <= T ? x : T + (x - T) * THK_K; let sum = 0; return d => { const a = f(sum); sum += d; return f(sum) - a; }; };
// 有朋友一起打（會出手的那種）：深淵魔王的血多 15%，開打時算一次（L.cpK 記住，之後朋友離開也不變回來）
const bossCp = o => { const n = o && o.boss2 && o.comp && npc(o.comp); return n && n.alive && compFights(n) ? BOSS_CP : 1; };
function lvCp(o){ const L = o.lv, c = L && L.q[0]; if (!o.boss2 || !c || L.cpK) return;
  if (!c.thk) { const B = BOSS_ST[1]; if (L.n || L.mhp < c.hp) return; c.hp = L.mhp = B.hp; c.atk = B.atk; c.thk = B.thk; }   // 舊存檔已經接了、還沒開打的：換成新的魔王；打到一半的照舊打完
  L.cpK = bossCp(o); c.hp *= L.cpK; L.mhp *= L.cpK; }
// v18.3（21:37 開發者：一隻怪平均打 4～5 下）：怪物血量、金幣、經驗 ×MON_HPX；攻擊 ×MON_ATKX；受傷：（這下掉的比例 − INJ_T）× INJ_K
const MON_HPX = 2.2, MON_ATKX = .6, AGGRO_R = 46;
const MOB_ON = z => z !== 0;   // v22.47（開發者 12/17「改」；12/16「目前只有草原的怪物不會主動打勇者」）：草原的怪不圍上來，只有他正在打的那隻還手；其他區照舊圍攻
// v18.37（12/1 16:41～16:43 開發者「取消被打傷的失敗，而是轉為怪物給予爆擊，依血量來判定是否輕重傷」「一起改」）：
// 拿掉「被打一下就可能受傷收工」（原本 INJ_T／INJ_K／INJ_HV）；怪物出手一成爆擊 ×2（衝撞、凝視原本兩成 ×2，改成再多兩成爆擊）；
// 撤退時看剩多少血：一成到兩成五＝輕傷、不到一成＝重傷、兩成五以上不受傷；歸零照舊瀕死。任務、野外、模擬都一樣。
const MON_CRIT = .1, MON_CRD = 2, POT0_RT = .1;   // POT0_RT：§D4-1 v23.09 身上沒血量藥水時撤退線多一成
// v22.39（開發者 12/16「草原一秒一下」「改 -0.02 秒」）：怪物照自己的秒數出手，不再固定「勇者兩次交手才一次」。
// 草原第 1 層 1 秒一下，每深一層快 0.02 秒（7 區 × 4 層＝28 層，魔王城深處 0.46 秒）；秒數＝1 倍速的現實秒（勇者沒加攻速約 0.73 秒一下，攻速照舊再縮短）。
// 換成「基本交手間隔 STEP」來算；怪物比勇者快時，一次交手可能出手兩輪。魔王照舊每 2 個間隔一次（D：魔王戰不動）。
// 碰到新的一隻怪（開發者 12/16「第一秒都是馬上攻擊後才開始依各別的攻速計時」）：碰面那次交手勇者先打、怪物馬上還手，之後各自照攻速計時。
// 遠程（弓手、法師，開發者 12/16「先手打一下，打一下後勇者開始計時，怪物則是走到勇者面前才直接第一下後開始計時」）：怪物還沒走到就先射一下（就是他的第一下，傷害照平常，不再多打一下），
// 怪物被射了才衝過來，要 MON_WALK 秒（畫面上衝過來的速度照這個），走到面前馬上打一下，之後照自己的秒數。一下就貼在面前的怪照近戰算。
const MON_SEC0 = 1, MON_SEC_D = .02, MON_WALK = 1;
const monSec = (z, c) => Math.max(.2, MON_SEC0 - MON_SEC_D * (clamp(z || 0, 0, 6) * 4 + clamp(c || 0, 0, 3)));
const monGap = (z, c, boss) => boss ? 2 : monSec(z, c) / STEP;
// 這次交手（勇者這一下）到下一次交手之間，怪物出手幾輪。o[k]＝離怪物下一次出手還有多久（基本間隔 STEP 為單位）；fresh＝剛碰到這隻；walk＝還要走幾秒才到面前
function monTurns(o, k, gap, asp, fresh, walk){ const d = 1 / asp;
  if (fresh) o[k] = (walk || 0) / STEP; else if (typeof o[k] !== 'number' || o[k] > gap + 4) o[k] = gap - d;   // 魔王、舊存檔：照舊隔一段才出手
  let n = 0; while (o[k] < d - 1e-9 && n < 4) { n++; o[k] += gap; } o[k] -= d; return n; }
// v18.40：交手次數 ×TEMPO，所以每次交手的「量」都 ÷TEMPO（勇者、怪物的傷害、中毒、回血、毒霧、再生、犧牲、金錢鏢、偷錢、扭到腳）；機率、持續幾次照舊（次數變多＝效果一樣）
const tempoS = s => Object.assign({}, s, { atk:s.atk / TEMPO }), PZ = (n, v) => Array(n * TEMPO).fill(v / TEMPO);
const monCrit = M => chance(MON_CRIT + (M && (M.fx === 'charge' || M.fx === 'gaze') ? .2 : 0));
const injByHp = hp => hp < .1 ? 'heavy' : hp < .25 ? 'light' : null;
const grdInj = (h, inj) => { if (h.grdSv) { h.grdSv = 0; if (inj === 'heavy') return 'light'; } return inj; };   // v21.49（開發者 12/12 選甲）：神聖守護救回來的那一次，撤退只算輕傷
// v21.99（小事 3，開發者 12/15 選甲）：夜裡的委託開打時也算夜行怪（名字、強一成五、錢 1.5 倍，跟晚上自己打怪一樣）
const nightMis = h => !!(h && h.act === 'mission' && h.mission && h.mission.nite === 1);   // 排怪物隊伍的時候可能還是白天，所以只看是不是夜怪委託
const monOf = (z, m) => { const row = MON2[z] || MON2[0], i = typeof monIdx === 'function' ? monIdx(m) : ((m && m.s) || 0) % 4, r = row[i];
  const zi = MON2.indexOf(row), zm = BAL_ZM[zi] || 1;   // v20.39：數值平衡（血、攻擊照區放大，打得久一點；金幣補回每月收入）
  const nf = typeof nightHunting === 'function' && (nightHunting(H()) || nightMis(H())), nt = nf && zi <= NIGHT_ZMAX ? 1.15 : 1, ng = nf && zi <= NIGHT_ZMAX ? 1.5 : 1, sm = sgM(), sx = sgX();   // v21.17 夜-1：夜行怪強一成五、錢 1.5 倍；sm、sx：魔物大潮（§I4-4-潮）
  const o = { nm:ng > 1 && NIGHT_NM[zi] ? NIGHT_NM[zi][MON_NAMES[zi].indexOf(r[0])] || r[0] : r[0], tier:r[1], hp:r[2] * MON_HPX * zm * BAL_HP * nt * sm, atk:r[3] * MON_ATKX * zm / BAL_LONG * nt * sm * (DNG_A[zi] || 1) /* v20.47：攻擊照 v20.39（不然受傷變很多） */, df:r[4], ev:r[5], sp:r[6], gold:r[7] * MON_HPX * BAL_GOLD * BAL_KX * ng * sx, exp:r[8] * MON_HPX * BAL_KX * sx, ud:r[9], fx:r[10], i }; return m && m.amb && typeof ambMon === 'function' ? ambMon(o, r, row[3]) : o; };   // v21.23：偷襲的怪

// v22.56（開發者 12/17「技能現在不是改有魔力就使用嗎？」）：→「說明可以改技能的效果或威力」：說明字只寫效果和威力，拿掉舊的「每 N 次交手」（現行是 v18.25／v18.44 起每次交手魔力夠就一半機會放）
// ---------- 技能（11/29 定案；技能都對每一隻怪有效）：大類 Lv1、分支 Lv10（方絢 12/29 從 15 級提早）、Lv30、四轉 Lv45 ----------　§D2 §B1
const SKILL = {
  warrior:[['重擊', '傷害 ×2']], archer:[['三連射', '多射 2 下']], mage:[['火球', '先放一發，傷害 ×1.5']], thief:[['偷襲', '必定爆擊'], ['偷竊', '打倒怪三成機率多拿半份金幣'], ['眼尖', '撿到寶箱的機率 ×1.5']],
  sword:[['怒氣', '血少於一半時攻擊 +30%'], ['旋風斬', '多揮 2 下'], ['無雙', '旋風斬必定爆擊']],
  knight:[['鐵壁', '之後 4 次格擋 +40%'], ['聖光護體', '每次交手回 0.75% 血'], ['神聖守護', '一個月一次，致命傷剩 1 血，接下來 3 次傷害不扣血，毒也算，撤退只算輕傷']],
  lancer:[['突刺', '先出手那一下傷害 ×1.5'], ['龍之咆哮', '之後 4 次怪不能回擊'], ['犧牲', '扣 10% 血，傷害 ×2.5']],
  hunter:[['箭雨', '多射 2 下'], ['鷹眼', '連擊 +20%'], ['暴風箭雨', '箭雨變成 4 下']],
  xbow:[['瞄準', '必定爆擊'], ['穿甲箭', '無視怪物防禦，爆擊 +10%'], ['致命一箭', '瞄準的那一下 ×4']],
  fire:[['毒霧', '打中後怪物中毒，每次交手扣 1.25% 血'], ['爆炎', '每 2 次交手先放一發小爆炎 ×0.8'], ['隕石', '小爆炎變成 ×1.6']],
  ice:[['冰凍', '之後 2 次怪不能回擊'], ['連鎖閃電', '打倒後多的傷害傳給下一隻'], ['暴風雪', '冰凍變成 4 次']],
  priest:[['治癒', '血少於一半時回 25%，每週 2 次'], ['淨化', '之後 2 次必中＋解毒'], ['復活', '一個月一次，瀕死時自己站起來（剩 30%）']],
  assassin:[['影分身', '之後 4 次攻速 +50%'], ['背刺', '必定爆擊'], ['三連飛鏢', '傷害 ×1.25']],
  rogue:[['煙霧彈', '之後 4 次閃避 +40%'], ['神偷', '打倒怪三成機率再多拿半份金幣'], ['金錢鏢', '花 20 金丟一發 ×3']],
};
// v18.55（12/2 開發者「防禦力高的職業，轉職後給予依照防禦力來計算攻擊的技能」）：騎士這條（防禦最高）二轉起多一招
const SKILL_X = { knight:[['逆守之刃', '主動：防禦的一半變成攻擊加成（防禦 40% → 攻擊 +20%），持續 3 次出手；防禦不會變少']] };
const skillsOf = h => [...SKILL[h.cls], ...(h.job && h.br ? SKILL[h.br].slice(0, h.job) : []), ...(h.job && h.br && SKILL_X[h.br] ? SKILL_X[h.br] : [])];

// 附近圍上來的怪（不含正在打的那隻）：勇者打怪時，同一區、AGGRO_R 以內的怪都會主動上來打（離線時沒有畫面，順便把稍遠的拉近一點）
// §任-1a-2（方絢 12/22「三個都改」）：打森林以後的守門一對一，旁邊的怪讓開、不出手（畫面 map.js drawMons）
const gateSolo = h => !!(h && h.target && (h.target.gate || h.target.roam) && h.target.z > 0);   // roam：遊蕩精英（§C2-5）
function mobOf(h, tg){ const now = performance.now(); if (!MOB_ON(h.zone) || gateSolo(h)) return [];
  const L = mons.filter(o => o !== tg && o.z === h.zone && !(o.born && now - o.born < 1500) && Math.hypot(o.x - h.x, o.y + 4 - h.y) < AGGRO_R);
  if (offline) mons.forEach(o => { if (o !== tg && o.z === h.zone && !L.includes(o)) { const d = Math.hypot(o.x - h.x, o.y + 4 - h.y); if (d < AGGRO_R * 2) o.x += Math.sign(h.x - o.x) * Math.min(Math.abs(h.x - o.x), 10); } });
  return L; }

const HUNT_HURT = 5;   // v21.23（開發者 12/10「沒有差點死掉的刺激感」）：平常在地圖上打的怪打人痛五倍（一隻約掉一成血）；委託、守門、魔王不動
// ---------- 每天打怪：一次交手（取代舊的 step；每 STEP 遊戲秒一次） ----------　§D1 §D1-1 §D1-2
// 勇者揮 2 下＋速度機率多 1 下；打倒一隻後剩下的揮擊接著打旁邊下一隻（模擬第二輪 B 版，19:19 開發者「依模擬」）；怪物回擊照牠的攻擊扣勇者血（比例＝傷害 ÷ 血量點數）；
// 受傷機率照「這一下掉多少血」：（比例 − 4%）× 0.4，掉超過 18% 的那下一半是重傷。HFX 記下每一下給畫面跳數字。
let C2_ROUNDS = 0;   // 測試用：交手次數
// v18.25（11/30 22:10 開發者選 A）：技能改成「有魔力就放」：每次交手有魔力就照機率放（原本固定幾次交手輪一次），一般技能約 18%、四轉大招（20 點）10%；魔力回復每次交手 2.5%→1.2%
const SK_P = { 2:.5, 3:.5, 4:.5, 5:.5, u:.5 }   /* v18.44 開發者「有魔力就盡量用技能」：每個技能每次出手 50%（魔力夠才放） */, skP = (N, t) => (SKCOST[t] || 0) >= 20 ? SK_P.u : SK_P[N]; let MP_REG = .012;   // 模擬對照：整體強度約 +6%（原本輪替約每 8 次交手一次＝12.5%）
const EXP_X = 2.6;   // v18.20（11/30 20:36 開發者選 A）：打怪、精英怪、委託的經驗 ×2.6（約回到設計：草原一個月 65～75；模擬約 5～15 個月進森林）
// v18.17（11/30 16:38 開發者選 B）：弓手、法師是遠程：開打時跟怪保持距離，怪物走過來的時候先免費打一下（每隻新怪一次）
const RANGED = h => !!h && (h.cls === 'archer' || h.cls === 'mage'), RANGE_FAR = 36;
function pickTarget(h){
  h.target = mons.filter(m => m.z === h.zone && !(m.born && performance.now() - m.born < 1500)).sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y))[0] || null;
  if (h.target) { h.tx = h.target.x; h.ty = h.target.y; const M = monOf(h.zone, h.target); h.target.mhp = M.hp; h.target.mmax = M.hp; h.target.fresh = 1; if (h.target.mMet && typeof h.target.mAcc === 'number') h.mAcc = h.target.mAcc; else h.target.mMet = 0;   /* v22.39：怪物出手的計時從這隻重算；v22.46（檢查員）：已經圍在旁邊打的那隻接著用牠自己的計時，不會剛打完又馬上打 */
    if (RANGED(h) && !offline && Math.abs(h.target.x - h.x) < monHalf(zoneMon(h.zone)) + 13 + 10) h.target.fresh = 0; }   // v20.43（開發者「弓手、法師：怪已經走到面前，攻擊後怪又後退」）：已經貼在面前的那隻直接打，不再退開拉距離、也不算先手
  h.fighting = true;
}
// 打倒一隻怪給多少錢（還沒算職業、寶物加成和分成；rm＝危險的地方多給幾倍）：野外打怪和委託裡的小怪都用這個　§F4-錢
function killGold(h, z, M, rm){ const mst = ((S.dex || {})[z + '_' + M.i] || 0) >= 100 ? 1.1 : 1;   // 圖鑑熟練（同種打滿 100 隻）
  let g = M.gold * rand(.85, 1.15) * rm * mst * WK_Y;   // v21.28：一個月打四輪，每隻的錢照 WK_Y 算
  if (h.cls === 'thief' && chance(.3)) g *= 1.5;   // 偷竊
  if (h.br === 'rogue' && h.job >= 2 && chance(.3)) g *= 1.5;   // 神偷
  return g; }
// 委託裡打倒的小怪：報酬照舊，另外多掉一份跟野外一樣多的錢（方絢 12/22）；危險加倍不算進來，報酬已經照難度給；魔王、升格考核的精英怪不給。回傳畫面要掉多少
function misGold(h, o, m){ if (!m || m.boss || m.el || !(o.z >= 0)) return 0; const i = o.defW ? 0 : clamp(m.i || 0, 0, 3) /* §D6-1：怪物潮的錢照舊算草原最弱的 */, g = killGold(h, o.z, monOf(o.z, { s:i }), 1) * lvSg(o) / sgX(), v = earnG(g); earn(g, 'hunt'); return v; }
// 委託裡打倒的怪掉寶箱、鑰匙、素材，機率不打折（方絢 12/23「任務只是被指派去打他們，不等於剝削了他們會掉的物品機率」）　§F4-箱
// 寶箱跟野外一樣從怪身上彈出來落在地上，他走過去撿（follow.js msnChest）；魔王、升格考核、守村子、正在帶人的時候直接收進背包。離線、補算沒有畫面：機率一樣（loot.js lvDrops）
const lvSg = o => surgeIs() || (o && o.lv && o.lv.sg) ? SURGE_X : 1;   // 大潮時排好的那批怪，大潮過了才打完也照大潮給
function misDrop(h, o, m, mob, sc){ if (!m || !(o.z >= 0)) return; const big = m.boss || m.el;
  if (chance(DROP_CHEST * chestMul(h) * CELL_CHEST[o.cell || 0] * (big ? 1 : lvSg(o)) * (typeof gemDrop === 'function' ? 1 + gemDrop() : 1) /* §K4-券：掉寶券 */)) { const t = rollChestT(o.z);
    if (!offline && mob && S.mt && !big && !o.defW && !o.defB && !h.dlv && sc && !(sc.t === 'escort' || (sc.t === 'rescue' && o.lv && o.lv.ph)) && sc.t !== 'boss' && layY(h.y) === (o.cell || 0)) { const c = { z:o.z, cell:o.cell || 0, t, x:mob.x, y:monGY(o.z), drop:1, mis:o.id || 1 }; (S.mt.chests = S.mt.chests || []).push(c); CHEST_POP.set(c, Math.max(performance.now(), (mob.kt || 0) + (mob.kd || 0))); }
    else giveChest(h, t, o.z, `在${ZONES[o.z].n}`); }
  if (chance(DROP_KEY)) gainKey(1, `在${ZONES[o.z].n}打怪`); }
// 委託結束（成功、失敗、叫回來、時間到）：這件掉的、還沒撿的寶箱一起收進背包，不會留在地上變成少拿
function misSweep(h, o){ const mt = S.mt, L = mt && mt.chests ? mt.chests.filter(c => c.mis) : []; if (!L.length) return; mt.chests = mt.chests.filter(c => !c.mis); L.forEach(c => giveChest(h, c.t || 0, c.z, `在${ZONES[c.z].n}`)); }
function misMat2(h, o, m, pos){ if (m && !m.boss && !m.el && chance(lvSg(o) - 1)) matKill(h, misMZ(o), m, pos); }   // 大潮：一半機會多掉一次（合起來 1.5 倍）
function monKilled(h, m, M, r, fx, side){
  const Z = ZONES[h.zone], rm = RISK_MUL[danger(r).i];
  h.kills++; h.huntKills++; if (typeof dexAdd === 'function') dexAdd(h.zone, m); if (typeof cellKill === 'function') cellKill(h.zone, h.cell || 0);
  const mst = ((S.dex || {})[h.zone + '_' + M.i] || 0) >= 100 ? 1.1 : 1;   // 圖鑑熟練（同種打滿 100 隻）
  const g = killGold(h, h.zone, M, rm), e = M.exp * (r > 2 ? .5 : 1) * rm * mst * WK_Y;   // v21.28：一個月打四輪，每隻的錢（killGold）和經驗照 WK_Y 算（一個月的總量跟原本差不多；暫定）
  if (chance(DROP_CHEST * chestMul(h) * (typeof lgChest === 'function' ? lgChest(h) : 1) /* §I2-3i 祈禱：只算野外打怪 */ * CELL_CHEST[h.cell || 0] * WK_Y * sgX() * (typeof gemDrop === 'function' ? 1 + gemDrop() : 1) /* §K4-券：掉寶券 */)) { const t = rollChestT(h.zone); if (!offline && S.mt && m && m.x != null && h.act === 'hunt') { const c = { z:h.zone, cell:h.cell || 0, t, x:m.x, y:monGY(h.zone), drop:1 }; (S.mt.chests = S.mt.chests || []).push(c); if (typeof CHEST_POP !== 'undefined') CHEST_POP.set(c, performance.now() + (fx && fx.hits ? fxEnd(fx) : 0)); /* 打中倒下才彈出來 */ } else giveChest(h, t, h.zone, `在${Z.n}`); }   // v21.05（開發者 12/9「寶箱不像怪物素材一樣掉出來再由勇者撿起來」→ 依建議甲）：寶箱從怪身上彈出來落在地上，他走過去撿到才跳訊息   // v19.4：越深寶箱越多   // v18.6：寶箱、鑰匙（v18.15 盜賊眼尖 ×1.5）
  if (chance(DROP_KEY * WK_Y)) gainKey(1, `在${Z.n}打怪`);   // 鑰匙變少，拿到要講一聲（12/26）
  { const pg = S.pinCell && S.pinCell.mat && S.pinCell.k && S.pinCell.k[0] === 'g' && h.zone === S.pinCell.z;   /* 你叫他去採硬木、礦石的那幾週：每打倒一隻 15% 去採，一定採到那一樣（方絢 12/28「依建議」） */
    if (typeof gatherOne === 'function' && chance(pg ? PIN_GATHER : .18 * WK_Y)) { if (offline) gatherOne(h, pg ? false : undefined); else { h.gWant = 1; h.gOre = pg ? 1 : 0; } } }   // v19.5（E1-1b）：打怪途中順便採（每天約 3～5 個）；v20.67（開發者 12/7「莫名撿到止血草」）：有畫面時先記著，打完這隻走去路邊蹲下採（gatherWalk）
  if (chance(WK_Y * sgX())) matKill(h, h.zone, M, { x:m.x, y:m.y });   // v18.47：掉素材、偶爾掉藥水
  if (nightHunting(h) && chance(.5 * WK_Y * sgX())) matKill(h, h.zone, M, { x:m.x, y:m.y });
  const g0 = earnG(g), amb0 = m && m.amb ? 1 : 0; if (m && m.amb && typeof ambWin === 'function') ambWin(h, m, M);   // v21.23：打倒偷襲的怪   // v21.17：夜行怪材料 1.5 倍（一半機會多掉一次）
  earn(g, 'hunt'); gainExp(e * EXP_X * lgX()); /* §I2-3i 讀書心得 */
  const s = hStats(h), heal = s.reg / 100; if (heal > 0 && h.hp < 1) { fx.heal = Math.round(Math.min(1 - h.hp, heal) * s.hp); h.hp = Math.min(1, h.hp + heal); }
  const gh = { x:m.x, y:m.y, z:m.z, ph:m.ph, amb:amb0, g:g0, mo:side ? m.mo || 0 : 0 }; if (!fx.kill) fx.ghost = gh; else (fx.ghosts = fx.ghosts || []).push(gh); fx.kill = (fx.kill || 0) + 1; respawn(m, !offline); if (!side) h.target = null;
  wishKill(h, h.zone);
}
function step2(){
  const h = H();
  if (h.act !== 'hunt') return;
  if (gateHm(h)) { h.target = null; h.fighting = false; if (typeof dunWinGo === 'function' && (dunWinGo(h) || tbWinGo(h)) && dunStep(h)) return;   /* §F3-洞、§F3-洞-墓：打贏草原（荒地）守門那天，慶祝演完先走去看塌下去的那塊地（那堆沙） */ h.tx = h.x; h.ty = h.y; return; }   // §D4-3 剛打贏守門：站著等勝利畫面演完就回村（wild.js gateHomeTick）
  if (gateSign(h)) { h.fighting = false; h.tx = h.x; h.ty = h.y; return; }   // §F3-守：看板收掉再去打守門（wild.js）
  if (h.gathering && typeof gatherDayStep === 'function') { gatherDayStep(h); return; }   // v19.5：採集日不打怪
  if (EL_DOWN && (elDownOn(performance.now()) || h.act !== 'hunt')) return;   // §C2-5 被精英怪打倒在地，站起來才算
  eliteTidy(); if (h.target && h.target.elite && !h.target.roam) { h.target = null; h.fighting = false; } if (mimOpen()) return;   // §E2 箱子露出真面目以後才開打
  if (h.target && h.target.gate && (offline || h.target.z !== h.zone)) { h.target = null; h.fighting = false; h.gateGo = null; }   // v22.46：離線不打守門（沒打下來，下次血回滿）
  if (typeof lostStep === 'function' && lostStep(h)) return;   // v22.05（開發者 12/15 選「帶到大門再回去打怪」）：看到迷路的旅人先走過去，帶他走到大門
  if (!h.target && !h.leg && !(typeof wildWay === 'function' && wildWay(h)) && typeof routineNow === 'function' && routineNow(h) === 'lunch') { h.fighting = false; h.tx = h.x; h.ty = h.y; lunchSay(h); return; }   /* 檢查員 v23.04：在爬藤、坐車、騎馬的路上不坐下 */   // §動-村-7 v23.04（Duet v23.03 第 2、4 局：寫在吃午餐，畫面卻還在走、拿劍站著）：午餐時間就地坐下吃便當，不再走過去
  if (Math.hypot(h.tx - h.x, h.ty - h.y) > 8 && !h.fighting) return;   // 還在路上
  const Z = ZONES[h.zone], r = ratio(h, Z.D);
  if (!h.target && typeof routineNow === 'function' && routineNow(h) === 'lunch') { h.fighting = false; lunchSay(h); return; }   // v18.22：午餐時間，打完這隻就坐下吃便當
  if (typeof gateThink === 'function') gateThink(h);   // v21.08：在第 4 層自己判斷要不要打守門
  if (typeof dunStep === 'function' && dunStep(h)) return;   // §F3-洞：排程輪到坑洞那天，直接走到洞口
  if (typeof gateStep === 'function' && gateStep(h)) return;   // v21.04：按了「挑戰守門」→ 打完手上這隻走過去開打
  if (!h.target && !offline && typeof chestNear === 'function') { const c = chestNear(h); if (c) { if (Math.abs(h.x - c.x) > 8) { h.tx = c.x; h.ty = monGY(c.z) + 4; h.fighting = false; return; } chestOpen(h, c); return; } }   // v20.41：看到寶箱先跑過去撿
  if (!h.target && h.gWant && !offline && typeof gatherWalk === 'function' && gatherWalk(h)) return;   // v20.67：走到路邊採集點、蹲下採完才找下一隻
  if (!h.target) { pickTarget(h); if (!h.target) return; if (!offline && Math.hypot(h.target.x - h.x, h.target.y - h.y) > 60) return; }
  if (!offline && !h.target.gate && Math.abs(h.y - h.target.y) > 8) return;   // §C2-爬（方絢 12/28「野外上下移動會邊打怪」）：還在藤蔓上、還沒站到牠那一層的地面，先不出手（原本挑好目標就算開打，爬到一半也照揮）
  if (!h.target.gate && !h.target.roam && typeof ambStep === 'function' && ambStep(h)) return;   /* v22.46：打守門時不被偷襲 */   // v21.23：野外偶爾被偷襲   // 下一隻就在旁邊：這次交手直接打（遠的話先走過去）
  if (RANGED(h) && h.target.fresh && !offline && Math.abs(h.x - h.target.x) < monHalf(zoneMon(h.zone)) + 13 + RANGE_FAR - 6) { const t = performance.now(); if (!h.rgT || t < h.rgT /* 重開後時間歸零 */) h.rgT = t; if (t - h.rgT < 2000) return; }   // v18.17 遠程：還在退到射程的路上（最多等 2 秒）
  h.rgT = 0;
  if (h.target.roam) h.fighting = true;   // §C2-5：走到旁邊了，開打
  let m = h.target, M = m.gate ? gateM(m.z) : m.roam ? eliteM(m.z, m.mimic ? m : null) : monOf(h.zone, m); const s = tempoS(hStats(h)); if (!m.gate) s.atk *= brdMul(h);   // v22.46：守門照一般打怪那套打（wild.js gateStep）
  if (m.mhp == null) { m.mhp = M.hp; m.mmax = M.hp; }
  h.flash = 1; h.rnd = (h.rnd || 0) + 1; C2_ROUNDS++;
  const fx = { t:performance.now(), tg:m, kill:0, hurt:0, hp0:h.hp, hits:[], took:[], heal:0, seg:[{ x:m.x, y:m.y, m, mhp0:m.mhp / m.mmax, mmax:m.mmax, from:0 }], skill:null }; if (!offline) HFX = fx;
  // ---- 技能狀態 ----
  if (h.skDay !== dk()) { h.skDay = dk(); h.grdN = 0; h.grdSv = 0; h.sk = { heal:2, guard:1, blk:0, spd:0, eva:0, nc:0 }; if (h.mpv == null) h.mpv = maxMp(h); }   // v18.44：魔力不再每天補滿
  // v18.12（00:18 開發者選 2）：一次交手只揮 1 下、交手次數加倍（STEP 減半）；「每 N 次交手」的技能、持續幾次的效果、每次交手的百分比都換算成原本的頻率，怪物隔一次交手才出手
  const st = h.sk, br = s.br, j = s.job, L15 = j >= 1, L30 = j >= 2, L45 = j >= 3, n = h.rnd, cd = N => n % (2 * N) === 2 * N - 1, cd2 = cd(2), cd3 = cd(3), cd4 = cd(4), cd5 = cd(5), asp = 1 + Math.min(90, s.aspd + (st && st.spd > 0 ? 50 : 0)) / 100;
  // v18.14：攻速＝出手間隔變短（main.js 照 h.aspdC 縮短 STEP）；怪物照時間出手，不跟著勇者變快（v22.39：秒數照這一層，見 monTurns）
  h.aspdC = asp; const mMet0 = m.mMet; m.mMet = 1; const nT = monTurns(h, 'mAcc', monGap(h.zone, h.cell), asp, !mMet0, RANGED(h) && m.fresh && Math.abs(h.x - m.x) > monHalf(zoneMon(h.zone)) + 13 + 12 ? MON_WALK : 0), atkTurn = nT > 0; const aN = h.mAtkN || 0; if (atkTurn) h.mAtkN = aN + 1;
  const sk = t => { if (!fx.skill) fx.skill = t; SKW.mark(fx, t); };   // SKW：skillshow.js 照這個演招式畫面
  // v18.6：主動技能要花魔力（不夠就不放）；被動的（鷹眼、神偷…）不花
  const MX = maxMp(h); h.mpMax = MX; if (h.mpv == null) h.mpv = MX; if (mpDrink(h, MX)) fx.mpPot = 1; if (staDrink(h)) fx.staPot = 1;   // v18.44：魔力照時間回（hpMpTick），不夠就喝藥水
  const FIRED = {}, use = t => { const c = SKCOST[t] || 0; if (h.mpv < c) return false; h.mpv -= c; sk(t); FIRED[t] = 1; return true; }, tryUse = (N, t) => Math.random() < skP(N, t) && use(t);
  if (br === 'knight' && !(st.blk > 0) && tryUse(5, '鐵壁')) { st.blk = 4; }
  if (br === 'knight' && !(st.rv > 0) && tryUse(5, '逆守之刃')) { st.rv = 3; }   // v18.55：逆守之刃：接下來 3 次出手，防禦的一半加到攻擊
  if (br === 'assassin' && !(st.spd > 0) && tryUse(5, '影分身')) { st.spd = 4; }
  if (br === 'rogue' && !(st.eva > 0) && tryUse(5, '煙霧彈')) { st.eva = 4; }
  if (br === 'lancer' && L30 && !(st.nc > 0) && tryUse(5, '龍之咆哮')) { st.nc = 4; }
  if (br === 'ice' && tryUse(4, L45 ? '暴風雪' : '冰凍')) { st.nc = Math.max(st.nc, L45 ? 4 : 2); }
  if (br === 'priest' && L30 && !(st.pure > 0) && tryUse(4, '淨化')) { st.pure = 2; h.poison = null; } const pure = (st.pure || 0) > 0; SKW.on(fx, st, br, L45);
  // ---- 勇者出手 ----
  let sw = h.frozen > 0 ? 0 : 1; h.frozen = Math.max(0, (h.frozen || 0) - 1);   // v18.14：一次出手 1 下（多打的只有連擊、技能）
  const first = m.fresh; m.fresh = 0;
  let qN = 0;   // v18.12：這一下是不是多打的（速度、連擊、技能）→ 緊接著連跳
  if (h.overflow) { if (first) { m.mhp -= h.overflow; fx.hits.push({ d:Math.round(h.overflow), p:[m.x, m.y] }); } h.overflow = 0; }
  if (br === 'lancer' && first) sw += TEMPO;   // 長槍搆得遠：先出手（v18.40：傷害減半，先打兩下）
  const rf = 0;   // v22.39：遠程先手＝他的第一下（怪物還在路上，見 monTurns），不再多打一下、傷害照平常（原本 v18.43：多一下、傷害不減半）
  if (h.cls === 'archer' && tryUse(4, '三連射')) { sw += 2; }
  if (br === 'hunter' && tryUse(4, L45 ? '暴風箭雨' : '箭雨')) { sw += L45 ? 4 : 2; }
  if (br === 'sword' && L30 && tryUse(3, '旋風斬')) { sw += 2; }
  if (M.fx === 'ink' && chance(.1)) sw = Math.max(0, sw - 1);
  let mult = 1;
  if (st.rv > 0 && sw > 0) { mult *= 1 + s.df / 200; st.rv--; }   // v18.55：逆守之刃
  if (br === 'lancer' && L45 && tryUse(5, '犧牲')) { h.hp -= .1 / TEMPO; mult = 2.5; }
  if (br === 'assassin' && L45) mult *= 1.25;
  const hit = (mul, crit0, noMiss) => {   // 打一下；回傳傷害
    if (!noMiss && !pure && chance(Math.max(0, M.ev - s.hit / 100))) { fx.hits.push({ miss:1, p:[m.x, m.y], q:qN }); return 0; }
    let d = s.atk * rand(.8, 1.2) * mul * (br === 'sword' && h.hp < .5 ? 1.3 : 1);
    const crit = crit0 != null ? crit0 : chance((s.cri + (br === 'xbow' && L30 ? 10 : 0)) / 100); if (crit) d *= s.crd;
    if (br === 'fire') d *= 1.15;
    if (br === 'priest' && M.ud) d *= 2;
    d *= 1 - M.df * (br === 'xbow' && L30 ? 0 : br === 'lancer' && j >= 2 ? .5 : 1);
    if (M.fx === 'shell' && chance(.2)) d *= .3;
    m.mhp -= d; fx.hits.push({ d:Math.max(1, Math.round(d)), crit, p:[m.x, m.y], q:qN });
    if (M.fx === 'thorn') { if (h.grdN > 0) h.grdN--; else h.hp -= d * .03 * (s.tk || 1) / s.hp; }   /* v21.49：有刺的反彈也算一次傷害，免傷擋得住 */
    if (br === 'fire') m.poi = 1;
    return d; };
  // v18.2（21:34 開發者：普通攻擊一次一隻，技能才會打到旁邊的怪）：範圍技能打到目標旁邊（40 以內）最多 2 隻
  const nearby = () => mons.filter(o => o !== m && o.z === h.zone && !(o.born && performance.now() - o.born < 1500) && Math.hypot(o.x - m.x, o.y - m.y) < 40).slice(0, 2);
  const splash = (dmg, list) => (list || nearby()).forEach(o => { const MO = monOf(h.zone, o); if (o.mhp == null || o.mmax !== MO.hp) { o.mhp = MO.hp; o.mmax = MO.hp; }
    const d = dmg * rand(.85, 1.15) * (1 - MO.df); o.mhp -= d; fx.hits.push({ d:Math.max(1, Math.round(d)), p:[o.x, o.y], aoe:1, q:1, m:o });
    if (o.mhp <= 0) monKilled(h, o, MO, r, fx, true); });
  if (h.cls === 'mage' && tryUse(4, '火球')) { hit(1.5, false); }
  const quick = h.quick; h.quick = 0;   // 上一隻剛倒、提早開始的交手：小爆炎還沒好
  if (br === 'fire' && L30 && !quick && n % 2 === 1 && use(L45 ? '隕石' : '爆炎')) { hit(L45 ? 1.6 : .8); splash(s.atk * (L45 ? 1.6 : .8) * 1.15 * .5, nearby().slice(0, 1)); }   // 爆炎、隕石：炸到旁邊一隻（一半傷害）
  if (br === 'hunter' && (FIRED['箭雨'] || FIRED['暴風箭雨'])) splash(s.atk * .8 * (L45 ? 4 : 2) * .5);   // 箭雨：旁邊的也被射到
  if (br === 'rogue' && L45 && S.gold >= 20 / TEMPO && tryUse(3, '金錢鏢')) { S.gold -= 20 / TEMPO; finEv(-20 / TEMPO, '丟出去的金錢鏢'); hit(3); }
  if (m.poi && br === 'fire' && m.mhp > 0) m.mhp -= m.mmax * .025 / asp / TEMPO;   // 毒霧
  let k = 0, combo = 0, dead = false;
  // v18.2（21:30 開發者：打到旁邊的怪很不自然）：打倒就停，沒揮完的換成時間——下一次交手提早開始（h.credit），收入照模擬
  const killChain = () => { if (m.mhp > 0 || dead) return; dead = true; fx.seg[0].dead = 1;
    if (br === 'ice' && L30) { const over = Math.min(-m.mhp, m.mmax), nb = nearby()[0]; if (nb) splash(over, [nb]); else h.overflow = over; }   // 連鎖閃電：多的傷害電到旁邊那隻（旁邊沒有就留給下一隻）
    h.credit = sw > 0 ? clamp((sw - k) / sw, 0, .5) : 0; h.quick = h.credit > 0 ? 1 : 0; if (m.gate) gateWin(h, m, fx); else if (m.roam) eliteWin(h, m, fx); else monKilled(h, m, M, r, fx); };
  killChain();   // 火球、爆炎、毒霧就打倒了
  while (!dead && k < sw) {
    k++; qN = k >= 2 && !(rf && k === 2) ? 1 : 0;
    let mul = mult * (rf && k === 1 ? TEMPO : 1), cr = null;
    if (k === 1) {
      if (h.cls === 'warrior' && tryUse(4, '重擊')) { mul *= 2; }
      if (h.cls === 'thief' && tryUse(4, '偷襲')) { cr = true; }   // v18.26：盜賊 Lv1
      if (br === 'xbow' && tryUse(4, L45 ? '致命一箭' : '瞄準')) { cr = true; if (L45) mul *= 4 / s.crd; }
      if (br === 'lancer' && first && use('突刺')) { mul *= 1.5; }
      if (br === 'assassin' && L30 && tryUse(2, '背刺')) { cr = true; }
    }
    if (br === 'sword' && L45 && cd3) cr = true;   // 無雙
    hit(mul, cr);
    const cmb = s.cmb + (br === 'hunter' && L30 ? 20 : 0);
    if (chance(cmb / 100) && (br === 'hunter' ? combo < 4 : combo < 1)) { combo++; sw++; fx.hits[fx.hits.length - 1].cmb = 1; }
    killChain();
  }
  if (gateHm(h) || (dead && m.roam)) return;   // 這一下打倒守門（精英怪也一樣）：跟下面另一條路一樣，這次交手到此為止（不再被旁邊的怪打、不撤退）
  if (br === 'sword' && L30 && FIRED['旋風斬']) splash(s.atk * sw * .25);   // 旋風斬：轉一圈掃到旁邊
  if (fx.kill && huntThings(h)) return;
  // ---- 怪物回擊：正在打的那隻＋附近圍上來的（v18.3：附近的都一起打） ----　§D1-2
  const mob = mobOf(h, dead ? null : m);
  const all = [...(!dead && h.target === m ? [[m, M]] : []), ...mob.map(o => [o, monOf(h.zone, o)])];
  // v22.46（開發者 12/16「野外不是也是圍攻的方式嗎？」）：圍上來的每一隻各自照那一層的秒數出手（原本 v18.5 輪流、一次交手只有一隻打）；正在打的那隻照舊用勇者身上的計時
  const gapS = monGap(h.zone, h.cell), atkers = all.map(([o, MO]) => { if (o === m && !dead) return atkTurn ? [o, MO, nT, aN] : null; const f = !o.mMet; o.mMet = 1; const k = monTurns(o, 'mAcc', gapS, asp, f, 0); if (!k) return null; const a = o.mAtkN || 0; o.mAtkN = a + 1; return [o, MO, k, a]; }).filter(Boolean);
  const skipAll = st.nc > 0 || (s.br === 'ice' && chance(.2)) || (s.br === 'lancer' && chance(.15));
  for (const [o, MO, nk, an] of atkers) {
    if (o.mhp == null || o.mmax !== MO.hp) { o.mhp = MO.hp; o.mmax = MO.hp; }
    if (MO.fx === 'regen') o.mhp = Math.min(o.mmax, o.mhp + o.mmax * .05 / TEMPO);
    if ((o === m && skipAll) || (o !== m && st.nc > 0) || (MO.fx === 'slow' && an % 3 === 2)) continue;   // 冰凍、咆哮（nc）讓旁邊的也停手
    o.atkT = fx.t;   // 畫面：這隻這回合出手
    for (let i = 0; i < MO.sp * nk; i++) {   // v22.39：怪物比勇者快時一次交手出手兩輪
      if (chance((s.eva + (st.eva > 0 ? 40 : 0)) / 100)) { fx.took.push({ eva:1 }); continue; }
      if (h.grdN > 0) { h.grdN--; fx.took.push({ imm:1 }); continue; }   /* v21.49：神聖守護的 3 次免傷 */
      let d = MO.atk / TEMPO * rand(.8, 1.2) * (MO.sp === 2 ? .6 : 1) * HUNT_HURT; const mcr = monCrit(MO); if (mcr) d *= MON_CRD;
      if (MO.fx === 'rage' && o.mhp < o.mmax / 2) d *= 1.3;
      d *= 1 - s.df / 100 * (MO.fx === 'dark' ? .5 : 1); d *= s.tk || 1;   // v22.66 衣服強化
      if (h.carefulNext) d *= .8;
      const blk = chance((s.blk + (st.blk > 0 ? 40 : 0)) / 100);
      if (blk) { d *= s.br === 'knight' ? .2 : .3; if (s.br === 'knight' && o === m) m.mhp -= s.atk * .5 * (1 - MO.df); }   // 騎士盾擊（打正在打的那隻）
      const fr = d / s.hp; h.hp -= fr; fx.took.push({ d:Math.max(1, Math.round(d)), blk, crit:mcr && !blk ? 1 : 0 }); fx.hurt = 1;
      if (!(br === 'priest' && L30) && ((MO.fx === 'spore' && chance(.2)) || (MO.fx === 'venom' && chance(.3)))) h.poison = PZ(MO.fx === 'spore' ? 4 : 6, MO.fx === 'spore' ? .015 : .02);
      if (MO.fx === 'freeze' && chance(.2)) h.frozen = 2;
      if (MO.fx === 'steal' && chance(.1 / TEMPO)) { const g = Math.min(ri(1, 3), Math.max(0, S.gold)); S.gold -= g; finEv(-g, '被怪偷走'); }
    }
    if (H().act !== 'hunt') return;
  }
  if (!dead && m.mhp <= 0 && h.target === m) { if (m.gate) { gateWin(h, m, fx); return; } if (m.roam) { eliteWin(h, m, fx); return; } monKilled(h, m, M, r, fx); if (huntThings(h)) return; }
  // ---- 交手之後 ----
  ['blk', 'spd', 'eva', 'nc', 'pure'].forEach(x => { st[x] = Math.max(0, (st[x] || 0) - 1); });
  if (h.poison && h.poison.length) { const pz = h.poison.shift(); if (h.grdN > 0) h.grdN--; else h.hp -= pz; }   /* v21.49（開發者 12/12）：免傷＝不管什麼傷害擋 3 次，毒扣血也算一次 */
  if (br === 'priest') h.hp = Math.min(1, h.hp + .01 / asp / TEMPO);
  if (br === 'knight' && L30) h.hp = Math.min(1, h.hp + .015 / asp / TEMPO);   // 聖光護體
  if (br === 'priest' && h.hp < .5 && st.heal > 0 && use('治癒')) { st.heal--; fx.heal = Math.round(.25 * s.hp); h.hp = Math.min(1, h.hp + .25); }
  const big = m.roam ? EL_BIG : undefined;
  if (h.hp < potLine(h, big) && potTot(h) > 0) { drinkHp(h); fx.pot = 1; }   // v19.0：照個性的撤退線再多兩成時喝（D4；12/28 POT_UP）
  if (h.hp <= 0 && br === 'knight' && L45 && h.grdMo !== S.day) { h.grdMo = S.day; h.grdN = 3; h.grdSv = 1; h.hp = .01; sk('神聖守護'); }   // v21.49（開發者 12/12）：一個月一次，救回來之後 3 次被打不扣血
  if (h.hp <= 0 && br === 'priest' && L45 && h.revMo !== S.day) { h.revMo = S.day; h.hp = .3; sk('復活'); }   // v21.49（開發者 12/12）：復活一個月一次
  if (h.hp <= 0 && m.roam) { h.hp = .05; eliteLost(h, m, 'down'); const why = `在${Z.n}被${M.nm}${m.mimic ? '咬傷' : '打傷'}`; eliteDown(h, () => injure('heavy', why)); return; }   // §C2-5：打到沒血照原本算重傷，不跳「差點沒命」
  if (h.hp <= 0) { h.hp = 0; if (m.gate) gateLost(h, m, 'down'); const z0 = h.zone, end = () => nearDeath(`在${Z.n}被${M.nm}${m.gate ? '打倒' : '圍攻'}`, z0); if (typeof t1Safe === 'function' && t1Safe() && taGo(taKind('light'), h, m, fx, { inj:'light', nd:1 }, end)) return; /* §D4-4：新手前兩個月打到沒血也只是輕傷（第 1 個月不受傷），一樣先演動作 */ end(); return; }
  if (!m.gate && !m.roam /* §任-1a-2（方絢 12/24）：打守門時不會踩空，打贏或被打倒才分輸贏 */ && chance(.001 / TEMPO)) { const why = pick([`在${Z.n}踩空扭到腳`, `在${Z.n}的亂石堆摔了一跤`]), end = () => injure('light', why); if (!taGo(taKind('light'), h, m, fx, { inj:'light' }, end)) end(); return; }
  const retreat = h.ambHold && h.target && h.target.amb ? .12 : rtLine(h, big) + (h.carefulNext ? .1 : 0) + (!m.gate && !m.roam && potTot(h) <= 0 ? POT0_RT : 0);   /* §D4-1 v23.09（方絢 12/22「可以」：紅藥水喝完、血又少就提早回村，不硬撐到受傷）：身上沒血量藥水時撤退線每種性格都多一成（晚撤的性格照樣比較晚）；打守門照原本 */   // v21.23：硬撐的個性被偷襲時撐到剩一成多（再被打一下可能重傷、倒下）
  if (h.grdSv && !(h.grdN > 0) && h.hp >= .25) h.grdSv = 0;   /* 救回來之後血回上來了，那一次就算過了 */
  if (h.hp >= retreat || h.grdN > 0) h.rashHit = 0;   /* v21.49：神聖守護的免傷還在，先不撤 */
  else if (hasT(h, 'rash') && !h.rashHit && !m.roam /* §C2-5：打精英怪照原本，到線就撤（多打一下，沒藥水時重傷會多很多） */) h.rashHit = 1;   // 急躁：到撤退線再打一下才走
  else { const rash1 = h.rashHit; h.rashHit = 0;
    const gl = m.gate ? gateLost(h, m, 'run') || '' : '', gs = () => { if (gl && !offline) say(gl); };   // v22.46：打守門打到撤退線＝這次沒打下來
    const inj = grdInj(h, injByHp(h.hp)); if (m.roam) { eliteLost(h, m, inj ? 'hurt' : 'run'); if (inj === 'heavy') { eliteDown(h, () => injure('heavy', `在${Z.n}被${M.nm}${m.mimic ? '咬傷' : '打成重傷'}`)); return; } }   // §C2-5
    if (inj) { const end = () => injure(inj, `在${Z.n}被${M.nm}${m.mimic ? '咬傷' : inj === 'heavy' ? '打成重傷' : '打傷'}`); if (!taGo(taKind(inj), h, m, fx, { inj, line:gl, rash:rash1 }, end)) { gs(); end(); } return; }   // v18.37：撤退時看剩多少血
    if (h.stress > 70 && !hasT(h, 'brave') && !hasT(h, 'loyal') && r < 1 && !m.roam && chance(.35) && !offline) { gs();   // v19.0：臨陣逃跑歸個性（勇敢、忠誠不逃）
      ev('warn', '臨陣逃跑', `${h.name}在${Z.n}嚇到丟下戰利品跑回村子`);
      adj('mood', -8); adj('stress', 6); logLife(`在${Z.n}臨陣逃跑`);
      say(pickS(['對不起…我真的打不下去了', '那些怪太可怕了，我不要再去了']));
    } else if (taGo('ret', h, m, fx, { line:gl, rash:rash1 }, goHome)) return;   // §D4-4：性格動作演完才走回村子（打守門時說守門那句）
    else if (gl) gs();
    else if (!offline && chance(.3)) say(pickS(['血不多了，先撤！', '今天到此為止，回去了']));
    goHome(); return;
  }
}

// ---------- 畫面：傷害數字、怪物血條（螢幕座標；11/29 草圖 design/ui/草圖_傷害數字_新版.png、草圖_爆擊數字.png） ----------　§D1 §D0
function dmgText(t, x, y, col, sz, a){ ctx.globalAlpha = a; fxText(t, x, y, col, sz); ctx.globalAlpha = 1; }
// §D4-1a v22.84（開發者 12/20 草圖選乙「不顯示瓶子」）：他被打的數字改白字紅邊（外面再一圈深色），補血的紅字才分得出來
function hurtText(t, x, y, sz, a){ ctx.globalAlpha = a; ctx.font = `${sz}px Cubic11, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const X = Math.round(x), Y = Math.round(y);
  ctx.fillStyle = '#3b2616'; for (let dx = -3; dx <= 3; dx++) for (let dy = -3; dy <= 3; dy++) if (Math.abs(dx) + Math.abs(dy) >= 3) ctx.fillText(t, X + dx, Y + dy);
  ctx.fillStyle = '#e8402f'; for (let dx = -2; dx <= 2; dx++) for (let dy = -2; dy <= 2; dy++) if (dx || dy) ctx.fillText(t, X + dx, Y + dy);
  ctx.fillStyle = '#ffffff'; ctx.fillText(t, X, Y); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.globalAlpha = 1; }
function critText(t, x, y, sz, a){   // 爆擊：黃字紅框（外面再一圈深色），比普通大
  ctx.globalAlpha = a; ctx.font = `${sz}px Cubic11, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const X = Math.round(x), Y = Math.round(y);
  ctx.fillStyle = '#3b2616'; for (let dx = -3; dx <= 3; dx++) for (let dy = -3; dy <= 3; dy++) if (Math.abs(dx) + Math.abs(dy) >= 3) ctx.fillText(t, X + dx, Y + dy);
  ctx.fillStyle = '#e8402f'; for (let dx = -2; dx <= 2; dx++) for (let dy = -2; dy <= 2; dy++) if (dx || dy) ctx.fillText(t, X + dx, Y + dy);
  ctx.fillStyle = '#ffe14d'; ctx.fillText(t, X, Y); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.globalAlpha = 1; }
const HIT_GAP = 170, HIT_LIFE = 900, TOOK_AT = 720, RISE = 30, BEAT = 600;
// v18.12（11/30 00:12 開發者：「一開始就連擊」→ 選 1、一樣 4～5 下）：一次交手的基本兩下拉開（隔 BEAT），看起來一下一下打；
// 速度、連擊、技能多打的（q）才緊接著連跳，玩家看得出是連擊。只改畫面，傷害、收入不變。
function fxTm(fx){ if (!fx.hits) return []; if (fx.tm && fx.tm.length === fx.hits.length) return fx.tm; let t = 120; fx.tm = fx.hits.map((x, i) => { if (i > 0) t += x.q ? HIT_GAP : BEAT; return t; }); fx.dly = Math.max(0, t - 290) / 1000; /* 委託裡下一隻多久上來照這個，不加招式的起手 */ const ld = SKW.lead(fx, fx.tm); if (ld > 0) fx.tm = fx.tm.map(x => x + ld);   /* §D2-畫：放招式時第一下晚一點點，起手才看得到（只改畫面） */ fx.tEnd = t + ld; fx.ld = ld; return fx.tm; }
const fxLd = fx => fx && fx.hits ? (fxTm(fx), fx.ld || 0) : 0;   // 放招式的起手讓打中晚了幾毫秒：照「沒晚」的時間（fxDly）演的，畫面要加上這個（守門倒下、魔王倒下、寶箱跳出來）
const fxEnd = fx => (fxTm(fx), fx.tEnd || 120), fxDly = fx => fx && fx.hits ? (fxTm(fx), fx.dly || 0) : 0, fxTook = fx => fx && fx.hits ? fxEnd(fx) + 430 : TOOK_AT;
const fxHitAge = (fx, now) => { if (!fx || !fx.hits) return now - (fx ? fx.t : now); let a = -1; fxTm(fx).forEach(t => { const d = now - fx.t - t; if (d >= 0 && (a < 0 || d < a)) a = d; }); return a; };   // 離最近一下過了多久（毫秒；還沒打是 -1）   // v18.4（22:06 開發者）：數字從頭上往上飄、慢慢淡出（勇者、怪物都一樣）
const fade = k => k < .35 ? 1 : 1 - (k - .35) / .65;
// §D4 v22.83（開發者 12/19「喝藥水的時候，勇者血量旁邊要出現 + 多少血量的數字浮現再消失的動畫」「魔力一樣，只是血量是紅色的字，魔力是藍色的字」）：喝下去那一刻，血條右邊浮出 +數字，往上飄、淡掉（不跟著每一下的 HFX 換掉）
let POTN = [];
function potNum(k, v){ if (offline || !(v > 0)) return; const now = performance.now(); POTN = POTN.filter(p => now - p.t < 1200); POTN.push({ k, v, t:now + (k === 'hp' ? 250 : 0) }); }
function drawPotNum(now){ if (!POTN.length) return; const h = H(); if (!h || heroHidden(h) || heroMap(h) === 'vil' || !(h.act === 'hunt' || h.act === 'mission') || (typeof pref !== 'undefined' && !pref.fx)) { POTN = []; return; }
  const z = cam.z, hx = 180 + (h.x - cam.x) * z, hy = SH / 2 + (h.y - cam.y) * z, L = 1100;
  POTN = POTN.filter(p => now - p.t < L);
  POTN.forEach(p => { const a0 = now - p.t; if (a0 < 0) return; const k = a0 / L, a = k < .2 ? k / .2 : k > .6 ? 1 - (k - .6) / .4 : 1;
    dmgText('+' + p.v, hx + 18 * z, hy - 2 * z + (p.k === 'mp' ? 18 : 0) - k * 16, p.k === 'mp' ? '#4aa8ff' : '#ff5a4a', 18, Math.max(0, a)); }); }
// 打守門時的數字：打出去的飄在守門外側、他被打的飄在他背後那一側，不疊在「守門」牌子和臉上。回傳守門在他哪一邊（1 右、-1 左），不是守門回 0
const gateDir = fx => { const T = fx.tg; return T && T.gate ? (T.x < H().x ? -1 : 1) : 0; };
let SKBOX = null, SKBOX_T = 0;   // 招式牌現在佔的地方（map.js drawFx：「+N 金」停在牌子下面）
// §D2-畫 打出去的數字會撞到招式牌的：從牌子上面冒（一開始就決定，飄到一半不會跳）。box＝牌子佔的地方，y＝數字冒出來的高度，w＝字寬的一半
function tagUp(fx, i, box, x, y, w){ const U = fx.nup = fx.nup || {}; if (U[i] == null) U[i] = box && x + w > box[0] && x - w < box[2] && y + 6 > box[1] && y - RISE - 20 < box[3] ? Math.max(0, y - box[1] + 18) : 0; return U[i]; }
function drawHuntFx(now){
  const h = H(), fx = HFX; if (!fx || !(h.act === 'hunt' || (h.act === 'mission' && fx.mis)) || !fx.hits || heroHidden(h) || heroMap(h) === 'vil') return;
  if (typeof pref !== 'undefined' && !pref.fx) return;
  const age = now - fx.t, tm = fxTm(fx), tEnd = fx.tEnd || 120; if (age < 0 || age > Math.max(2600, tEnd + 2000)) return;
  const z = cam.z, S2 = (x, y) => [180 + (x - cam.x) * z, SH / 2 + (y - cam.y) * z];
  const fast = (S.speed || 1) >= 3 && !defLive() && !gateLive() /* §D6-3；打守門、精英怪也照 1 倍跑 */, segs = fx.seg || [], hx_hy = S2(h.x, h.y), hx = hx_hy[0], hy = hx_hy[1];
  const endT = tEnd + HIT_GAP, shownN = fx.hits.filter((x, i) => age >= tm[i]).length;
  // 怪物血條：目前打到哪一隻就畫哪一隻，跟著數字一格一格掉（打倒後留一下再消失）
  segs.forEach((g, si) => { const nxt = segs[si + 1], lastI = (nxt ? nxt.from : fx.hits.length) - 1, endG = (tm[lastI] ?? 120) + HIT_GAP;
    if (shownN < g.from && si > 0) return; if (nxt && shownN > nxt.from) return; if (g.dead && age > endG + 250) return; if (g.m && BOSSART.has(g.m.type)) return;   /* §C3 魔王頭上已經有一條長血條，肚子上不再畫小的 */
    let shown = 0; fx.hits.forEach((x, i) => { if (i >= g.from && i <= lastI && age >= tm[i] && x.d) shown += x.d; });
    if (g.m && !g.dead) { g.x = g.m.x; g.y = g.m.y; }   // v18.21：血條跟著怪物走（遠程攻擊後怪衝過來，原本血條留在原地）；打倒後停在倒下的地方
    const [mx, my] = S2(g.x, g.y), frac = clamp(g.mhp0 - shown / g.mmax, 0, 1), lost = clamp(g.mhp0 - frac, 0, 1), w = 16 * z * (g.m && g.m.roam ? 1.6 /* §C2-5 精英怪的血條長一倍 */ : .8), bx = mx - w / 2, fly = g.fly ?? (g.fly = (() => { try { if (g.m && g.m.mimic) return false; if (g.m && g.m.roam) return MFLY.has(zoneMon(g.m.z) + 'e'); if (g.m && g.m.gate) return MFLY.has(lvType(g.m.z, topI(g.m.z)));   /* 守門：照畫出來的那一種 */ if (g.m && /^z\d[a-d]$/.test(g.m.type || '')) return MFLY.has(g.m.type);   /* 委託的怪：照牠自己的樣子 */ const mz = g.m && g.m.z != null ? g.m.z : H().zone; return !!g.m && MFLY.has(lvType(mz, monOf(mz, g.m).i)); } catch (e) { return false; } })()) /* v20.47：第一次畫就記住（打倒後怪會重生成別種，血條原本會掉回地面） */, big = g.m && g.m.amb ? 2 : g.m && (g.m.gate || g.m.hd) ? GATE_K : 1, by = my - (14 * (big > 1 ? big * 1.05 : 1) + (g.m && g.m.mimic ? 13 /* 蓋子張開 */ : g.m && g.m.roam ? 3 : 0) /* 王冠 */ + (fly ? FLY_UP * big : 0)) * z;   /* 會飛的：照牠真的飛多高往上移（原本多移一倍，守門的血條跑到上面那一層） */   /* v22.46：守門畫大 2 倍，血條在頭上 */   /* v21.23：偷襲的怪畫大兩倍，血條跟著在頭上 */   // v20.41（開發者「會飛（漂浮）的怪，血量要在怪頭上」）
    if (g.m && g.m.gate) GBAR = { y:by - 15 * z /* 牌子的上緣 */, x:g.x, z:g.m.z, at:performance.now() };
    ctx.fillStyle = '#3b2616'; ctx.fillRect(bx - 1.5, by - 1.5, w + 3, 7); ctx.fillStyle = '#5a2a22'; ctx.fillRect(bx, by, w, 4);
    ctx.fillStyle = '#fff'; ctx.fillRect(bx, by, w * clamp(frac + lost * Math.max(0, 1 - (age - endG) / 500), 0, 1), 4);
    ctx.fillStyle = '#ff6b5a'; ctx.fillRect(bx, by, w * frac, 4); });
  // 上一次交手的數字先畫（在招式牌後面），再畫牌子，這一次的數字最後畫、撞到牌子的往上讓
  let box = null; const nums = FX => {
  // 打出去的數字（3 倍速不顯示）；§D1-5：上一次交手的也飄完（ffOld）
  if (!fast) FX.forEach(fx => fx.hits.forEach((x, i) => { const a0 = now - fx.t - fxTm(fx)[i]; if (a0 < 0 || a0 > HIT_LIFE) return;
    const [mx, my] = S2((x.p || [fx.tg.x])[0], (x.p || [0, fx.tg.y])[1]);
    const k = a0 / HIT_LIFE, a = fade(k), gd = gateDir(fx), X = gd ? clamp(mx + gd * (16 * z + 28) + (i % 2 ? 8 : -6), 38, 322) : mx + (i % 2 ? 8 : -6), Y = my - 18 * z - ffOut2(k) * RISE - tagUp(fx, i, box, X, my - 18 * z, String(x.d || '沒中').length * 9), pz = ffPop(a0);
    if (x.miss) dmgText('沒中', X, Y, '#d8d0c0', 14, a); else if (x.thk) dmgText(String(x.d), mx + [24, -34, 44, -10, 6][i % 5] * (1 + k * .5), my - 10 * z + (k * k * 34 - k * 18), '#c3c8d2', x.crit ? 20 : 17, a);   /* §C3-難 厚皮擋住的：灰字、比較小，彈一下往下掉，不跟往上飄的白字疊在一起 */ else if (x.cp) dmgText(String(x.d), X + 10, Y + 6, '#ffe08a', x.crit ? 24 : 20, a); else if (x.crit) critText(String(x.d), X, Y - 2, Math.round(32 * pz), a); else dmgText(String(x.d), X, Y, '#ffffff', Math.round(24 * pz), a); }));   // v18.57：夥伴的傷害淡黃字、偏右下
  // §C3-難 厚皮：這一場第一次擋住時，魔王頭上寫一句
  FX.forEach(fx => { const i = fx.thkT ? fx.hits.findIndex(x => x.thk) : -1; if (i < 0) return; const a0 = now - fx.t - fxTm(fx)[i]; if (a0 < 0 || a0 > 1600) return;
    const [mx, my] = S2(fx.tg.x, fx.tg.y); dmgText('皮好厚！', mx, my - 71 * z - ffOut2(a0 / 1600) * 8, '#e6e9f0', 20, a0 > 1200 ? (1600 - a0) / 400 : 1); });
  // 被打的數字、閃避、格擋
  FX.forEach(fx => fx.took.forEach((x, j) => { const age = now - fx.t, a0 = age - fxTook(fx) - j * HIT_GAP; if (a0 < 0 || a0 > HIT_LIFE) return;
    const k = a0 / HIT_LIFE, a = fade(k), gd = gateDir(fx), X = gd ? clamp(hx - gd * 24, 38, 322) : hx + [0, 26, -26, 13, -13][j % 5], Y = hy - 21 * z  - (gd ? (j % 3) * 18 : (j % 2) * 8) - ffOut2(k) * RISE - ((fx.nup = fx.nup || {})['t' + j] ??= fx.skill && age < 1100 ? 7 * z + 38 : 0) /* 從招式牌上面冒：一開始就決定，牌子收掉也不往下掉 */, pz = ffPop(a0);   // v18.4：被打的扣血顯示在勇者頭上
    if (x.imm) dmgText('免傷！', X, Y, '#ffe08a', 20, a);
    else if (x.eva) dmgText('閃！', X, Y, '#f4f0e6', 20, a);
    else if (x.blk) { dmgText('擋！', X - 6, Y, '#a8d8ff', 20, a); dmgText('-' + x.d, X + 22, Y + 2, '#a8d8ff', 14, a); }
    else if (x.crit) critText('-' + x.d, X, Y - 2, Math.round(30 * pz), a);   // v18.37：怪物爆擊（和勇者爆擊同樣黃字紅框）
    else hurtText('-' + x.d, X, Y, Math.round(24 * pz), a); }));   // v22.84：白字紅邊
  };
  nums(ffOld(now));
  // §D2-畫 招式名：頭上左邊小圖示、右邊名字（約 1 秒，跟副本同一塊牌子，skillfx.js）
  if (fx.skill && age < 1100) { box = SKF.tag(ctx, SKW.names(fx), age / 1100, hx, hy - 28 * z, 1.3, 360); SKBOX = box; SKBOX_T = now; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.globalAlpha = 1; }
  nums([fx]);
  // 回復（打倒後）
  if (fx.heal && !fast) { const a0 = age - endT - 80; if (a0 >= 0 && a0 < HIT_LIFE) { const k = a0 / HIT_LIFE, a = fade(k);
    dmgText('+' + fx.heal, hx, hy - 21 * z - k * RISE - tagUp(fx, 'h', box, hx, hy - 21 * z, 24), '#ff5a4a', 24, a);   /* v22.84：補血一律紅字 */
    ctx.globalAlpha = a; ctx.fillStyle = '#ff5a4a'; for (const [dx, dy] of [[-8, -6], [7, -10], [-4, -14], [9, -3]]) { const x = hx + dx * z * .7, y = hy + dy * z * .7 - k * 6; ctx.fillRect(x - 1, y - 3, 2, 6); ctx.fillRect(x - 3, y - 1, 6, 2); } ctx.globalAlpha = 1; } }
}
// 勇者的名字：放腳下（打怪時緊貼血條下面），字比村民的名牌小一點（11/29 18:41 定案）
function heroTag(c, t, x, top){ const sz = fz(6.5); c.font = sz + 'px Cubic11, sans-serif'; const w = c.measureText(t).width, hh = sz + 2;
  c.fillStyle = 'rgba(16,20,30,.55)'; c.fillRect(x - w / 2 - 1.5, top, w + 3, hh); c.fillStyle = NAME_C.hero; c.textBaseline = 'middle'; c.fillText(t, x - w / 2, top + hh / 2 + .3); c.textBaseline = 'alphabetic'; }

// ---------- 裝備：頭盔、手套、鞋子、飾品、副手（花錢頁）；稀有度掉落 ----------　§E3
const GSLOTS = ['head', 'hand', 'foot', 'acc', 'sub'];
const gDef = (h, slot) => slot === 'sub' ? (subOf(h) ? SUB2[subOf(h)] : null) : GEAR2[slot];
const gPrice = slot => slot === 'sub' ? SUB_PRICE : GEAR2[slot].price;
const gName = (h, slot, it) => { const G = gDef(h, slot); return G ? (it.r ? RARE[it.r].n : '') + G.ln[it.m || 0] : ''; };
const statTxt = (k, v) => `${STAT_N[k] || k} ${v >= 0 ? '+' : ''}${Math.round(v)}${k === 'atk' || k === 'hp' || k === 'mp' ? '' : '%'}`;
// 換裝備會變多少：回傳 [[能力, 差], ...]（只列有變的）
function statDiff(h, fn){ gearOf(h); const a = hStats(h), b0 = JSON.stringify([h.wpn, h.wf, h.af, h.gear]); fn(); const b = hStats(h); const o = JSON.parse(b0); h.wpn = o[0]; h.wf = o[1]; h.af = o[2]; h.gear = o[3];
  return ['atk', 'hp', 'df', 'aspd', 'hit', 'cri', 'eva', 'cmb', 'reg', 'blk'].map(k => [k, b[k] - a[k]]).filter(([, d]) => Math.abs(d) >= .5); }
const diffTxt = ds => ds.map(([k, d]) => `<b class="${d > 0 ? 'cg' : 'cr'}">${statTxt(k, d)}</b>`).join('　') || '<span class="mu">沒有變化</span>';
function gearRows(h){
  const eq = eqOf(h);   // 注意：statDiff 會換掉 h.eq，下面每格都重新拿
  return `<div class="pb ofc"><b class="f16">其他裝備</b>${GSLOTS.map(slot => { const G = gDef(h, slot); if (!G) return '';
    const it = eqOf(h)[slot], nx = (it.m || 0) + 1, price = gPrice(slot);
    const cur = `<b class="f16"${it.r ? ` style="color:${RARE[it.r].c};text-shadow:0 1px 0 #3b2616"` : ''}>${esc(gName(h, slot, it))}</b>`;
    if (nx > 3) return `<div class="ofr zr">${IC('防具', 1)}<span class="f14 mu">${G.n}</span>${cur}<span class="rsp"></span><span class="f14 cg">到頂了</span></div>`;
    const q = quote(price[nx], 'agent'), ds = statDiff(h, () => { eqOf(h)[slot] = { m:nx, r:0, x:[] }; });
    return `<div class="ofr zr" style="flex-wrap:wrap">${IC('防具', 1)}<span class="f14 mu">${G.n}</span>${cur}<span class="eqar">→</span><b class="f16">${esc(G.ln[nx])}</b><span class="rsp"></span>${priceBtn(`data-b="g_${slot}"`, q.p, S.gold < q.p)}<div class="f14" style="width:100%;padding-left:22px">${diffTxt(ds)}${it.r ? '<span class="mu">（換掉會失去稀有的附帶能力）</span>' : ''}</div></div>`; }).join('')}</div>`;
}
function buyGear(slot){ const h = H(), eq = eqOf(h), G = gDef(h, slot); if (!G) return; const it = eq[slot], nx = (it.m || 0) + 1; if (nx > 3) return;
  const p = quote(gPrice(slot)[nx], 'agent').p; if (S.gold < p) return; S.gold -= p; S.smithDisc = 0; eq[slot] = { m:nx, r:0, x:[] }; affAdd('chen', 3); adj('trust', 3); say(`${G.ln[nx]}！謝謝老闆`); }
// 稀有度掉落：寶箱、精英怪、魔王、拍賣會。給一格裝備換成同材質的稀有版（附帶隨機能力）
const RARE_ROLL = [null, [2, 4], [4, 7], [5, 8]];
function dropRare(h, minR, src){
  const eq = eqOf(h), slots = ['body', ...GSLOTS].filter(s => s === 'body' || gDef(h, s)), slot = pick(slots), it = eq[slot];
  const r = Math.min(3, minR + (chance(.25) ? 1 : 0)); if ((it.r || 0) >= r) { const g = 200 * r * (1 + (it.m || 0)); S.gold += g; finEv(g, '賣掉撿到的裝備'); ev('good', '戰利品', `${src}撿到一件稀有裝備，比身上的差，賣了 ${fmt(g)} 金`); return; }
  const ks = ['df', 'aspd', 'hit', 'cri', 'eva', 'reg', 'hpp'], n = r === 3 ? 2 : 1, x = [];
  for (let i = 0; i < n; i++) { const k = pick(ks.filter(k => !x.some(e => e[0] === k))), [a, b] = RARE_ROLL[r]; x.push([k, ri(a, b)]); }
  eq[slot] = { m:it.m || 0, r, x };
  const nm = slot === 'body' ? RARE[r].n + GEAR2.body.ln[it.m || 0] : gName(h, slot, eq[slot]);
  ev('good', '戰利品', `${src}拿到「${nm}」（${x.map(([k, v]) => statTxt(k, v)).join('、')}）`); logLife(`拿到${RARE[r].n}裝備「${nm}」`);
}
// 勇者檔案：九種能力＋技能
function statPanel(h){
  const s = hStats(h), row = (k, v, d) => `<span class="pb ns num s"${TIPA('戰力', STAT_N[k], d)} style="justify-content:space-between"><b class="f14">${STAT_N[k]}</b><b class="f16">${v}</b></span>`;
  const D = { atk:'每一下打出的傷害', hp:'被打到這麼多就瀕死', df:'每一下都少扣這麼多', aspd:'出手比較快（兩次出手的間隔變短）', hit:'怪物比較閃不掉（少掉這麼多閃避）', cri:'打出加倍傷害的機率', eva:'完全不被打到的機率', cmb:'打中後再補一下的機率', reg:'打倒一隻怪回的血', blk:'把一下擋掉大半的機率' };
  const sks = skillsOf(h), nxt = !h.job ? `（Lv${JOB_LV[1]} 轉職後解鎖分支技能）` : h.job < 3 ? `（Lv${JOB_LV[h.job + 1]} 解鎖下一個）` : '';
  return `<div class="pb ofc"><b class="f16">能力</b><div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px;margin-top:4px">${row('atk', Math.round(s.atk), D.atk)}${row('hp', Math.round(s.hp), D.hp)}${row('mp', `${Math.round(h.mpv ?? maxMp(h))}/${maxMp(h)}`, '放主動技能要花，每次交手回一點，睡覺補滿')}${['df', 'aspd', 'hit', 'cri', 'eva', 'cmb', 'reg', 'blk'].map(k => row(k, Math.round(s[k]) + (k === 'hit' ? '' : '%'), D[k])).join('')}</div>
    ${brOf(h) ? `<div class="f14 mu" style="margin-top:4px">${esc(BRANCH[h.br].d)}</div>` : ''}</div>
    <div class="pb ofc"><b class="f16">技能</b>${sks.map(([n, d]) => `<div class="ofr zr"><b class="f16" style="min-width:5em">${n}</b><span class="f14">${d}</span></div>`).join('')}<div class="f14 mu">${nxt}</div></div>`;
}

// ---------- 任務、精英怪、魔王：真的打一遍（不畫畫面，算結果；畫面照結果演） ----------　§F4 §C2 §C3
// foes：怪物陣列 { hp, atk, df, ev, sp, ud, fx, boss }；回傳 { cleared, hp, light, heavy, nd, rt, pots }
function fightSim(h, s, foes, rounds, hp0, pots, rtl, o = {}){
  const br = s.br, j = s.job, L15 = j >= 1, L30 = j >= 2, L45 = j >= 3, st = { blk:0, spd:0, eva:0, nc:0, pure:0, heal:2, guard:h.grdMo !== S.day && !(FS_DRY && FS_DRY.g) ? 1 : 0, rev:h.revMo !== S.day && !(FS_DRY && FS_DRY.r) ? 1 : 0, imm:0 };   // v21.49：神聖守護、復活一個月一次（跟畫面上打的共用）；估成功率時（FS_DRY）不會真的用掉
  rounds *= 2 * TEMPO; s = tempoS(s);   // v18.12：一次交手揮 1 下、交手次數加倍（呼叫的地方照舊寫一天 13）；v18.40 再 ×TEMPO、傷害 ÷TEMPO
  let sdRef = null, sdN = 0, sdCar = 0; const sdAcc = {}; let hp = hp0, cur = null, mhp = 0, first = true, frozen = 0, poison = [], poi = false, carry = 0, inj = null, nd = 0, rt = 0, fi = 0, kills = 0, gold = 0;
  const next = () => { cur = foes[fi++] || null; if (cur) { mhp = cur.hp; first = true; poi = false; if (o.siege && cur === sdRef && typeof sdAcc.a === 'number') { fsAcc.a = sdAcc.a; sdCar = 1; } } };   // v22.46：圍攻時，原本在旁邊打的那隻接著用牠自己的計時
  next();
  let T = 0, used = 1, over = 0, aspNow = 1, an = 0; const fsAcc = {};   // sdAcc（上面）：v22.46 委託圍攻時排在後面那隻自己的出手計時   // v22.39：魔王照舊第 2 下才出手
  let mp = o.mp != null ? o.mp : (h.mpv != null ? h.mpv : maxMp(h)); const MPX = maxMp(h), F = {}, mpc = skMinCost(h); let mpots = o.mpots || 0;   // v18.44：魔力藥水   // v18.25：模擬也算魔力（有魔力才放）
  const pay = t => { const c = SKCOST[t] || 0; if (mp < c) return false; mp -= c; F[t] = 1; return true; }, tu = (N, t) => Math.random() < skP(N, t) && pay(t);
  const potV = defOpt(h).pv, bag = pots === potTot(h) ? potBag(h) : null, ub = [0, 0, 0];   // bag＝身上真的那幾瓶，照 drinkHp 那套挑，ub＝喝掉哪幾瓶；隔天接著打、瓶數對不上時用平均一瓶補多少
  const drink = () => { if (hp < rtl + POT_UP && pots) { pots--; const M = Math.max(1, maxHp(h)); let v = potV; if (bag) { const i = potPick(bag, (1 - hp) * M); bag[i]--; ub[i]++; v = PV.h[i]; } hp = Math.min(1, hp + v / M); } };
  for (let n = 0; T < rounds && cur; n++, T += used / aspNow) { used = 1;   // v18.14：攻速快的人同樣時間出手比較多次
    const cd = N => n % (2 * N) === 2 * N - 1, cd3 = cd(3); for (const k in F) delete F[k]; mp = Math.min(MPX, mp + MPX * MP_AWAKE * (STEP / DAY_SEC * 24) / aspNow);   // v18.44：醒著每小時回 3%
    if (mpc && mpots > 0 && mp < mpc) { mpots--; mp = Math.min(MPX, mp + MP_POT_V); }   // v21.96：小瓶魔力 +15
    aspNow = 1 + Math.min(90, s.aspd + (st.spd ? 50 : 0)) / 100; const MA = fsAcc, nT = monTurns(MA, 'a', monGap(cur.z != null ? cur.z : o.z, cur.cell != null ? cur.cell : o.cell != null ? o.cell : cellOf(cur.z != null ? cur.z : o.z), cur.boss), aspNow, first && !cur.boss && !sdCar, RANGED(h) && first ? MON_WALK : 0), atkTurn = nT > 0; sdCar = 0; const aN = an; if (atkTurn) an++;   // 怪物照時間出手（v22.39：秒數照那一層）
    if (br === 'knight' && !(st.blk > 0) && tu(5, '鐵壁')) st.blk = 4; if (br === 'knight' && !(st.rv > 0) && tu(5, '逆守之刃')) st.rv = 3; if (br === 'assassin' && !(st.spd > 0) && tu(5, '影分身')) st.spd = 4; if (br === 'rogue' && !(st.eva > 0) && tu(5, '煙霧彈')) st.eva = 4;
    if (br === 'lancer' && L30 && !(st.nc > 0) && tu(5, '龍之咆哮')) st.nc = 4; if (br === 'ice' && tu(4, L45 ? '暴風雪' : '冰凍')) st.nc = Math.max(st.nc, L45 ? 4 : 2);
    if (br === 'priest' && L30 && !(st.pure > 0) && tu(4, '淨化')) { st.pure = 2; poison = []; } const pure = st.pure > 0;
    let sw = frozen > 0 ? 0 : 1; frozen = Math.max(0, frozen - 1);
    const rf = 0; if (br === 'lancer' && first) sw += TEMPO;   // v22.39：遠程先手＝第一下（怪物還在路上，見 monTurns），不再多打一下
    if (h.cls === 'archer' && tu(4, '三連射')) sw += 2; if (br === 'hunter' && tu(4, L45 ? '暴風箭雨' : '箭雨')) sw += L45 ? 4 : 2; if (br === 'sword' && L30 && tu(3, '旋風斬')) sw += 2;
    if (cur.fx === 'ink' && chance(.1)) sw = Math.max(0, sw - 1);
    const thk = thkNew(cur); let mult = 1; if (st.rv > 0 && sw > 0) { mult *= 1 + s.df / 200; st.rv--; } if (br === 'lancer' && L45 && tu(5, '犧牲')) { hp -= .1 / TEMPO; mult = 2.5; } if (br === 'assassin' && L45) mult *= 1.25;
    const hit = (mul, cr0) => { if (!pure && Math.random() < Math.max(0, cur.ev - s.hit / 100)) return; let d = s.atk * rand(.8, 1.2) * mul * (br === 'sword' && hp < .5 ? 1.3 : 1);
      const cr = cr0 != null ? cr0 : Math.random() < (s.cri + (br === 'xbow' && L30 ? 10 : 0)) / 100; if (cr) d *= s.crd;
      if (br === 'fire') { d *= 1.15; poi = true; } if (br === 'priest' && cur.ud) d *= 2;
      d *= 1 - cur.df * (br === 'xbow' && L30 ? 0 : br === 'lancer' && j >= 2 ? .5 : 1); if (cur.fx === 'shell' && chance(.2)) d *= .3; mhp -= thk(d); if (o.live && cur.fx === 'thorn') { if (st.imm > 0) st.imm--; else hp -= d * .03 * (s.tk || 1) / s.hp; } };   // o.live：仙人掌的刺、快倒下時先喝藥水，都跟畫面上打的一樣（只有怪物潮這樣算）
    const spl = d => { const nx = foes[fi]; if (nx && !(o.live && nx.hd)) nx.hp -= d * (1 - nx.df); };   // 範圍技能：打到下一隻（排在後面的那隻）
    if (h.cls === 'mage' && tu(4, '火球')) hit(1.5, false); if (br === 'fire' && L30 && n % 2 === 1 && pay(L45 ? '隕石' : '爆炎')) { hit(L45 ? 1.6 : .8); spl(s.atk * (L45 ? 1.6 : .8) * 1.15 * .5); }
    if (br === 'hunter' && (F['箭雨'] || F['暴風箭雨'])) spl(s.atk * .8 * (L45 ? 4 : 2) * .5); if (br === 'sword' && L30 && F['旋風斬']) spl(s.atk * sw * .25);
    const psn = poi && br === 'fire' ? cur.hp * .025 / aspNow / TEMPO : 0; if (!cur.thk) mhp -= psn;   // 皮厚的：毒排在最後算（同 mStep）
    let k = 0, combo = 0;
    while (cur && mhp > 0 && k < sw) { k++; let mul = mult * (rf && k === 1 ? TEMPO : 1), cr = null;
      if (k === 1) { if (h.cls === 'warrior' && tu(4, '重擊')) mul *= 2; if (h.cls === 'thief' && tu(4, '偷襲')) cr = true; if (br === 'xbow' && tu(4, L45 ? '致命一箭' : '瞄準')) { cr = true; if (L45) mul *= 4 / s.crd; } if (br === 'lancer' && first) mul *= 1.5; if (br === 'assassin' && L30 && tu(2, '背刺')) cr = true; }
      if (br === 'sword' && L45 && cd3) cr = true;
      hit(mul, cr);
      if (Math.random() < (s.cmb + (br === 'hunter' && L30 ? 20 : 0)) / 100 && (br === 'hunter' ? combo < 4 : combo < 1)) { combo++; sw++; }
      if (mhp <= 0) break; }
    if (psn && cur.thk && mhp > 0) mhp -= thk(psn);
    first = false;
    if (mhp <= 0) { over = br === 'ice' && L30 ? Math.min(-mhp, cur.hp) : 0; kills++; gold += cur.g || 0; hp = Math.min(1, hp + s.reg / 100); used = sw > 0 ? Math.max(.33, k / sw) : 1; next(); if (cur) mhp -= over; continue; }   // v18.2：打倒就停，沒揮完的換成時間
    if (cur.fx === 'regen') mhp = Math.min(cur.hp, mhp + cur.hp * .025 / TEMPO);
    const charge = cur.boss && atkTurn && aN % cur.every === cur.every - 1;
    const skip = !atkTurn || st.nc > 0 || (br === 'ice' && chance(.2)) || (br === 'lancer' && chance(.15)) || (cur.fx === 'slow' && aN % 3 === 2);
    let sideTurn = atkTurn && !cur.boss && !o.noMob && foes[fi] && foes[fi].hp > 0 && aN % 2 === 1, sideK = nT;
    if (o.siege) { sideTurn = false; sideK = 0; const sd = !cur.boss && !o.noMob && foes[fi] && foes[fi].hp > 0 ? foes[fi] : null;   // v22.46（開發者 12/16「委託變圍攻 好」）：排在後面那隻也照自己的秒數出手，不再跟正在打的那隻輪流
      if (sd) { const fr = sd !== sdRef; if (fr) { sdRef = sd; sdN = 0; } sideK = monTurns(sdAcc, 'a', monGap(sd.z != null ? sd.z : o.z, sd.cell != null ? sd.cell : o.cell != null ? o.cell : cellOf(sd.z != null ? sd.z : o.z), false), aspNow, fr, 0); if (sideK && (st.nc > 0 || (sd.fx === 'slow' && sdN % 3 === 2))) sideK = 0; if (sideK) sdN++; } }   // 輪流：怪物出手的回合裡，隔一次換排在後面那隻打（怪物隔一次交手才出手）
    for (let i = 0, nn = skip || sideTurn ? 0 : cur.sp * nT; i < nn; i++) {
      if (Math.random() < (s.eva + (st.eva ? 40 : 0)) / 100) continue;
      if (st.imm > 0) { st.imm--; continue; }
      let d = cur.atk / TEMPO * rand(.8, 1.2) * (cur.sp === 2 ? .6 : 1) * (charge ? 2.5 : 1) * (cur.rage && mhp < cur.hp * .3 ? 1.5 : 1);
      if (monCrit(cur)) d *= MON_CRD; if (cur.fx === 'rage' && mhp < cur.hp / 2) d *= 1.3;
      d *= 1 - s.df / 100 * (cur.fx === 'dark' ? .5 : 1); d *= s.tk || 1;   // v22.66 衣服強化
      if (Math.random() < (s.blk + (st.blk ? 40 : 0)) / 100) { d *= br === 'knight' ? .2 : .3; if (br === 'knight') mhp -= s.atk * .5 * (1 - cur.df); }
      const fr = d / s.hp; hp -= fr;
      if (!(br === 'priest' && L30) && ((cur.fx === 'spore' && chance(.2)) || (cur.fx === 'venom' && chance(.3)))) poison = PZ(cur.fx === 'spore' ? 4 : 6, cur.fx === 'spore' ? .015 : .02);
      if (cur.fx === 'freeze' && chance(.2)) frozen = 2;
    }
    const side = !cur.boss && !o.noMob ? foes[fi] : null;   // v18.3：排在後面那隻也一起上來打
    if ((sideTurn || (o.siege && sideK > 0)) && side && !inj && side.hp > 0) for (let i = 0; i < side.sp * sideK; i++) { if (Math.random() < (s.eva + (st.eva ? 40 : 0)) / 100) continue;
      if (st.imm > 0) { st.imm--; continue; }
      let d = side.atk / TEMPO * rand(.8, 1.2) * (side.sp === 2 ? .6 : 1) * (monCrit(side) ? MON_CRD : 1) * (1 - s.df / 100 * (side.fx === 'dark' ? .5 : 1)) * (s.tk || 1);   /* v22.66 衣服強化 */
      if (Math.random() < (s.blk + (st.blk ? 40 : 0)) / 100) d *= br === 'knight' ? .2 : .3;
      hp -= d / s.hp; }
    ['blk', 'spd', 'eva', 'nc', 'pure'].forEach(x => { st[x] = Math.max(0, st[x] - 1); });
    if (poison.length) { const pz = poison.shift(); if (st.imm > 0) st.imm--; else hp -= pz; }
    if (br === 'priest') hp = Math.min(1, hp + .01 / aspNow / TEMPO); if (br === 'knight' && L30) hp = Math.min(1, hp + .015 / aspNow / TEMPO);
    if (br === 'priest' && hp < .5 && st.heal) { st.heal--; hp = Math.min(1, hp + .25); }
    if (inj) break;
    if (o.live) drink();
    if (hp <= 0) { if (br === 'knight' && L45 && st.guard) { st.guard = 0; st.imm = 3; st.sv = 1; hp = .01; if (FS_DRY) FS_DRY.g = 1; else h.grdMo = S.day; } else if (br === 'priest' && L45 && st.rev) { st.rev = 0; hp = .3; if (FS_DRY) FS_DRY.r = 1; else h.revMo = S.day; } else { nd = 1; break; } }
    if (!o.live) drink();   // v21.96：小瓶血 +50（固定數字）   // v19.0：撤退線再多兩成時喝（POT_UP）
    if (hp < rtl + (o.p0 && rtl > 0 && pots <= 0 ? POT0_RT : 0) && !(st.imm > 0)) { rt = 1;   /* §D4-1b v23.09：委託（含離線）身上沒血量藥水也提早一成撤 */ inj = injByHp(hp); if (st.sv && inj === 'heavy') inj = 'light'; break; }   // v18.37：撤退時看剩多少血決定輕傷、重傷；v21.49：免傷還在先不撤
  }
  return { cleared:!cur && !nd && !rt, hp:Math.max(0, hp), light:inj === 'light', heavy:inj === 'heavy', nd, rt, pots, ub:bag ? ub : null, left:cur ? mhp / cur.hp : 0, kills, gold, mp, mpots };
}
const zMon = (z, i) => { const r = MON2[z][i]; return { z, nm:r[0], hp:r[2] * MON_HPX * BAL_ZM[z] * BAL_HP, atk:r[3] * MON_ATKX * BAL_ZM[z] / BAL_LONG * (DNG_A[z] || 1), df:r[4], ev:r[5], sp:r[6], ud:r[9], fx:r[10] }; };
const zMonS = (z, i) => { const m = zMon(z, i), k = sgM(); m.hp *= k; m.atk *= k; return m; };   // 野外、委託的怪：魔物大潮時強一點（§I4-4-潮）
// §D6-1（方絢 12/23「跟著區域改」）：怪物潮在村口（草原入口）打，怪是開到最遠那一區的（o.mz）；舊存檔排著的沒有 mz，照舊草原的怪。別的委託＝那區自己的怪
const misMZ = o => o && o.defW && ZONES[o.mz] ? o.mz : o.z;
const defPick = z => { if (!z) return 0;   /* 只開草原：照舊都是史萊姆 */ const x = Math.random(), i = MON2[z].findIndex(r => r[1] === (x < .45 ? '弱' : x < .8 ? '普通' : '偏強')); return i >= 0 ? i : 0; };   // 跟半夜闖村同一個比例；不出那區最強的怪
const defMon = z => { const i = defPick(z), m = zMon(z, i); m.i = i; return m; };
// §D6-2（方絢 12/23「不要勝率太高」→「可以」）：守村子的勝率訂目標，怪的強弱照他當下的實力調到差不多那個勝率。
//   怪物潮：不準備 45%、只蓋柵欄 65%、全力準備 85%；半夜闖村 65%。算的時候當他滿魔力、藥水至少 4 瓶（最多算 10 瓶）、傷好一半：他有傷、藥水不到 4 瓶，真的打起來就比較容易輸
const DEF_WIN = [.45, .65, .85], RD_WIN = .65, TUNE_POT = [4, 10];
const DEF_RD = 15.8;   // 村口一天能打多久：八點半打到傍晚，扣掉怪走過來的時間，量出來大約 65 到 69 下（試跑 v23.35）。沒打完晚上回家睡一覺血滿，隔天接著打（simMission）
// §D6-2a（方絢 12/25「可以」）：練得比那一區強，守村多贏一點。戰力到那區守門建議戰力的七成開始加，一點二倍加滿（魔王城照深淵魔王）
//   最多：不準備 60%、只蓋柵欄 80%、全力準備 95%、半夜闖村 80%
const DEF_UP = [.15, .15, .1], RD_UP = .15, defStr = (h, z) => h && z >= 0 ? clamp((power(h) / gateD(z) - .7) / .5, 0, 1) : 0;
const defWin = (P, h, z) => { const i = P && P.fence ? (P.merc ? 2 : 1) : 0; return DEF_WIN[i] + DEF_UP[i] * defStr(h, z); };
// 藥水照他身上真的那幾瓶；不到 4 瓶的補小瓶到 4 瓶（只帶 1 瓶大瓶，不會被當成帶 4 瓶大瓶）
const tuneHero = h => Object.assign({}, h, { hp:(1 + clamp(h.hp || 1, 0, 1)) / 2, mpv:maxMp(h), pots:(h.pots || 0) + Math.max(0, TUNE_POT[0] - potTot(h)) });
// 怪物潮的試打跟村口真的打同一套：只有正在打的那隻還手（草原不圍攻）、藥水（血量、魔力）照他帶的大小瓶算、仙人掌的刺也算、快倒下時先喝藥水
const defOpt = h => { const n = potTot(h); return { noMob:1, live:1, mpots:Math.round(((h.mpPots || 0) * PV.m[0] + (h.mpM || 0) * PV.m[1] + (h.mpL || 0) * PV.m[2]) / PV.m[0]), pv:n ? ((h.pots || 0) * PV.h[0] + (h.potM || 0) * PV.h[1] + (h.potL || 0) * PV.h[2]) / n : PV.h[0] }; };
// 找一個倍數，讓 win(倍數) 贏的機會差不多是 p：贏了就調強一點、輸了就調弱一點，越調越細，取後半段的平均
function winTune(win, p, lo, hi, N = 260){ const a = Math.log(lo), b = Math.log(hi), dry = FS_DRY; let x = clamp(Math.log(1.5), a, b), sum = 0, c = 0;
  try { for (let n = 0; n < N; n++) { FS_DRY = {}; x = clamp(x + (win(Math.exp(x)) ? 1 - p : -p) * Math.max(.04, .6 / (1 + n / 20)), a, b); if (n >= N / 2) { sum += x; c++; } } } finally { FS_DRY = dry; }
  return Math.exp(sum / c); }
// 怪物潮的隊伍：4 隻＋最後一隻那區的強敵（hd＝帶頭的，畫大 2 倍，map.js hdDraw）；k＝調過的倍數（o.mk）
function defTeam(z, k, cell = 0){ const q = []; for (let n = 0; n < 5; n++) { const i = n < 4 ? defPick(z) : Math.max(0, MON2[z].findIndex(r => r[1] === '強敵')), m = zMon(z, i); m.i = i; m.cell = cell; m.hp *= k; m.atk *= k; if (n === 4) { m.hd = 1; m.nm = '帶頭的' + m.nm; } q.push(m); } return q; }
const defTune = (h, z, p) => { const r = tuneHero(h); return winTune(k => simMission(r, { z:0, cell:0, mz:z, D:1, days:1, defW:1, mk:k }).ok, p, .3, 40); };
// 出發去村口那一刻才調（o.wp＝目標勝率）：大潮時強 6%、退休的前代在村裡弱 5%，每次上下浮動 4%
const defReady = (h, o) => { if (o.defW && o.wp && !o.mk) o.mk = defTune(h, misMZ(o), o.wp) * rand(.96, 1.04) * (surgeIs() ? 1.06 : 1) * (elderHelp() < 1 ? .95 : 1); };
const zRand = z => { const x = Math.random(), i = x < .4 ? 0 : x < .7 ? 1 : x < (z === 2 ? .8 : .9) ? 2 : 3; return zMonS(z, i); };
// v18.55：夥伴分兩種：戰鬥夥伴（compFights）一起打（live＝當場打時自己出手，不算進勇者攻擊；離線模擬照舊當成攻擊 × 1＋強度），村民照職業加一項能力（compApply）
// §惡-11 阿正家的麵包（方絢 12/25）：打怪攻擊 +10%，兩年；守門、魔王、考核、守村、比試不算，畫面上的戰力也不變
function brdMul(h){ const b = h && h.dqBr; return b && dk() - b.w < b.t ? 1 + b.v / 100 : 1; }
function brdSt(h){ const s = Object.assign({}, hStats(h)); s.atk *= brdMul(h); return s; }
function missionStats(h, o, live){ const cn = o.comp && npc(o.comp), fc = cn && cn.alive && compFights(cn);
  const s = compApply(Object.assign({}, hStats(h)), cn && cn.alive ? cn : null), cm = (fc ? 1 + (cn.pw || 0) : 1);
  s.atk *= live && fc ? cm / (1 + (cn.pw || 0)) : cm; s.hp *= Math.sqrt(cm); if (lvOk(o) && !o.boss && !o.boss2 && !o.rv && !o.defW && o.ag !== 'exam') s.atk *= brdMul(h); return s; }
// 委託：每天 4 隻該區的怪，最後一天多一隻頭目；難度 k＝委託難度 ÷ 該區建議戰力。魔王：照魔王的數字，最多打 2 天
function simMission(h, o){ defReady(h, o);
  const s = missionStats(h, o);
  if (o.boss || o.boss2) { const B = BOSS_ST[o.boss2 ? 1 : 0], f = o.rv ? o.D / BOSS.D : 1;
    const foes = [{ hp:B.hp * f * bossCp(o), atk:B.atk * Math.sqrt(f), df:B.df, ev:0, sp:1, ud:B.ud, fx:'', boss:1, every:B.every, rage:B.rage, thk:B.thk }];
    let hp = h.hp || 1, pots = potTot(h), r;
    for (let d = 0; d < 2; d++) { r = fightSim(h, s, foes, 13, hp, pots, rtLine(h, { boss:1, mine:1, big:1 })); if (r.cleared) return { ok:1, ...r }; if (r.nd || r.light || r.heavy || r.rt) break; foes[0].hp *= r.left; hp = Math.min(1, r.hp + .5); pots = r.pots; }
    return { ok:0, ...r };
  }
  const z = o.z >= 0 ? misMZ(o) : 2, k = o.defW && !o.mk ? clamp(o.D / ZONES[z].D, .5, 4) : 1, road = o.z >= 0 && wqOk(o) && !wqCount(o) && !(o.lv && !o.lv.w) /* §演-7：趕路、找東西的照路上大約會碰到幾隻 */, days = road ? wqN(o) / 4 : o.nk ? o.nk / 4 : clamp(o.days || 3, 1, 6), q = [];   /* v22.53：夜裡的委託照 o.nk */   // v22.46：跟 lvInit 一樣，怪就是那層原本的
  if (road) wqRoad(o).forEach(([rz, rc, n]) => { for (let i = 0; i < n; i++) q.push(Object.assign(zRand(rz), { cell:rc })); });
  else if (o.defW && o.mk) q.push(...defTeam(z, o.mk, o.cell || 0));
  else for (let d = 0; d < days; d++) { for (let i = 0; i < 4; i++) q.push(Object.assign(o.defW ? defMon(z) : zRand(z), { cell:wqOk(o) ? wqCell(o) : o.cell || 0 })); }   // v22.39：帶著委託那一層（怪物出手秒數）   // v19.0：任務頭目拿掉（C4）
  q.forEach(m => { m.hp *= k; m.atk *= 1 + (k - 1) / 2; });
  let hp = h.hp || 1, pots = potTot(h), r = null, left = q.slice(), kills = 0;
  const info = why => ({ why, kills, total:q.length, foe:left[0] ? (left[0] === q[q.length - 1] && !left[0].hd ? '頭目' : '') + (left[0].nm || '') : '' });   // v18.22：失敗原因
  for (let d = 0; d <= (o.defW ? 4 : days); d++) {   // 打不完可以延長一天；§D6-2 守村不限時，天黑回家睡、隔天接著打
    r = fightSim(h, s, left, o.defW ? DEF_RD : 13, hp, pots, rtLine(h, { mine:1 }), Object.assign({ siege:MOB_ON(o.defW ? o.z : z) ? 1 : 0, p0:1 }, o.defW ? defOpt(h) : null));
    if (r.cleared) return { ok:1, ...r };
    if (r.light || r.heavy || r.nd || r.rt) { kills += r.kills || 0; left = left.slice(r.kills || 0); const nd = r.nd && !o.defW /* §D6-2：在村口倒下有村民抬走，只會重傷 */ && chance(.4); return { ok:0, ...r, light:r.light, heavy:r.heavy || (r.nd && !nd && (o.defW || chance(.6))), nd, ...info('hp') }; }
    kills += r.kills || 0; left = left.slice(r.kills || 0); if (left[0]) left[0] = Object.assign({}, left[0], { hp:left[0].hp * Math.max(.05, r.left || 1) }); hp = o.defW ? 1 : Math.min(1, r.hp + .5); pots = o.defW ? Math.max(r.pots, potTot(h)) : r.pots + (d % 2 ? 1 : 0);   /* §D6-2 試跑 v23.35：村口沒打完，晚上回家睡一覺血滿、藥水補好，隔天接著打 */   // v18.22：原本這裡切錯，前一天打倒的怪沒拿掉
  }
  return { ok:0, ...r, ...info('time') };
}
// 出發卡、委託卡上的成功率（模擬 40 次，同一張委託、同樣戰力就不重算）
const MP_CACHE = new Map(); let FS_DRY = 0;   // v21.49：估成功率時試打，不能把一個月一次的技能用掉
function missionP(h, o){ if (!o || !o.D) return 1; const key = sgM() + '|' + (o.id || o.n) + '|' + Math.round(power(h)) + '|' + (o.comp || '') + '|' + ((o.team || []).join(',')) + '|' + brdMul(h) + '|' + potTot(h) + '|' + Math.round(defOpt(h).pv);
  if (MP_CACHE.has(key)) return MP_CACHE.get(key); let w = 0; try { for (let i = 0; i < 40; i++) { FS_DRY = {}; w += simMission(h, o).ok; } } finally { FS_DRY = 0; } const p = clamp(w / 40, .01, .99);
  if (MP_CACHE.size > 300) MP_CACHE.clear(); MP_CACHE.set(key, p); return p; }
// 任務報酬：×2.2；魔王城再 ×0.85（11/29 17:57、18:09 定案）
const qRew = z => 2.2 * (z === 6 ? .85 : 1) * QPAY * QPAY_Z[z];   // v21.99（開發者 12/15「草原委託最低 150 一件，錢一直偏緊」）：乘 QPAY

// ================= v18.11：任務當場真的打（11/29 23:45 開發者選「2」：任務進行中一下一下打，成敗當場決定；接任務時不顯示成功率，只顯示建議戰力） =================　§F4 §D0
// 接任務時排好怪物隊伍（和模擬同規則：每天 4 隻該區的怪＋最後一天頭目；魔王一隻；升格考核一隻精英怪），
// 工作時段勇者走到怪物面前，每次交手照新規則打一回合（和野外同一套：傷害數字、血條、爆擊、技能、魔力、被打、閃、擋）。
// 全部打倒＝成功（當場收工）；被打傷＝失敗＋受傷；血歸零＝瀕死；血少於撤退線＝撤退（失敗）；最後一天收工還沒打完延長一天，再打不完就失敗。
// 離線沒有畫面：從目前的進度用模擬（fightSim）一次算完。不打的任務（採藥、秋收、村子裡的、檯面下的案子、臥底）照舊。
const lvOk = o => !!o && o.D > 0 && o.z >= 0 && !!ZONES[o.z] && !o.ug && !MSPOT[o.ag];
function lvInit(h, o){
  if (!lvOk(o) || o.lv) return; if (wqOk(o)) { wqInit(h, o); return; }   /* §演-7 方絢 12/23：怪一直都在，委託只決定去哪、做什麼 */ defReady(h, o); const z = misMZ(o), k = o.defW && !o.mk ? clamp(o.D / ZONES[z].D, .5, 4) : 1, q = [];   /* 檢查員 12/16：村口防衛戰（怪物潮）照舊用建議戰力調強 */   // v22.46（開發者 12/16 選甲「委託打的就是那層原本的怪」）：怪的強弱跟野外那層平常一樣，不再照委託難度另外調強調弱
  if (o.boss || o.boss2) { o.pt0 = potTot(h); o.pv0 = defOpt(h).pv; o.pw0 = powerN(h); const B = BOSS_ST[o.boss2 ? 1 : 0], f = o.rv ? o.D / BOSS.D : 1;
    q.push({ hp:B.hp * f, atk:B.atk * Math.sqrt(f), df:B.df, ev:0, sp:1, ud:B.ud, fx:'', boss:1, every:B.every, rage:B.rage, thk:B.thk }); }
  else if (o.ag === 'exam') { const e = zMon(z, 3); e.hp *= 1.5; e.atk *= 1.5; e.i = 3;   /* v21.06（開發者 12/9）：精英怪＝那區最強的怪 1.5 倍（跟守門一樣） */ e.el = 1; e.cell = o.cell || 0; q.push(e); }
  else if (o.defW && o.mk) q.push(...defTeam(z, o.mk, o.cell || 0));   // §D6-2：4 隻＋帶頭的強敵，強弱已經調好（沒有 mk 的是舊存檔排著的，照舊）
  else if (o.defW) { for (let n = 0; n < 4; n++) { const m = defMon(z); m.cell = o.cell || 0; m.hp *= k; m.atk *= 1 + (k - 1) / 2; q.push(m); } }   // §D6-1：4 隻，一次一隻上來
  else { const days = o.nk ? o.nk / 4 : clamp(o.days || 3, 1, 6), oi =   /* v22.53：夜裡的委託隻數另外記（期限照一晚打幾隻拉長，隻數不跟著變多） */   /* v22.46：困難委託 4～6 週＝要打比較多隻 */ MON2[z].findIndex(r => ((o.monN || '') + (o.n || '')).includes(r[0]));   /* v21.99：夜怪委託名字寫夜行版，原本的怪名記在 monN */
    const mix = CELL_MIX[clamp(o.cell || 0, 0, 3)], pickI = () => { if (oi >= 0) return oi; let x = Math.random(), t = 0; for (; t < 3 && x >= mix[t]; t++) x -= mix[t]; const j = MON2[z].findIndex(r => r[1] === ['弱', '普通', '偏強', '強敵'][t]); return j >= 0 ? j : t; };   // v20.49（試跑：草原入口的找懷錶抽到稻草人，拖兩個月）：照委託那一層會出的怪抽
    // v22.46（開發者 12/16「要」）：寫明討伐哪種怪的委託，畫面上是那層原本的怪混著出（照那層的比例），擋在路上的別種也要打（ext＝不算數），只算目標那種；最後一隻一定是目標
    const mixI = () => { let x = Math.random(), t = 0; for (; t < 3 && x >= mix[t]; t++) x -= mix[t]; const j = MON2[z].findIndex(r => r[1] === ['弱', '普通', '偏強', '強敵'][t]); return j >= 0 ? j : t; };
    const pT = oi < 0 ? 1 : ['弱', '普通', '偏強', '強敵'].reduce((a, nm, t) => a + (MON2[z].findIndex(r => r[1] === nm) === oi ? mix[t] : 0), 0);
    for (let n = 0, ex = 0; n < days * 4;) { const ii = oi >= 0 && pT >= .1 && ex < days * 2 ? mixI() : pickI(), m = zMonS(z, ii); m.i = ii; m.cell = o.cell || 0; if (oi >= 0 && ii !== oi) { m.ext = 1; ex++; } else n++; q.push(m); } }
  o.lv = { q, fi:0, mhp:q[0].hp, kills:0, total:q.filter(m => !m.ext).length, n:0, first:1, sg:surgeIs() ? 1 : 0 };   /* sg：排隊伍時正在魔物大潮，這批怪比較強，打完前掉的都照大潮給 */   // v22.46：別種的怪不算進要打的隻數
  { const t = typeof scnType === 'function' ? scnType(o) : '', L = o.lv;   // v21.05（演-3～演-5b）：救援護送的人有血、守農田有收成、調查最後可能有躲著的強怪
    if (t === 'probe' && !o.boss && !o.boss2 && o.ag !== 'exam') { L.truth = chance(.5) ? 'mon' : 'none'; if (L.truth === 'mon') { let ii = MON2[z].findIndex(r => r[1] === '強敵'); if (ii < 0) ii = 3; const e = zMonS(z, ii);   /* v22.46：躲著的就是那層原本的強敵，不另外加強 */ e.i = ii; e.hid = 1; e.cell = o.cell || 0; e.nm = '躲在暗處的' + MON2[z][ii][0]; q.push(e); L.total++; } }
    if (t === 'guard' && (o.ag === 'harvest' || /田|農/.test(o.n || ''))) L.crop = 100;
    if (t === 'rescue' || t === 'escort') L.vhp = 100; }
}
const lvCur = o => o && o.lv && o.lv.q[o.lv.fi];
// §F4-箱：最後一隻倒下後，地上還有這件委託掉的寶箱 → 等他走過去撿完才收工（倒下的動畫跑完起最多約 6 秒；沒撿到的 misSweep 收進背包）
const lvPick = L => { const w = (L && L.pkEnd || 0) - performance.now(); return w > 0 && w < 10000 && typeof msnChest === 'function' && !!msnChest(H()); };
const lvDying = L => { const w = (L && L.dieEnd || 0) - performance.now(); return (w > 0 && w < 10000) || lvPick(L); };   // 最後一隻的死亡動畫還在跑（重新整理後的舊數字不算）
// v22.52（法師試跑：整個月做委託，月結卡寫「打倒的怪 0 隻」）：委託裡每打倒一隻（目標那種）另外記在 misKills，月結卡、年終卡加進去
function misK(n, z){ const h = H(); if (h && n > 0) { h.misKills = (h.misKills || 0) + n; wishKill(h, z, n); } return n; }
// 「想去海岸冒險」這種心願：自己去打、接委託過去打都算（雪山試跑 12/23：原本委託打的不算，海岸打了三個多月還是 0）
function wishKill(h, z, n = 1){ const w = h.wish; if (w && w.k === 'zone' && z === w.z) w.p += n; }
function lvEnd(o, ok, res){ const L = o.lv; if (L.done) return; if (o.defW && res && res.nd) res = Object.assign({}, res, { nd:0, heavy:1 });   /* §D6-2：在村口倒下有村民抬走，只會重傷 */
  // v22.39（開發者 12/16「明明還沒打到最後一下，直接跳出完成任務，怪物的死亡是以怪物死亡動畫跑完才計算」）：最後一隻的死亡動畫還在跑 → 先等，跑完才算完成（mStep 會再叫一次）；等的時候時間到也不算失敗
  if (ok && !L.endWait && !L.done) L.pkEnd = Math.max(performance.now(), L.dieEnd || 0) + 6000;
  if (!offline && lvDying(L)) { if (ok) L.endWait = 1; if (ok || (L.endWait && res && (res.why === 'time' || res.why === 'quit'))) return; }
  if (o.boss || o.boss2) { const K = S.bossLose = S.bossLose || {}, k = bossLoseK(o); if (ok) delete K[k]; else if (!o.defB && !(res && res.why === 'quit')) K[k] = { d:dk(), p:o.pw0 || powerN(H()), n:o.pt0, pv:o.pv0, run:o.potIn ? 1 : 0 }; }   // §C2-輸：在村口打贏復活的魔王也算打贏
  L.endWait = 0; L.done = 1; misSweep(H(), o); if (ok && L.crop != null && !o.cropK) { o.cropK = .5 + .5 * clamp(L.crop, 0, 100) / 100; if (o.reward) o.reward = Math.round(o.reward * o.cropK); if (o.gold) o.gold = Math.round(o.gold * o.cropK); }   /* v21.05（演-4）：收成剩越多報酬越高（剩一半拿七成五） */ { const nk = (L.kills || 0) - (L.ck || 0); L.ck = L.kills || 0; if (o.z >= 0 && typeof cellKill === 'function') for (let i = 0; i < nk; i++) cellKill(o.z, o.cell || 0); } o.win = ok ? 1 : 0; o.res = Object.assign({ light:0, heavy:0, nd:0 }, res || {});   // v20.40（開發者「任務中打死幾隻怪就算幾隻」）：任務打倒的算進那一層開路；v20.57 修：這句註解原本吃掉了後面記勝負的程式
  if (!ok && L.w) wqLost(H(), o);   // §演-7：帶到一半失敗
  if (!ok) { const c = L.q[L.fi]; o.res.kills = L.kills; o.res.total = L.total; o.res.foe = c ? (c.boss ? '魔王' : (c.head ? '頭目' : '') + (c.nm || '')) : ''; } }   // v18.22：記下打到第幾隻、對手是誰（失敗時說得出原因）
// v18.22（11/30 21:25 開發者「沒有原因會不知道失敗的理由」）：失敗、撤退的原因
function failWhy(h, o){ const r = o.res || {}, k = r.kills || 0, n = r.total || 0, pw = Math.round(powerN(h)), D = Math.round(misShow(o) || 0), prog = n ? `打倒 ${k}／${n} 隻` : o.lv && o.lv.w ? wqTxt(o) : '';
  const gap = D && pw < D ? `戰力 ${pwN(powerN(h))}，建議 ${pwN(misShow(o))}` : '';
  if (r.why === 'quit') return r.by === 'hero' ? `${h.name}覺得太難，放棄了` : '老闆叫回來了';   // v18.52
  if (r.why === 'crop') return '農田的收成被怪物啃光了';   // v21.05
  if (r.why === 'vic') return typeof scnType === 'function' && scnType(o) === 'escort' ? '篷車被怪物打壞了' : '被救的人被怪物打傷了';
  if (r.why === 'time') return `時間到了還沒${n ? '打' : '做'}完（${[prog, gap].filter(Boolean).join('，')}）`;
  return `打${r.foe ? r.foe : '到一半'}時血${r.why === 'hp' && !r.light && !r.heavy ? '不多了' : `剩不到${o.boss || o.boss2 ? '兩成' : '兩成五'}`}（${[prog, gap].filter(Boolean).join('，')}）`; }
// 一次交手（simulate 裡每 STEP 呼叫；照 fightSim 的規則，加上畫面要的數字和魔力）
function mStep(){
  const h = H(), o = h.mission; if (offline || h.act !== 'mission' || !o || !o.lv || o.lv.done) return;
  if (o.lv.endWait) { if (!lvDying(o.lv)) lvEnd(o, true); return; }   // v22.39：等最後一隻的死亡動畫跑完才算完成
  if (typeof stPause === 'function' && stPause(h)) return;   // v21.20：故事線現場問你，他停下來等你回
  if (mKind(o) && mPhase(h) !== 'work') return;
  if (typeof otMealPh === 'function' && otMealPh(h)) return;   // v22.42：加班坐下吃晚餐，吃完再打
  const sc = SCN; if (!sc || sc.off || sc.key !== (o.id || 0) + '|' + o.n) return;
  eliteTidy(); if (EL_DOWN && elDownOn(performance.now())) return; const R = elOn('mis') ? o.lv.ro : null; if (R && !eliteNear(h)) return;   // §C2-5 遊蕩精英衝過來了：先打牠，用牠自己那份進度（lv.ro），委託的進度不動
  const L = R || o.lv, cur = L.q[L.fi]; if (!cur) return;
  if (R) {} else if (sc.t === 'rescue' && !L.ph && !L.w) return;   // v21.05（演-3）：還沒找到被困的人，路過的怪先不打
  if (!R && typeof msnChestBusy === 'function' && msnChestBusy(h)) return;   // v22.05（開發者 12/15「寶箱就算在任務時，也會過去撿」）：走去撿寶箱、跟寶箱怪打的時候，任務的怪先不打
  const mob = R ? elOn('mis') : sc.mobs.find(m => m.fi === L.fi && !m.kt && !m.fl); if (!mob) return;
  const p = R ? o : wqAt(o, cur);   // §演-7：這隻站在哪一層（帶人回來會經過上面的層、別區），錢、素材、出手秒數照那裡算
  let farShot = false;   // v22.39：遠程在射程裡就能射；第一下在遠處射（怪物還要衝過來），退不開（卡在邊上）等 2 秒就近射、照近戰算
  { const g = scnGap(sc), dd = Math.abs(h.x - mob.x), rg = !R && typeof scnRanged === 'function' && scnRanged(h, o);
    if (R) {}   /* §C2-5：精英怪站到面前了（eliteNear），距離照牠的大小算，不照委託的怪 */ else if (!rg) { if (Math.abs(dd - g) > 8) return; }
    else if (L.first) { if (dd > g + RANGE_FAR + 8) { L.rgT = 0; return; }   /* 還在走過去：不射、不算等 */
      if (Math.abs(dd - g - RANGE_FAR) > 8) { const t = performance.now(); if (!L.rgT || t - L.rgT > 60000 || t < L.rgT) L.rgT = t;   /* 重新整理後時間歸零，舊的不算 */ if (t - L.rgT < 2000 || dd > g + RANGE_FAR + 8 || (dd < g - 8)) return; } farShot = dd > g + 12; L.rgT = 0; }   // 太遠不射；等 2 秒還退不開 → 怪物走過來、他就近射（scnRgWait）
    else if (dd < g - 8 || dd > g + RANGE_FAR + 8) return; }
  if ( Math.abs(h.y - (mob.y + 4)) > 8) return;   // 還沒走到怪物面前
  lvCp(o); const s = tempoS(missionStats(h, o, true)); if (typeof entrustP === 'function') s.atk *= 1 + entrustP(h);   // v18.55：戰鬥夥伴自己出手（下面），不算進勇者攻擊   // 託付：打得比較用力（v18.40：傷害 ÷TEMPO）
  const br = s.br, j = s.job, L30 = j >= 2, L45 = j >= 3, n = L.n++, cd = N => n % (2 * N) === 2 * N - 1, cd2 = cd(2), cd3 = cd(3), cd4 = cd(4), cd5 = cd(5), now = performance.now();   // v18.12：一次交手 1 下
  if (h.skDay !== dk()) { h.skDay = dk(); h.grdN = 0; h.grdSv = 0; h.sk = { heal:2, guard:1, blk:0, spd:0, eva:0, nc:0 }; if (h.mpv == null) h.mpv = maxMp(h); }   // v18.44：魔力不再每天補滿
  const st = h.sk, MX = maxMp(h), asp = 1 + Math.min(90, s.aspd + (st.spd > 0 ? 50 : 0)) / 100; h.aspdC = asp;   // v18.14：攻速
  const met0 = !!L.first && !cur.boss && mob.met && typeof mob.macc === 'number'; if (met0) L.macc = mob.macc;   /* v22.46：已經圍在旁邊打的那隻變成正在打的，接著用牠自己的計時 */
  const nT = monTurns(L, 'macc', monGap(misMZ(p), p.cell, cur.boss), asp, !!L.first && !cur.boss && !met0, farShot || (R && L.first && RANGED(h)) /* §C2-5：牠衝過來時遠程先射到第一下，跟野外一樣 */ ? MON_WALK : 0), atkTurn = nT > 0; const an = L.an || 0; if (atkTurn) L.an = an + 1;   // v22.39：怪物照那一層的秒數出手
  h.mpMax = MX; if (h.mpv == null) h.mpv = MX; mpDrink(h, MX); staDrink(h);   // v18.44
  const fx = { t:now, tg:mob, mis:1, kill:0, hurt:0, hp0:h.hp, hits:[], took:[], heal:0, seg:[{ x:mob.x, y:mob.y, m:mob, mhp0:clamp(L.mhp / cur.hp, 0, 1), mmax:cur.hp, from:0 }], skill:null }; HFX = fx;
  const sk = t => { if (!fx.skill) fx.skill = t; SKW.mark(fx, t); }, FIRED = {}, use = t => { const c = SKCOST[t] || 0; if (h.mpv < c) return false; h.mpv -= c; sk(t); FIRED[t] = 1; return true; }, tryUse = (N, t) => Math.random() < skP(N, t) && use(t);
  if (br === 'knight' && !(st.blk > 0) && tryUse(5, '鐵壁')) st.blk = 4;
  if (br === 'knight' && !(st.rv > 0) && tryUse(5, '逆守之刃')) st.rv = 3;   // v18.55
  if (br === 'assassin' && !(st.spd > 0) && tryUse(5, '影分身')) st.spd = 4;
  if (br === 'rogue' && !(st.eva > 0) && tryUse(5, '煙霧彈')) st.eva = 4;
  if (br === 'lancer' && L30 && !(st.nc > 0) && tryUse(5, '龍之咆哮')) st.nc = 4;
  if (br === 'ice' && tryUse(4, L45 ? '暴風雪' : '冰凍')) st.nc = Math.max(st.nc, L45 ? 4 : 2);
  if (br === 'priest' && L30 && !(st.pure > 0) && tryUse(4, '淨化')) { st.pure = 2; h.poison = null; } const pure = (st.pure || 0) > 0; SKW.on(fx, st, br, L45);
  let sw = h.frozen > 0 ? 0 : 1; h.frozen = Math.max(0, (h.frozen || 0) - 1);
  const first = L.first; L.first = 0;
  if (br === 'lancer' && first) sw += TEMPO;
  if (h.cls === 'archer' && tryUse(4, '三連射')) sw += 2;
  if (br === 'hunter' && tryUse(4, L45 ? '暴風箭雨' : '箭雨')) sw += L45 ? 4 : 2;
  if (br === 'sword' && L30 && tryUse(3, '旋風斬')) sw += 2;
  if (cur.fx === 'ink' && chance(.1)) sw = Math.max(0, sw - 1);
  let mult = 1; if (st.rv > 0 && sw > 0) { mult *= 1 + s.df / 200; st.rv--; } if (br === 'lancer' && L45 && tryUse(5, '犧牲')) { h.hp -= .1 / TEMPO; mult = 2.5; } if (br === 'assassin' && L45) mult *= 1.25;
  const P = [mob.x, mob.y], thk = thkNew(cur); let qN = 0;
  const hit = (mul, cr0) => { if (!pure && chance(Math.max(0, cur.ev - s.hit / 100))) { fx.hits.push({ miss:1, p:P, q:qN }); return; }
    let d = s.atk * rand(.8, 1.2) * mul * (br === 'sword' && h.hp < .5 ? 1.3 : 1); const cr = cr0 != null ? cr0 : chance((s.cri + (br === 'xbow' && L30 ? 10 : 0)) / 100); if (cr) d *= s.crd;
    if (br === 'fire') { d *= 1.15; L.poi = 1; } if (br === 'priest' && cur.ud) d *= 2;
    d *= 1 - cur.df * (br === 'xbow' && L30 ? 0 : br === 'lancer' && j >= 2 ? .5 : 1); if (cur.fx === 'shell' && chance(.2)) d *= .3;
    const v = thk(d); L.mhp -= v; fx.hits.push({ d:Math.max(1, Math.round(v)), crit:cr, p:P, q:qN, thk:v < d * .6 ? 1 : 0 }); if (cur.fx === 'thorn') { if (h.grdN > 0) h.grdN--; else h.hp -= d * .03 * (s.tk || 1) / s.hp; } };
  const spl = d => { const nx = L.q[L.fi + 1]; if (!nx || nx.hd /* §D6-2：帶頭的還沒上來 */) return; const v = d * (1 - nx.df); nx.pre = (nx.pre || 0) + v; const nm = sc.mobs.find(m => m.fi === L.fi + 1 && !m.kt); if (nm) fx.hits.push({ d:Math.max(1, Math.round(v)), p:[nm.x, nm.y], aoe:1, q:1, m:nm }); };   // 範圍技能：打到排在後面那隻
  if (h.cls === 'mage' && tryUse(4, '火球')) hit(1.5, false);
  if (br === 'fire' && L30 && n % 2 === 1 && use(L45 ? '隕石' : '爆炎')) { hit(L45 ? 1.6 : .8); spl(s.atk * (L45 ? 1.6 : .8) * 1.15 * .5); }
  if (br === 'hunter' && (FIRED['箭雨'] || FIRED['暴風箭雨'])) spl(s.atk * .8 * (L45 ? 4 : 2) * .5);
  if (br === 'rogue' && L45 && S.gold >= 20 / TEMPO && tryUse(3, '金錢鏢')) { S.gold -= 20 / TEMPO; finEv(-20 / TEMPO, '丟出去的金錢鏢'); hit(3); }
  const psn = L.poi && br === 'fire' ? cur.hp * .025 / asp / TEMPO : 0; if (!cur.thk) L.mhp -= psn;   // 毒霧；皮厚的排在最後算（毒不跳數字，先算的話他每一刀都會變灰字，看起來像一直打不動）
  let k = 0, combo = 0;
  while (L.mhp > 0 && k < sw) { k++; qN = k >= 2 ? 1 : 0; let mul = mult, cr = null;
    if (k === 1) { if (h.cls === 'warrior' && tryUse(4, '重擊')) mul *= 2; if (h.cls === 'thief' && tryUse(4, '偷襲')) cr = true; if (br === 'xbow' && tryUse(4, L45 ? '致命一箭' : '瞄準')) { cr = true; if (L45) mul *= 4 / s.crd; }
      if (br === 'lancer' && first && use('突刺')) mul *= 1.5; if (br === 'assassin' && L30 && tryUse(2, '背刺')) cr = true; }
    if (br === 'sword' && L45 && cd3) cr = true;
    hit(mul, cr);
    if (chance((s.cmb + (br === 'hunter' && L30 ? 20 : 0)) / 100) && (br === 'hunter' ? combo < 4 : combo < 1)) { combo++; sw++; fx.hits[fx.hits.length - 1].cmb = 1; } }
  if (br === 'sword' && L30 && FIRED['旋風斬']) spl(s.atk * sw * .25);
  { const cpn = o.comp && npc(o.comp);   // v18.55：戰鬥夥伴每次交手一起打一下（勇者攻擊 × 他的強度，一成爆擊）
    if (cpn && cpn.alive && compFights(cpn) && L.mhp > 0 && !chance(cur.ev)) { const cr = chance(.1); let d = s.atk * (cpn.pw || 0) * rand(.8, 1.2) * (cr ? 2 : 1) * (1 - cur.df);
      const v = thk(d); L.mhp -= v; fx.hits.push({ d:Math.max(1, Math.round(v)), crit:cr, p:P, q:1, cp:1, thk:v < d * .6 ? 1 : 0 }); } }
  if (psn && cur.thk && L.mhp > 0) L.mhp -= thk(psn);
  if (cur.thk && !L.thkT && fx.hits.some(x => x.thk)) { L.thkT = 1; fx.thkT = 1; }   // 這一場第一次被厚皮擋住：魔王頭上寫「皮好厚」
  const scFx = () => { sc.fx = { t:now, tg:mob, kill:fx.kill ? 1 : 0, hurt:fx.hurt, dmg:1, hx:fx }; };
  if (R && L.mhp <= 0) { h.credit = sw > 0 ? clamp((sw - k) / sw, 0, .5) : 0; eliteWin(h, mob, fx, 1); scFx(); return; }   // §C2-5
  if (L.mhp <= 0) {   // 打倒：下一隻上來（連鎖閃電把多的傷害留給下一隻）
    matKill(h, misMZ(p), cur, { x:mob.x, y:mob.y }, o.boss2 ? 1 : 0, o.rv); misMat2(h, p, cur, { x:mob.x, y:mob.y });   // v18.47：素材（頭目 2 個、升格考核的精英怪給精英素材、魔王給魔王素材）
    const over = br === 'ice' && L30 ? Math.min(-L.mhp, cur.hp) : 0; if (!cur.ext) { L.kills++; misK(1, p.z); } else wishKill(h, p.z); if (typeof msnCell === 'function' && msnCell(p) && !cur.ext) L.ck = (L.ck || 0) + 1;   /* §任-4 v23.09：算過的記下來，結束時不再算一次 */ fx.kill = 1; fx.seg[0].dead = 1; mob.kt = now + fxDly(fx) * 1000; mob.kd = fxLd(fx); /* 招式的起手：只有畫面晚一點倒，下一隻照原本的時間上來 */ if (typeof hmKill === 'function' && !cur.boss) hmKill(cur.nm, h, fx); /* §D4-5 */ fx.mg = misGold(h, p, cur);   /* §F4-錢 */ misDrop(h, p, cur, mob, sc); if (cur.hid) L.hk = 1;   /* §F4-箱：怪倒下那一刻才彈出來 */ L.dieEnd = mob.kt + (cur.boss ? 2700 : 1150); sc.kills = L.kills; if (cur.boss) sc.bossKt = now;   // v18.12：最後一下打完才倒（v18.13 修：後半段原本被當成註解）
    const heal = s.reg / 100; if (heal > 0 && h.hp < 1) { fx.heal = Math.round(Math.min(1 - h.hp, heal) * s.hp); h.hp = Math.min(1, h.hp + heal); }
    h.credit = sw > 0 ? clamp((sw - k) / sw, 0, .5) : 0;   // 和野外一樣：沒揮完的換成時間，下一次交手提早開始
    L.fi++; L.poi = 0; if (L.w) { wqExp(h, p, cur); wqNext(o); } const nx = L.q[L.fi], clr = lvClr(L) && !(L.w && scnNeedMore(o)); scFx();
    { const e = S.mt && S.mt.elite; if (nx && !clr && !wqLead(o) && e && !e.on && e.z === o.z && (o.cell || 0) === 3 && sc.t !== 'boss' && Math.abs(e.x - h.x) < 260 && typeof eliteMeet === 'function' && chance(.25)) eliteMeet(h, o.z, 1); }   // v22.46（開發者 12/16「委託中也可以碰到」）：任務在最深處、遊蕩精英就在附近 → 跟打獵一樣 25% 撞上，牠衝過來先打牠（打完再接著做任務）
    if (L.w) { if (clr) { lvEnd(o, true); return; } }   // §演-7：該打的打完、該做的做完才算；剩下的怪留在原地
    else if (!nx || lvClr(L)) { if (typeof scnNeedMore === 'function' && scnNeedMore(o)) { L.clr = 1; return; } lvEnd(o, true); return; }   /* v22.46：剩下的都是路上別種的怪（不算數）＝目標打完了 */   // v21.05：搜尋還沒找到、調查還沒查完、被救的人還沒走到出口 → 先不算完成
    L.mhp = nx.hp - (nx.pre || 0) - over; L.first = 1; return; }
  // ---- 怪物回擊：正在打的那隻＋排在後面那隻輪流（奇數回合換後面那隻）；魔王每幾回合蓄力一次 ×2.5 ----　§F4 §C3
  if (cur.fx === 'regen') L.mhp = Math.min(cur.hp, L.mhp + cur.hp * .025 / TEMPO);
  const charge = cur.boss && atkTurn && an % cur.every === cur.every - 1;
  const skip = !atkTurn || st.nc > 0 || (br === 'ice' && chance(.2)) || (br === 'lancer' && chance(.15)) || (cur.fx === 'slow' && an % 3 === 2);   // 怪物隔一次交手才出手
  // v22.46（開發者 12/16「委託變圍攻 好」）：跟野外一樣，貼在他旁邊（70 以內、同一層）的每一隻各自照那一層的秒數出手（原本正在打的那隻＋後面那隻輪流）；魔王照舊單挑
  const gapS = monGap(p.z, p.cell, false), AT = skip ? [] : [[cur, mob, nT]];
  if (!R && !cur.boss && MOB_ON(p.z)) sc.mobs.forEach(m2 => { if (m2 === mob || m2.kt || m2.fl || m2.fi == null || m2.fi === L.fi || Math.abs(m2.x - h.x) >= 70 || Math.abs(h.y - (m2.y + 4)) > 14) return; const q2 = L.q[m2.fi]; if (!q2 || q2.boss) return;
    const fr = !m2.met; m2.met = 1; const k2 = monTurns(m2, 'macc', gapS, asp, fr, 0); if (!k2) return; const a2 = m2.an || 0; m2.an = a2 + 1; if (st.nc > 0 || (q2.fx === 'slow' && a2 % 3 === 2)) return; AT.push([q2, m2, k2]); });
  for (const [A, am, nk] of AT) { if (am) am.atkT = now;
    for (let i = 0; i < A.sp * nk; i++) {
      if (chance((s.eva + (st.eva > 0 ? 40 : 0)) / 100)) { fx.took.push({ eva:1 }); continue; }
      if (h.grdN > 0) { h.grdN--; fx.took.push({ imm:1 }); continue; }   /* v21.49：神聖守護的 3 次免傷 */
      let d = A.atk / TEMPO * rand(.8, 1.2) * (A.sp === 2 ? .6 : 1) * (A === cur && charge ? 2.5 : 1) * (A.rage && L.mhp < A.hp * .3 ? 1.5 : 1);
      const mcr = monCrit(A); if (mcr) d *= MON_CRD; if (A.fx === 'rage' && A === cur && L.mhp < cur.hp / 2) d *= 1.3;
      d *= 1 - s.df / 100 * (A.fx === 'dark' ? .5 : 1); d *= s.tk || 1;   // v22.66 衣服強化
      const blk = chance((s.blk + (st.blk > 0 ? 40 : 0)) / 100); if (blk) { d *= br === 'knight' ? .2 : .3; if (br === 'knight' && A === cur) L.mhp -= s.atk * .5 * (1 - cur.df); }
      const fr = d / s.hp; h.hp -= fr; fx.took.push({ d:Math.max(1, Math.round(d)), blk, crit:mcr && !blk ? 1 : 0 }); fx.hurt = 1;
      if (!(br === 'priest' && L30) && ((A.fx === 'spore' && chance(.2)) || (A.fx === 'venom' && chance(.3)))) h.poison = PZ(A.fx === 'spore' ? 4 : 6, A.fx === 'spore' ? .015 : .02);
      if (A.fx === 'freeze' && chance(.2)) h.frozen = 2;
    } }
  if (charge && !skip) { sk('魔王蓄力一擊'); fx.bigHit = 1; }   /* bigHit：給畫面看的，舉拳舉到砸下去為止 */
  ['blk', 'spd', 'eva', 'nc', 'pure'].forEach(x => { st[x] = Math.max(0, (st[x] || 0) - 1); });
  if (h.poison && h.poison.length) { const pz = h.poison.shift(); if (h.grdN > 0) h.grdN--; else h.hp -= pz; }   /* v21.49（開發者 12/12）：免傷＝不管什麼傷害擋 3 次，毒扣血也算一次 */
  if (br === 'priest') h.hp = Math.min(1, h.hp + .01 / asp / TEMPO); if (br === 'knight' && L30) h.hp = Math.min(1, h.hp + .015 / asp / TEMPO);
  if (br === 'priest' && h.hp < .5 && st.heal > 0 && use('治癒')) { st.heal--; fx.heal = Math.round(.25 * s.hp); h.hp = Math.min(1, h.hp + .25); }
  if (h.hp < potLine(h, { boss:cur.boss, mine:1, big:cur.boss || cur.el }) && potTot(h) > 0) { drinkHp(h); fx.pot = 1; }
  if (h.hp <= 0 && br === 'knight' && L45 && h.grdMo !== S.day) { h.grdMo = S.day; h.grdN = 3; h.grdSv = 1; h.hp = .01; sk('神聖守護'); }   // v21.49（開發者 12/12）：一個月一次，救回來之後 3 次被打不扣血
  if (h.hp <= 0 && br === 'priest' && L45 && h.revMo !== S.day) { h.revMo = S.day; h.hp = .3; sk('復活'); }   // v21.49（開發者 12/12）：復活一個月一次
  scFx();
  if (L.mhp <= 0) { L.mhp = 1; }   // 盾擊把牠打到見底：下一回合再收掉
  if (R) { if (h.hp <= 0 || (!(h.grdN > 0) && h.hp < rtLine(h, EL_BIG))) { h.grdSv = 0; eliteLost(h, mob, 'run', 1); } return; }   // §C2-5 委託中打不過：只掉血不受傷
  if (h.hp <= 0) { h.hp = 0; const nd = () => { if (!L.done && h.mission === o) lvEnd(o, false, { nd:1 }); }; if (typeof t1Safe === 'function' && t1Safe() && !(typeof withPerson === 'function' && withPerson(o)) && taGo(taKind('light'), h, mob, fx, { inj:'light', nd:1 }, nd)) return; /* §D4-4：新手前兩個月，同打獵那邊 */ nd(); return; }
  if (h.grdSv && !(h.grdN > 0) && h.hp >= .25) h.grdSv = 0;   /* 救回來之後血回上來了，那一次就算過了（兩套算法一樣） */
  if (!(h.grdN > 0) && !(typeof withPerson === 'function' && withPerson(o)) && h.hp < rtLine(h, { boss:cur.boss, mine:1, big:cur.boss || cur.el }) + (!cur.boss && !(o.boss || o.boss2) && potTot(h) <= 0 ? POT0_RT : 0)) {   /* §D4-1b v23.09：委託中身上沒血量藥水也提早一成撤（打魔王照原本） */   /* v22.05（開發者 12/15 選「硬撐到倒下」）：有人跟著的任務不撤退，藥水照喝，打到瀕死為止 */   // v19.0：任務也照個性（D4）；v21.49：神聖守護的免傷還在，先不撤
 const inj = grdInj(h, injByHp(h.hp)), end = () => { if (!L.done && h.mission === o) lvEnd(o, false, { why:'hp', light:inj === 'light' ? 1 : 0, heavy:inj === 'heavy' ? 1 : 0 }); }; /* v18.37：撤退時看剩多少血 */ if (taGo(taKind(inj), h, mob, fx, { inj }, end)) return; /* §D4-4：性格動作演完才算委託失敗 */ end(); if (chance(.6)) say(pickS(['撐不住了，先撤！', '……這樣下去會死，我先退'])); }   // 撤退
}
// 離線（或畫面沒在跑）：從目前的進度用模擬一次算完
function lvFinish(h, o, nd){ const L = o.lv; if (L && L.endWait && !L.done) { L.dieEnd = L.pkEnd = 0; lvEnd(o, true); return; }   // v22.39：最後一隻已經打倒、在等倒下的動畫 → 直接算完成（換週補算時不會改用擲骰）
    // v18.52：nd＝只算幾天（不限時用，沒打完就停在那、不算失敗）
  if (!L || L.done) return; delete L.ro; /* §C2-5：離線不碰精英 */ if (L.w) wqPlan(o); lvCp(o); const s = missionStats(h, o), fi0 = L.fi, k0 = L.kills || 0; let kd = 0; const drop = n => lvDrops(h, o, L.q.slice(fi0, fi0 + n), k0);   // v18.47：離線一次算完，打倒的照樣掉素材
  let left = L.q.slice(L.fi, Math.max(L.fi + 1, L.q.map(m => !m.ext).lastIndexOf(true) + 1)).map((m, i) =>   /* v22.46：路上別種的怪排在最後一隻目標後面的不用打 */ Object.assign({}, m, { hp:i === 0 ? Math.max(1, L.mhp) : m.hp - (m.pre || 0) })), hp = h.hp || 1, pots = potTot(h), r = null;
  const esc = typeof withPerson === 'function' ? withPerson(o) : typeof scnType === 'function' && scnType(o) === 'escort';   // v18.38：護送類沒有時間限制，算到打完或失敗；v22.05：救援、守衛伐木工人也是，而且不撤退
  const tmd = typeof tmKind === 'function' ? tmKind(o) : null;
  for (let d = 0; d < (nd != null ? nd : esc || tmd === 'open' ? 30 : tmd === 'timed' ? (offline ? tmEst(o) : 1) : Math.max(1, h.actDays || 1) + (L.ext ? 0 : 1)); d++) {   // 限時：離線照預計月數算、線上只補今天，不多給一天
    r = fightSim(h, s, left, o.defW ? DEF_RD : 13, hp, pots, esc && typeof withPerson === 'function' && withPerson(o) ? 0 : rtLine(h, { boss:o.boss || o.boss2, mine:1, big:o.boss || o.boss2 }), { ...(o.defW ? defOpt(h) : null), p0:!(o.boss || o.boss2), mpots:h.mpPots || 0, z:o.z, cell:o.cell || 0, siege:!(o.boss || o.boss2) && MOB_ON(o.z) }); h.mpv = r.mp; if (typeof statPot === 'function') statPot('puM', (h.mpPots || 0) - (r.mpots || 0)); h.mpPots = r.mpots; potSpend(h, r.ub);   /* 血量藥水喝幾瓶扣幾瓶（原本離線打完、打輸都沒扣） */   // v18.44：魔力、魔力藥水帶過去
    if (r.cleared) { drop(L.q.length - fi0); L.kills = (L.kills || 0) + misK(L.q.slice(L.fi).filter(m => !m.ext).length, o.z); lvEnd(o, true); return; }
    const tk = n => L.q.slice(L.fi, L.fi + n).filter(m => !m.ext).length;   // v22.46：只算目標那種
    if (r.light || r.heavy || r.nd || r.rt) { drop(kd + (r.kills || 0)); L.kills = (L.kills || 0) + misK(tk(r.kills || 0), o.z); L.fi = Math.min(L.q.length - 1, L.fi + (r.kills || 0)); lvEnd(o, false, { why:'hp', light:r.light ? 1 : 0, heavy:r.heavy || (r.nd && (o.defW /* §D6-2 */ || chance(.6))) ? 1 : 0, nd:r.nd && !o.defW && chance(.4) ? 1 : 0 }); return; }
    if (L.q.slice(L.fi + r.kills).every(m => m.ext)) { drop(kd + r.kills); L.kills = (L.kills || 0) + misK(tk(r.kills), o.z); lvEnd(o, true); return; }   // v22.46：目標都打完了
    kd += r.kills; L.kills = (L.kills || 0) + misK(tk(r.kills), o.z); L.fi = Math.min(L.q.length - 1, L.fi + r.kills); left = left.slice(r.kills); if (left[0]) left[0].hp *= Math.max(.05, r.left || 1); hp = o.defW ? 1 /* §D6-2：同 simMission，晚上回家睡滿 */ : Math.min(1, r.hp + .5); pots = r.pots;
  }
  if (nd != null) { drop(kd); h.hp = Math.max(.3, hp); return; }   // v18.52：不限時，明天接著打
  drop(kd); lvEnd(o, false, { why:'time' });
}
// ---------- §B7-8 不算家人好處的強度（kin.js 的好處）：放在這裡，開新遊戲的第一張公會板就用得到 ----------
let KIN_OFF = 0;   // 大於 0 時 kin.js 的血量、攻擊好處先不算
function safeZoneS(){ KIN_OFF++; try { return bestSafeZone(); } finally { KIN_OFF--; } }
function powerS(h){ KIN_OFF++; try { return power(h); } finally { KIN_OFF--; } }   // 沒有家人好處時的戰力：排對手、挑委託用
